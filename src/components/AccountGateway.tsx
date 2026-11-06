import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { PopupNotice } from './PopupNotice'
import type { ReactNode } from 'react'
import { cloudRequest, refreshCloudSecurity } from '../lib/cloud'
import { Localized } from '../lib/i18n'
import { PasswordInput } from './PasswordInput'
import { deferred } from './Deferred'
import { AccountDelete, AccountPassword } from './AccountTools'
import { UserFeedback } from './AccountFeedback'
import { AccountOnboarding } from './AccountOnboarding'
import { UserManualButton } from './Information'
import { AnnouncementNotifications } from './Announcements'

const OperatorConsole = deferred<Record<string, never>>(() => import('./OperatorConsole').then(m => ({ default: m.OperatorConsole })), '平台管理', true)

interface Account { id?: string; username: string; role: 'user' | 'operator'; needsSetup?: boolean }
interface Status { enabled: boolean; initialized?: boolean; setupAvailable?: boolean; account?: Account | null }
export const AccountContext = createContext<Account | null>(null)
export const useAccount = () => useContext(AccountContext)

export function AccountGateway({ children, onReset, onAdmin, onLocal }: { children: ReactNode; onReset: () => void; onAdmin: () => void; onLocal?: () => void }) {
  const [status, setStatus] = useState<Status | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [register, setRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [activationCode, setActivationCode] = useState('')
  const [setup, setSetup] = useState(false)
  const [fields, setFields] = useState({ setupToken: '', sourceAdminPassword: '', kianaPassword: '', testPassword: '', operatorPassword: '' })
  const [copyConfirmed, setCopyConfirmed] = useState(false)
  const [changePassword, setChangePassword] = useState(false)
  const [tool, setTool] = useState<'feedback' | 'delete' | null>(null)
  const [notice, setNotice] = useState('')
  const generation = useRef(0)
  async function refresh() {
    const read = ++generation.current
    const next = await cloudRequest<Status>('account-status')
    if (read !== generation.current) return
    setStatus(next)
    setError('')
  }
  useEffect(() => {
    let active = true
    const read = () => { if (active) void refresh().catch(e => { if (active) setError(e.message) }) }
    const securityRead = (event: Event) => { if (!(event instanceof CustomEvent && Array.isArray(event.detail?.pending))) read() }
    read()
    const timer = window.setInterval(read, 30000)
    window.addEventListener('focus', read)
    window.addEventListener('flamescion-security-changed', securityRead)
    return () => { active = false; generation.current++; window.clearInterval(timer); window.removeEventListener('focus', read); window.removeEventListener('flamescion-security-changed', securityRead) }
    // The gateway is mounted only for the cloud channel. Refresh must not depend on App's render callback identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { onReset(); setTool(null); setChangePassword(false) }, [status?.account?.id, status?.account?.role, onReset])
  async function submit() {
    setBusy(true); setError('')
    try {
      if (setup) {
        await cloudRequest('account-setup', 'POST', { ...fields, copyConfirmed })
        setFields({ setupToken: '', sourceAdminPassword: '', kianaPassword: '', testPassword: '', operatorPassword: '' }); setSetup(false)
      } else if (register) await cloudRequest('account-register', 'POST', { username, password, activationCode: activationCode.trim() })
      else await cloudRequest('account-login', 'POST', { username, password })
      setPassword(''); setActivationCode(''); onReset(); await refresh()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '账号操作失败，请重试。') }
    finally { setBusy(false) }
  }
  async function logout() {
    setBusy(true); setError('')
    try { await cloudRequest('account-logout', 'POST', {}); onReset(); setStatus(previous => ({ ...previous!, account: null })); setPassword(''); await refresh() }
    catch (failure) { setError(failure instanceof Error ? failure.message : '账号退出失败。') }
    finally { setBusy(false) }
  }
  if (status?.enabled === false) return <>{children}</>
  const announcementScope = status?.account?.id ? `account:${status.account.id}` : 'public'
  return <Localized>{status && status.account?.role !== 'operator' && <AnnouncementNotifications key={announcementScope} scope={announcementScope} />}{status?.account ? <AccountContext.Provider value={status.account}>
    <div className="account-toolbar"><span data-verbatim>{status.account.username}</span>{status.account.role === 'user' && <><a className="button small" href={`?view=${encodeURIComponent(status.account.username)}`} target="_blank" rel="noopener noreferrer">只读分享</a><UserManualButton inline /><button className="button small" disabled={busy} onClick={() => setTool('feedback')}>反馈与充电</button><button className="button small" disabled={busy} onClick={() => setChangePassword(true)}>修改登录密码</button><button className="button small danger-quiet" disabled={busy} onClick={() => setTool('delete')}>注销账号</button></>}<button className="button small" disabled={busy} onClick={() => void logout()}>退出账号</button>{error && <PopupNotice text={error} />}</div>
    {status.account.role === 'user' && status.account.needsSetup && <AccountOnboarding key={`onboarding-${status.account.id}`} onAdmin={onAdmin} onConfigured={async () => { await refreshCloudSecurity(); await refresh() }} />}
    {changePassword && status.account.role === 'user' && <AccountPassword onClose={() => setChangePassword(false)} onChanged={() => { setChangePassword(false); onReset(); void refresh().catch(e => setError(e.message)) }} />}
    {tool === 'feedback' && status.account.role === 'user' && <UserFeedback onClose={() => setTool(null)} />}
    {tool === 'delete' && status.account.role === 'user' && <AccountDelete username={status.account.username} onClose={() => setTool(null)} onDeleted={pending => { setTool(null); onReset(); setStatus({ ...status, account: null }); setNotice(pending ? '账号已禁用，所有访问已撤销；档案清理由管理员继续处理。' : '账号已永久注销。'); void refresh().catch(e => setError(e.message)) }} />}
    {status.account.role === 'operator' ? <OperatorConsole /> : <div key={status.account.id}>{children}</div>}
  </AccountContext.Provider> : <main className="mode-page"><section className="mode-panel panel">
    <div className="mode-brand">FLAMESCION</div><h1>{!status && error ? '云端数据尚不可用' : setup ? '账号系统初始化' : register ? '注册账号' : '账号登录'}</h1>
    {!status ? <><p>正在读取账号状态…</p><button className="button" onClick={() => void refresh().catch(e => setError(e.message))}>重新连接</button></> : <form className="login-form" onSubmit={event => { event.preventDefault(); void submit() }}>
      <fieldset className="editor-fieldset" disabled={busy}>
        {setup ? <>
          <p className="cloud-warning">仅所有者操作：保留现有存档为Kiana，创建独立test副本。三个登录密码由你手动设置；不改变原有模式密码。隔离本机服务没有真实进度，仅含默认空白种子。</p>
          {([['setupToken', '账号初始化令牌'], ['sourceAdminPassword', '原存档管理员密码'], ['kianaPassword', 'Kiana登录密码'], ['testPassword', 'test登录密码'], ['operatorPassword', '平台管理登录密码']] as const).map(([key, label]) => <PasswordInput key={key} label={label} required minLength={key === 'setupToken' ? 32 : 6} maxLength={256} autoComplete={key === 'setupToken' ? 'off' : key === 'sourceAdminPassword' ? 'current-password' : 'new-password'} value={fields[key]} onChange={e => setFields({ ...fields, [key]: e.target.value })} />)}
          <label className="consent-label"><input type="checkbox" required checked={copyConfirmed} onChange={e => setCopyConfirmed(e.target.checked)} />我确认绑定Kiana并复制独立test档案，已保留备份。</label>
        </> : status.initialized ? <>
          <label>用户名<input required minLength={3} maxLength={32} autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} /></label>
          <PasswordInput label="登录密码" required minLength={6} maxLength={256} autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} />
          {register && <><PasswordInput label="激活码" required maxLength={256} autoComplete="off" value={activationCode} onChange={e => setActivationCode(e.target.value)} /><p className="field-hint">注册后，你就是自己档案的管理员。管理密码已自动设为这次注册的登录密码，不用再创建一个；登录后只需决定如何保护分享内容。新账号的院校、专业清单为空。</p></>}
        </> : <p>账号系统尚未初始化，请联系所有者完成设置。</p>}
        {(setup || status.initialized) && <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><button className="button primary" type="submit">{busy ? '正在验证…' : setup ? '创建账号系统' : register ? '注册并登录' : '登录账号'}</button>{/* TEMP-10043 removable entry; never submits the login form. */}{!setup && !register && <a className="button" href="/10043" style={{ background: '#7042a5', color: '#FFFFFF', borderColor: '#7042a5' }} data-verbatim>联名上书 / Joint petition</a>}</div>}
      </fieldset>
      <div className="login-actions">{status.initialized && !setup && <button type="button" className="button" disabled={busy} onClick={() => { setRegister(!register); setError(''); setPassword(''); setActivationCode('') }}>{register ? '已有账号，去登录' : '使用激活码注册'}</button>}{!status.initialized && status.setupAvailable && <button type="button" className="button" disabled={busy} onClick={() => setSetup(!setup)}>{setup ? '返回' : '所有者初始化'}</button>}</div>
    </form>}
    {error && <PopupNotice text={error} />}
    {notice && <PopupNotice text={notice} error={false} onClose={() => setNotice('')} />}
    {onLocal && <div className="channel-controls"><button type="button" className="button" disabled={busy} onClick={onLocal}>返回离线本地存档</button></div>}
  </section></main>}</Localized>
}
