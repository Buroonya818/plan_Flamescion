import { useEffect, useState } from 'react'
import { cloudRequest, isLoopback } from '../lib/cloud'
import type { CloudStatus } from '../lib/cloud'
import { createInitialData } from '../lib/domain'
import type { ViewMode } from '../types'
import { Icon } from './Icon'
import { Localized } from '../lib/i18n'

export function CloudModeSelector({ onSelect, onLocal }: { onSelect: (mode: ViewMode) => void; onLocal: () => void }) {
  const [status, setStatus] = useState<CloudStatus | null>(null)
  const [loginMode, setLoginMode] = useState<'admin' | 'detail' | null>(null)
  const admin = loginMode === 'admin'
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [token, setToken] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function refresh() {
    setBusy(true); setError('')
    try {
      const next = await cloudRequest<CloudStatus>('status')
      if (typeof next.initialized !== 'boolean') throw new Error('云端状态无效，请检查 Functions 部署。')
      setStatus(next)
      return next
    } catch (failure) { setError(failure instanceof Error ? failure.message : '无法读取云端状态。'); return null }
    finally { setBusy(false) }
  }
  useEffect(() => { void refresh() }, [])
  const setup = status?.initialized === false && loginMode !== 'detail'
  async function login() {
    setBusy(true); setError('')
    try {
      if (setup) {
        if (password !== confirmation) throw new Error('两次输入的密码不一致。')
        await cloudRequest('bootstrap', 'POST', { setupToken: token, password, data: createInitialData(), sharingConfirmed: confirmed })
      } else await cloudRequest(admin ? 'login' : 'detail-login', 'POST', { password })
      setPassword(''); setConfirmation(''); setToken(''); onSelect(admin ? 'admin' : 'detail')
    } catch (failure) { setError(failure instanceof Error ? failure.message : '云端登录失败。') }
    finally { setBusy(false) }
  }

  return <Localized><main className="mode-page"><section className="mode-panel panel" aria-labelledby="mode-title">
    <div className="mode-brand"><Icon name="plane" size={32} /><span>FLAMESCION · CLOUD</span></div>
    <span className="eyebrow">所有设备，共享同一份进展</span><h1 id="mode-title">选择查看模式</h1><p className="mode-intro">云端共享存档 · 管理员密码由服务器验证</p>
    {loginMode === null ? <><div className="mode-options">
      <button className="mode-card" disabled={busy || !status?.initialized} onClick={async () => { const next = await refresh(); if (!next) return; if (!next.detailPasswordSet) { setError('尚未设置查看密码，请联系管理员在管理员模式中设置。'); return } setLoginMode('detail') }}><Icon name="list" size={26} /><strong>详细模式</strong><span>独立查看密码 · 完整只读进度</span></button>
      <button className="mode-card" disabled={busy || !status?.initialized} onClick={() => onSelect('large')}><Icon name="spark" size={26} /><strong>录取模式</strong><span>公开只读 · Offer 名称与时间</span></button>
      <button className="mode-card" disabled={busy} onClick={async () => { const next = await refresh(); if (next) setLoginMode('admin') }}><Icon name="shield" size={26} /><strong>管理员模式</strong><span>仅需密码 · 云端编辑与同步</span></button>
    </div>{setup && <p className="cloud-warning">云端尚未初始化。有本机旧进度？请先从原地址的本地管理员「迁移到云端」，可保留原密码与数据。仅空白新站点才在此初始化。</p>}</> : <form className="login-form" onSubmit={event => { event.preventDefault(); void login() }}>
      <h2>{admin ? setup ? '站点所有者 · 首次云端初始化' : '云端管理员登录' : '详细模式登录'}</h2><p>{admin ? setup ? '需要所有者初始化令牌；已有本地存档建议从本机迁移。详细查看密码由管理员另外设置。' : '使用云端管理员密码，无需用户名。清空浏览器存储不能重置此密码。' : '使用独立查看密码，只能读取详细信息，不授予编辑权限。'}</p>
      <fieldset className="editor-fieldset" disabled={busy}>
        {setup && <label>站点初始化令牌<input type="password" autoComplete="off" minLength={32} maxLength={256} required value={token} onChange={event => setToken(event.target.value)} /></label>}
        <label>{admin ? '管理员密码' : '查看密码'}<input autoFocus type="password" autoComplete={setup ? 'new-password' : 'current-password'} minLength={6} maxLength={256} required value={password} onChange={event => setPassword(event.target.value)} /></label>
        {setup && <><label>确认密码<input type="password" autoComplete="new-password" minLength={6} maxLength={256} required value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label><label className="consent-label"><input type="checkbox" required checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />我确认数据上云，录取模式会公开 Offer 名称与录取日期；详细信息需要独立查看密码。</label></>}
      </fieldset>
      <div className="login-actions"><button type="button" className="button" disabled={busy} onClick={() => { setLoginMode(null); setPassword(''); setConfirmation(''); setToken(''); setError('') }}>返回模式选择</button><button type="submit" className="button primary" disabled={busy}>{busy ? '正在验证…' : setup ? '初始化空白云端' : '登录'}</button></div>
    </form>}
    {error && <p role="alert" className="form-error">{error}</p>}
    <div className="channel-controls"><span>{busy ? '正在连接云端…' : '当前：云端共享存档'}</span><button className="text-button" disabled={busy} onClick={() => void refresh()}>重新连接</button>{isLoopback() && <button className="button" disabled={busy} onClick={onLocal}>返回离线本地存档</button>}</div>
    <p className="mode-privacy"><Icon name="shield" size={14} />详细模式由独立密码保护，录取模式仅公开 Offer 名称、录取日期和修改时间。只有管理员可修改数据或设置查看密码。</p>
  </section></main></Localized>
}
