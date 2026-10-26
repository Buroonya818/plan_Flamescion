import { tr } from '../lib/i18n'
import { useState } from 'react'
import { AUTH_KEY, VIEWER_KEY, createCredential, detailPasswordRequired, readCredential, verifyPassword } from '../lib/auth'
import type { ViewMode } from '../types'
import { Icon } from './Icon'
import { CloudModeSelector } from './CloudModeSelector'
import { PasswordInput } from './PasswordInput'

export function ModeSelector({ onSelect, cloud, onChannel }: { onSelect: (mode: ViewMode) => void; cloud: boolean; onChannel: (cloud: boolean) => void }) {
  return cloud ? <CloudModeSelector onSelect={onSelect} onLocal={() => onChannel(false)} /> : <LocalModeSelector onSelect={onSelect} onCloud={() => onChannel(true)} />
}

function LocalModeSelector({ onSelect, onCloud }: { onSelect: (mode: ViewMode) => void; onCloud: () => void }) {
  const [loginMode, setLoginMode] = useState<'admin' | 'detail' | null>(null)
  const admin = loginMode === 'admin'
  const [setup, setSetup] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  let protectedDetail = true
  try { protectedDetail = detailPasswordRequired(localStorage) } catch { /* Keep malformed settings closed. */ }

  function openAdmin() {
    try { setSetup(readCredential(localStorage) === null); setLoginMode('admin'); setError('') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '无法读取密码记录，请允许浏览器本地存储。') }
  }
  function openDetail() {
    try {
      if (!detailPasswordRequired(localStorage)) { onSelect('detail'); return }
      if (!readCredential(localStorage, VIEWER_KEY)) throw new Error('尚未设置查看密码，请先登录管理员并点击「设置查看密码」。')
      setLoginMode('detail'); setSetup(false); setError('')
    } catch (failure) { setError(failure instanceof Error ? failure.message : '无法读取查看密码。') }
  }

  async function login() {
    setBusy(true); setError('')
    try {
      if (loginMode === 'detail') {
        const before = localStorage.getItem(VIEWER_KEY)
        const credential = readCredential(localStorage, VIEWER_KEY)
        if (!credential) throw new Error('尚未设置查看密码，请联系管理员。')
        if (!await verifyPassword(password, credential)) throw new Error('查看密码不正确，请重试。')
        if (localStorage.getItem(VIEWER_KEY) !== before) throw new Error('查看密码已变化，请重新登录。')
        setPassword(''); onSelect('detail'); return
      }
      const before = localStorage.getItem(AUTH_KEY)
      const credential = readCredential(localStorage)
      if (setup !== (credential === null)) throw new Error('密码设置已被其他页面修改，请返回后重试。')
      if (!credential) {
        if (password !== confirmation) throw new Error('两次输入的密码不一致。')
        const next = await createCredential(password)
        if (localStorage.getItem(AUTH_KEY) !== before) throw new Error('密码记录已被其他页面修改，请重试。')
        localStorage.setItem(AUTH_KEY, JSON.stringify(next))
      } else {
        if (!await verifyPassword(password, credential)) throw new Error('密码不正确，请重试。')
        if (localStorage.getItem(AUTH_KEY) !== before) throw new Error('密码记录已变化，请重新进入管理员模式。')
      }
      setPassword(''); setConfirmation(''); onSelect('admin')
    } catch (failure) { setError(failure instanceof Error ? failure.message : '无法设置或验证密码，请检查浏览器存储权限。') }
    finally { setBusy(false) }
  }

  return <main className="mode-page mode-selection-page"><section className="mode-panel panel" aria-labelledby="mode-title">
    <div className="mode-brand"><Icon name="plane" size={32} /><span>FLAMESCION</span></div>
    <span className="eyebrow">{tr('一段新的旅程，从这里开始')}</span><h1 id="mode-title">{tr('选择查看模式')}</h1><p className="mode-intro">{tr('按你需要的方式，查看每一份申请的进展。')}</p>
    {loginMode === null ? <div className="mode-options">
      <button className="mode-card" onClick={openDetail}><Icon name="list" size={26} /><strong>{tr('详细模式')}</strong><span>{tr(protectedDetail ? '独立查看密码 · 完整只读工作台' : '免密查看 · 完整只读进度')}</span></button>
      <button className="mode-card" onClick={() => onSelect('large')}><Icon name="spark" size={26} /><strong>{tr('录取模式')}</strong><span>{tr('仅 Offer 院校、专业及修改时间')}</span></button>
      <button className="mode-card" onClick={openAdmin}><Icon name="shield" size={26} /><strong>{tr('管理员模式')}</strong><span>{tr('仅需密码 · 可编辑全部进度')}</span></button>
    </div> : <form className="login-form" onSubmit={event => { event.preventDefault(); void login() }}>
      <h2>{tr(admin ? setup ? '首次使用 · 设置管理员密码' : '管理员登录' : '详细模式登录')}</h2><p>{tr(admin ? setup ? '请自行设置密码，无需用户名。密码仅用于此浏览器的本地编辑锁。' : '输入管理员密码即可编辑，无需用户名。' : '请输入管理员设置的独立查看密码，只能查看，不能编辑。')}</p>
      <PasswordInput label={admin ? '管理员密码' : '查看密码'} autoFocus autoComplete={setup ? 'new-password' : 'current-password'} minLength={6} maxLength={256} required value={password} disabled={busy} onChange={event => setPassword(event.target.value)} />
      {admin && setup && <PasswordInput label="确认密码" autoComplete="new-password" minLength={6} maxLength={256} required value={confirmation} disabled={busy} onChange={event => setConfirmation(event.target.value)} />}
      <div className="login-actions"><button type="button" className="button" disabled={busy} onClick={() => { setLoginMode(null); setPassword(''); setConfirmation(''); setError('') }}>{tr('返回模式选择')}</button><button type="submit" className="button primary" disabled={busy}>{tr(busy ? '正在验证…' : admin && setup ? '设置并进入' : '登录')}</button></div>
    </form>}
    {error && <p className="form-error" role="alert">{tr(error)}</p>}
    <p className="mode-privacy"><Icon name="shield" size={14} />{tr('数据只保存在当前浏览器，三个模式共用一份存档；本地密码非服务器安全认证。')}</p>
    <div className="channel-controls"><span>{tr('当前：离线本地存档（原数据保留）')}</span><button className="button" onClick={onCloud}>{tr('使用云端共享存档')}</button><p>{tr('首次迁移请先进入本地管理员，点击「迁移到云端」，可保留原进度和密码。')}</p></div>
  </section></main>
}
