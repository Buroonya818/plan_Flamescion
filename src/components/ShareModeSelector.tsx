import { useEffect, useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { Localized } from '../lib/i18n'
import { Icon } from './Icon'
import { PasswordInput } from './PasswordInput'

interface ShareStatus { initialized: boolean; detailPasswordRequired: boolean; detailPasswordSet: boolean; username: string }
export function ShareModeSelector({ username, onSelect }: { username: string; onSelect: (mode: 'detail' | 'large') => void }) {
  const [status, setStatus] = useState<ShareStatus | null>(null)
  const [login, setLogin] = useState(false)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function refresh() {
    setBusy(true); setError('')
    try {
      const next = await cloudRequest<ShareStatus>('share-status', 'GET', undefined, { publicUser: username })
      if (!next.initialized || typeof next.detailPasswordRequired !== 'boolean') throw new Error('只读分享页面不可用。')
      setStatus(next); return next
    } catch (failure) { setStatus(null); setError(failure instanceof Error ? failure.message : '只读分享页面不可用。'); return null }
    finally { setBusy(false) }
  }
  useEffect(() => { void refresh() }, [username])
  async function detail() {
    const next = await refresh()
    if (!next) return
    if (!next.detailPasswordRequired) { onSelect('detail'); return }
    if (!next.detailPasswordSet) { setError('尚未设置查看密码，请联系档案所有者。'); return }
    setLogin(true)
  }
  async function verify() {
    setBusy(true); setError('')
    try { await cloudRequest('share-login', 'POST', { password }, { publicUser: username }); setPassword(''); onSelect('detail') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '云端登录失败。') }
    finally { setBusy(false) }
  }
  return <Localized><main className="mode-page mode-selection-page"><section className="mode-panel panel">
    <div className="mode-brand"><Icon name="plane" size={32} /><span>FLAMESCION</span></div><p className="shared-user" data-verbatim>{status?.username ?? username}</p><h1>选择查看模式</h1><p className="information-intro">只读分享 · 无需账号登录</p>
    {login ? <form className="login-form" onSubmit={event => { event.preventDefault(); void verify() }}>
      <h2>详细模式登录</h2><p>使用独立查看密码，只能读取详细信息，不授予编辑权限。</p>
      <PasswordInput label="查看密码" autoFocus autoComplete="current-password" required minLength={6} maxLength={256} disabled={busy} value={password} onChange={event => setPassword(event.target.value)} />
      <div className="login-actions"><button type="button" className="button" disabled={busy} onClick={() => { setLogin(false); setPassword(''); setError('') }}>返回模式选择</button><button className="button primary" disabled={busy}>{busy ? '正在验证…' : '登录'}</button></div>
    </form> : <div className="mode-options">
      <button className="mode-card" disabled={busy || !status} onClick={() => void detail()}><Icon name="list" size={26} /><strong>详细模式</strong><span>{status?.detailPasswordRequired === false ? '免密查看 · 完整只读进度' : '独立查看密码 · 完整只读进度'}</span></button>
      <button className="mode-card" disabled={busy || !status} onClick={() => onSelect('large')}><Icon name="spark" size={26} /><strong>录取模式</strong><span>公开只读 · Offer 名称与时间</span></button>
    </div>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="channel-controls"><button className="button" disabled={busy} onClick={() => void refresh()}>重新连接</button></div>
  </section></main></Localized>
}
