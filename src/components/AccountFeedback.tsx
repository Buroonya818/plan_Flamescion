import { useEffect, useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { currentLocale, Localized, tr } from '../lib/i18n'
import type { FeedbackMessage } from '../types'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { DONATION_MESSAGE, DONATION_URL, ROADMAP, SUPPORT_MESSAGE } from '../data/support'
import { CAPACITY_HELP } from '../lib/accountCapacity'

export function UserFeedback({ onClose, initialPage = 'feedback', experience = false }: { onClose: () => void; initialPage?: 'feedback' | 'official'; experience?: boolean }) {
  const [content, setContent] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [sent, setSent] = useState(false)
  const [page, setPage] = useState<string>(initialPage)
  async function submit() {
    setBusy(true); setError('')
    try { await cloudRequest('user-feedback', 'POST', { content }); setContent(''); setSent(true) }
    catch (failure) { setError(failure instanceof Error ? failure.message : '反馈提交失败，请保留内容后重试。') }
    finally { setBusy(false) }
  }
  return <Modal title="反馈与充电" className="support-modal" closeOnBackdrop={false} onClose={() => { if (!busy) onClose() }}>
    <nav className="support-navigation" aria-label="反馈与充电栏目">{[['feedback', '反馈内容'], ['official', '官方账号'], ['donate', '充电通道'], ['roadmap', '未来规划']].map(([id, label]) => <button type="button" className="button" key={id} aria-pressed={page === id} disabled={busy} onClick={() => setPage(id)}>{label}</button>)}</nav>
    <div className="support-body">
    {page === 'feedback' && (experience ? <p>请登录自己的账号发送反馈；体验账号仍可查看官方联系方式。</p> : sent ? <><p role="status">反馈已发送，管理员可看到你的用户名与意见。</p><div className="login-actions"><button className="button primary" onClick={onClose}>关闭</button></div></> : <form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void submit() }}>
      <p>向管理员提交修改建议。反馈附带当前用户名，仅管理员可见；请勿填写密码或令牌。</p>
      <label>反馈内容<textarea aria-label="反馈内容" required maxLength={4000} rows={7} value={content} disabled={busy} onChange={event => setContent(event.target.value)} /></label>
      <p className="field-hint">{content.length} / 4000</p>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button className="button" type="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy || !content.trim()}>{busy ? '正在发送…' : '发送反馈'}</button></div>
    </form>)}
    {page === 'official' && <Localized><p className="capacity-help">{CAPACITY_HELP}</p><p>想聊聊使用感受，或一起见证它慢慢成长？欢迎通过下面的官方账号找到我们。</p><div className="official-accounts"><figure><figcaption>个人QQ</figcaption><img src="/support/qq.jpg" alt={tr('个人QQ联系二维码')} width="1284" height="1891" loading="lazy" /><p data-verbatim>QQ: 3128677425</p></figure><figure><figcaption>官方群聊</figcaption><img src="/support/group.jpg" alt={tr('官方QQ群二维码')} width="1125" height="2000" loading="lazy" /><p data-verbatim>QQ: 540466831</p></figure></div></Localized>}
    {page === 'donate' && <Localized><section className="support-warm"><h3>为小小的工作台，添一束光</h3><p>{SUPPORT_MESSAGE}</p><p>{DONATION_MESSAGE}</p><a className="button primary" href={DONATION_URL} target="_blank" rel="noopener noreferrer">去爱发电自愿充电</a><p className="field-hint">充电是自愿捐款，非购买服务；点击后前往外部爱发电网站。</p></section></Localized>}
    {page === 'roadmap' && <Localized><section className="support-warm"><h3>未来规划</h3>{ROADMAP.map(text => <p key={text}>{text}</p>)}</section></Localized>}
    </div>
  </Modal>
}

export function FeedbackInbox() {
  const [messages, setMessages] = useState<FeedbackMessage[]>([]), [next, setNext] = useState<number | null>(null)
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const [revision, setRevision] = useState<string | null>(null)
  async function load(offset = 0) {
    setBusy(true); setError('')
    try {
      const result = await cloudRequest<{ messages: FeedbackMessage[]; next: number | null; revision: string | null }>('operator-feedback', 'GET', undefined, { offset: String(offset) })
      if (offset && result.revision !== revision) throw new Error('反馈列表已变化，请刷新后重试。')
      setMessages(before => offset ? [...new Map([...before, ...result.messages].map(m => [m.id, m])).values()] : result.messages); setNext(result.next); setRevision(result.revision)
    } catch (failure) { setError(failure instanceof Error ? failure.message : '反馈读取失败。') }
    finally { setBusy(false) }
  }
  useEffect(() => { void load() }, [])
  async function update(id: string, remove: boolean) {
    if (busy || !revision) return
    if (remove && !window.confirm(tr('永久删除这条用户反馈？此操作无法撤销。'))) return
    setBusy(true); setError('')
    try { await cloudRequest(remove ? 'operator-feedback-delete' : 'operator-feedback-resolve', 'POST', { id, revision, ...(remove ? { confirmed: true } : {}) }); await load() }
    catch (failure) { setError(failure instanceof Error ? failure.message : '反馈处理失败，请刷新后重试。') }
    finally { setBusy(false) }
  }
  return <Localized><section className="panel feedback-inbox" aria-labelledby="feedback-heading"><div className="section-heading"><h2 id="feedback-heading">用户反馈</h2><button className="button" disabled={busy} onClick={() => void load()}>刷新反馈</button></div>
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    {!messages.length && <p>{busy ? '正在读取反馈…' : '暂无用户反馈。'}</p>}
    {messages.map(message => <article className="feedback-message" key={message.id}><header><strong data-verbatim>{message.username}</strong><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString(currentLocale(), { hour12: false })}</time></header><p data-verbatim>{message.content}</p><div className="feedback-actions"><span className={`status-badge tone-${message.resolved ? 'green' : 'orange'}`}>{message.resolved ? '已解决' : '待处理'}</span><button className="button small" disabled={busy || message.resolved} onClick={() => void update(message.id, false)}>已解决</button><button className="button small danger-quiet" disabled={busy} onClick={() => void update(message.id, true)}>删除</button></div></article>)}
    {next !== null && <button className="button" disabled={busy} onClick={() => void load(next)}>加载更多反馈</button>}
  </section></Localized>
}
