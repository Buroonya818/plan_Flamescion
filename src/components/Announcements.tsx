import { useEffect, useState } from 'react'
import type { Announcement } from '../types'
import { ANNOUNCEMENT_LENGTH, ANNOUNCEMENT_LIMIT, announcementSeenKey, parseAnnouncements, pendingAnnouncements, readAnnouncementSeen } from '../lib/announcements'
import { cloudRequest } from '../lib/cloud'
import { currentLocale, Localized } from '../lib/i18n'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'

function readSeen(scope: string) { try { return readAnnouncementSeen(localStorage, scope) } catch { return {} as Record<string, number> } }

function AnnouncementText({ message }: { message: Announcement }) {
  return <article className="announcement-message" data-announcement-id={message.id}><time dateTime={message.remindedAt}>{new Date(message.remindedAt).toLocaleString(currentLocale(), { hour12: false })}</time><p data-verbatim>{message.content}</p></article>
}

/** Mounted only on cloud/account/share pages. No requests originate from the offline archive. */
export function AnnouncementNotifications({ scope }: { scope: string }) {
  const [messages, setMessages] = useState<Announcement[]>([]), [displayed, setDisplayed] = useState<Announcement[]>([])
  const [seen, setSeen] = useState(() => readSeen(scope))
  useEffect(() => {
    let active = true, reading = false
    async function refresh() {
      if (reading || document.hidden) return
      reading = true
      try {
        const result = await cloudRequest<{ messages: unknown }>('announcements'), next = parseAnnouncements(result.messages)
        if (!active) return
        setMessages(next)
        // Deleted/replaced reminders must not remain queued or be acknowledged as a newer version.
        setDisplayed(current => current.filter(message => next.some(item => item.id === message.id && item.reminder === message.reminder)))
      } catch { /* Non-blocking delivery: retry on focus/visibility/next poll; never touch archive data. */ }
      finally { reading = false }
    }
    const read = () => { void refresh() }
    const syncSeen = (event: StorageEvent) => { if (event.key === announcementSeenKey(scope) || event.key === null) { const next = readSeen(scope); setSeen(next); setDisplayed(current => pendingAnnouncements(current, next)) } }
    read()
    const timer = window.setInterval(read, 30000)
    window.addEventListener('focus', read); document.addEventListener('visibilitychange', read); window.addEventListener('storage', syncSeen)
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', read); document.removeEventListener('visibilitychange', read); window.removeEventListener('storage', syncSeen) }
  }, [scope])
  useEffect(() => {
    const check = () => {
      if (document.hidden || displayed.length || document.querySelector('dialog[open]')) return
      const pending = pendingAnnouncements(messages, seen)
      if (pending.length) setDisplayed(pending)
    }
    check()
    // Defer rather than stealing focus from an editor, onboarding or another modal.
    const timer = window.setInterval(check, 1000)
    return () => window.clearInterval(timer)
  }, [messages, seen, displayed.length])
  function acknowledge() {
    const stored = readSeen(scope), versions = { ...stored }
    for (const [id, version] of Object.entries(seen)) versions[id] = Math.max(versions[id] ?? 0, version)
    for (const message of displayed) versions[message.id] = Math.max(versions[message.id] ?? 0, message.reminder)
    const next = Object.fromEntries(messages.filter(message => versions[message.id]).map(message => [message.id, versions[message.id]]))
    setSeen(next); setDisplayed([])
    try { localStorage.setItem(announcementSeenKey(scope), JSON.stringify(next)) } catch { /* This mounted session still remembers the acknowledgement. */ }
  }
  if (!displayed.length) return null
  return <Modal title="网站公告" onClose={acknowledge}><div className="announcement-body"><p>来自站点维护者的公开消息；关闭后本浏览器不再提示本次提醒。</p>{displayed.map(message => <AnnouncementText key={`${message.id}-${message.reminder}`} message={message} />)}</div><div className="modal-footer"><button className="button primary" onClick={acknowledge}>我知道了</button></div></Modal>
}

type AnnouncementTool = 'compose' | 'send' | { kind: 'delete' | 'remind'; message: Announcement } | null
export function AnnouncementManager() {
  const [messages, setMessages] = useState<Announcement[]>([]), [revision, setRevision] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('')
  const [content, setContent] = useState(''), [tool, setTool] = useState<AnnouncementTool>(null)
  async function load() {
    setBusy(true); setError('')
    try {
      const result = await cloudRequest<{ messages: unknown; revision: string | null }>('operator-announcements')
      if (result.revision !== null && (typeof result.revision !== 'string' || !result.revision)) throw new Error('公告数据无效，已停止操作。')
      setMessages(parseAnnouncements(result.messages)); setRevision(result.revision); setLoaded(true)
    } catch (failure) { setLoaded(false); setError(failure instanceof Error ? failure.message : '公告读取失败，请稍后重试。') }
    finally { setBusy(false) }
  }
  useEffect(() => { void load() }, [])
  async function submit() {
    if (!loaded || busy || !tool || tool === 'compose') return
    setBusy(true); setError(''); setNotice('')
    try {
      const action = tool === 'send' ? 'send' : tool.kind
      await cloudRequest(`operator-announcement-${action}`, 'POST', { revision, confirmed: true, ...(tool === 'send' ? { content } : { id: tool.message.id }) })
      if (tool === 'send') setContent('')
      setTool(null); await load()
      setNotice(action === 'send' ? '公告已发送。在线页面约30秒内检查，未在线用户下次访问时提示。' : action === 'remind' ? '已再次提醒；已确认本公告的用户也会收到新提醒。' : '公告已删除；联网页面下次检查时移除，无法收回已保存副本。')
    } catch (failure) { setError(failure instanceof Error ? failure.message : '公告操作未确认，请保留草稿并刷新后重试。') }
    finally { setBusy(false) }
  }
  const close = () => { if (!busy) setTool(null) }
  return <Localized><section className="panel announcement-manager" aria-labelledby="announcements-heading"><div className="section-heading"><h2 id="announcements-heading">公告管理</h2><div className="login-actions"><button className="button" disabled={busy} onClick={() => void load()}>刷新公告</button><button className="button primary" disabled={busy || !loaded || messages.length >= ANNOUNCEMENT_LIMIT} onClick={() => { setError(''); setNotice(''); setTool('compose') }}>发送公告</button></div></div>
    <p className="information-intro">公告向所有网站访问者公开，包括登录页与只读分享。请勿填写密码、个人资料或其他秘密；最多保留50条，每条4000字。</p>
    {error && !tool && <PopupNotice text={error} onClose={() => setError('')} />}{notice && <PopupNotice text={notice} error={false} onClose={() => setNotice('')} />}
    {!messages.length && <p>{busy ? '正在读取公告…' : '暂无公告。'}</p>}
    {messages.map(message => <div className="announcement-record" key={message.id}><AnnouncementText message={message} /><div className="login-actions"><button className="button small" disabled={busy || !loaded} onClick={() => { setError(''); setTool({ kind: 'remind', message }) }}>再次提醒</button><button className="button small danger-quiet" disabled={busy || !loaded} onClick={() => { setError(''); setTool({ kind: 'delete', message }) }}>删除公告</button></div></div>)}
    {tool && <Modal title={tool === 'compose' ? '发送公告' : tool === 'send' ? '确认发送公告' : tool.kind === 'delete' ? '删除公告' : '再次提醒'} onClose={close}>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      {tool === 'compose' ? <form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); setTool('send') }}><label>公告内容<textarea aria-label="公告内容" required rows={7} maxLength={ANNOUNCEMENT_LENGTH} value={content} disabled={busy} onChange={event => setContent(event.target.value)} /></label><p className="field-hint">{content.length} / 4000</p><p>仅发布纯文本，链接和HTML不会执行。发送前请核对内容，公告不是私信。</p><div className="modal-footer"><button className="button" type="button" disabled={busy} onClick={close}>取消</button><button className="button primary" disabled={busy || !content.trim()}>预览并发送</button></div></form> : <><div className="announcement-body"><p>{tool === 'send' ? '确认向所有网站访问者发送这条公开公告？' : tool.kind === 'delete' ? '确认永久删除这条公告？删除后不再提醒，但无法收回他人已保存的内容。' : '确认再次提醒所有用户？已经确认过的用户也会重新收到弹窗。'}</p><p className="announcement-preview" data-verbatim>{tool === 'send' ? content : tool.message.content}</p></div><div className="modal-footer"><button className="button" disabled={busy} onClick={() => tool === 'send' ? setTool('compose') : close()}>{tool === 'send' ? '返回编辑' : '取消'}</button><button className={`button ${typeof tool === 'object' && tool.kind === 'delete' ? 'danger-quiet' : 'primary'}`} disabled={busy || !loaded} onClick={() => void submit()}>{busy ? '正在处理…' : tool === 'send' ? '确认发送' : tool.kind === 'delete' ? '确认删除公告' : '确认再次提醒'}</button></div></>}
    </Modal>}
  </section></Localized>
}
