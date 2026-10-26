import { useEffect, useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { currentLocale } from '../lib/i18n'
import type { FeedbackMessage } from '../types'
import { Modal } from './Modal'

export function UserFeedback({ onClose }: { onClose: () => void }) {
  const [content, setContent] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(''), [sent, setSent] = useState(false)
  async function submit() {
    setBusy(true); setError('')
    try { await cloudRequest('user-feedback', 'POST', { content }); setContent(''); setSent(true) }
    catch (failure) { setError(failure instanceof Error ? failure.message : '反馈提交失败，请保留内容后重试。') }
    finally { setBusy(false) }
  }
  return <Modal title="意见反馈" onClose={() => { if (!busy) onClose() }}>
    {sent ? <><p role="status">反馈已发送，管理员可看到你的用户名与意见。</p><div className="login-actions"><button className="button primary" onClick={onClose}>关闭</button></div></> : <form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void submit() }}>
      <p>向管理员提交修改建议。反馈附带当前用户名，仅管理员可见；请勿填写密码或令牌。</p>
      <label>反馈内容<textarea aria-label="反馈内容" required maxLength={4000} rows={7} value={content} disabled={busy} onChange={event => setContent(event.target.value)} /></label>
      <p className="field-hint">{content.length} / 4000</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-footer"><button className="button" type="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy || !content.trim()}>{busy ? '正在发送…' : '发送反馈'}</button></div>
    </form>}
  </Modal>
}

export function FeedbackInbox() {
  const [messages, setMessages] = useState<FeedbackMessage[]>([]), [next, setNext] = useState<number | null>(null)
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function load(offset = 0) {
    setBusy(true); setError('')
    try {
      const result = await cloudRequest<{ messages: FeedbackMessage[]; next: number | null }>('operator-feedback', 'GET', undefined, { offset: String(offset) })
      setMessages(before => offset ? [...new Map([...before, ...result.messages].map(m => [m.id, m])).values()] : result.messages); setNext(result.next)
    } catch (failure) { setError(failure instanceof Error ? failure.message : '反馈读取失败。') }
    finally { setBusy(false) }
  }
  useEffect(() => { void load() }, [])
  return <section className="panel feedback-inbox" aria-labelledby="feedback-heading"><div className="section-heading"><h2 id="feedback-heading">用户反馈</h2><button className="button" disabled={busy} onClick={() => void load()}>刷新反馈</button></div>
    {error && <p role="alert" className="form-error">{error}</p>}
    {!messages.length && <p>{busy ? '正在读取反馈…' : '暂无用户反馈。'}</p>}
    {messages.map(message => <article className="feedback-message" key={message.id}><header><strong data-verbatim>{message.username}</strong><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString(currentLocale(), { hour12: false })}</time></header><p data-verbatim>{message.content}</p></article>)}
    {next !== null && <button className="button" disabled={busy} onClick={() => void load(next)}>加载更多反馈</button>}
  </section>
}
