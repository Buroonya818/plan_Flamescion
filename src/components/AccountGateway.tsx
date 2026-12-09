import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { PopupNotice } from './PopupNotice'
import type { ReactNode } from 'react'
import { cloudRequest, refreshCloudSecurity } from '../lib/cloud'
import { Localized } from '../lib/i18n'
import { PasswordInput } from './PasswordInput'
import { deferred } from './Deferred'
import { AccountDelete, AccountPassword } from './AccountTools'
import { UserFeedback } from './AccountFeedback'
import { QuestionFields, RecoverPassword, SecuritySetup } from './AccountRecovery'
import { freshQuestions } from '../lib/securityQuestions'
import { AccountOnboarding } from './AccountOnboarding'
import { UserManualButton } from './Information'
import { AnnouncementNotifications } from './Announcements'
import { AccountUpgrade } from './AccountUpgrade'
import { CAPACITY_HELP } from '../lib/accountCapacity'
import type { AccountPlan } from '../lib/accountCapacity'

const OperatorConsole = deferred<Record<string, never>>(() => import('./OperatorConsole').then(m => ({ default: m.OperatorConsole })), '平台管理', true)

interface Account { id?: string; username: string; role: 'user' | 'operator'; needsSetup?: boolean; needsRecovery?: boolean; plan?: AccountPlan; experience?: boolean }
interface Status { enabled: boolean; initialized?: boolean; setupAvailable?: boolean; account?: Account | null }
export const AccountContext = createContext<Account | null>(null)
export const useAccount = () => useContext(AccountContext)

export function AccountGateway({ children, onReset, onAdmin, onLocal }: { children: ReactNode; onReset: () => void; onAdmin: () => void; onLocal?: () => void }) {
  const [status, setStatus] = useState<Status | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [register, setRegister] = useState<'direct' | 'activation' | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [recover,setRecover] = useState(false), [questions,setQuestions] = useState(freshQuestions)
  const [activationCode, setActivationCode] = useState('')
  const [setup, setSetup] = useState(false)
  const [fields, setFields] = useState({ setupToken: '', sourceAdminPassword: '', kianaPassword: '', testPassword: '', operatorPassword: '' })
  const [copyConfirmed, setCopyConfirmed] = useState(false)
  const [changePassword, setChangePassword] = useState(false)
  const [tool, setTool] = useState<'feedback' | 'official' | 'upgrade' | 'delete' | null>(null)
  const [notice, setNotice] = useState('')
  const generation = useRef(0)
  async function refresh() {
    const read = ++generation.current
    const next = await cloudRequest<Status>('account-status')
    if (read !== generation.current) return
    setStatus(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next)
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
      } else if (register) await cloudRequest(register === 'direct' ? 'account-register-direct' : 'account-register', 'POST', { username, password, questions, ...(register === 'activation' ? { activationCode: activationCode.trim() } : {}) })
      else await cloudRequest('account-login', 'POST', { username, password })
      setPassword(''); setActivationCode(''); setQuestions(freshQuestions()); setRegister(null); onReset(); await refresh()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '账号操作失败，请重试。') }
    finally { setBusy(false) }
  }
  function registration(next: typeof register) { setRegister(next); setQuestions(freshQuestions()); setError(''); setPassword(''); setActivationCode('') }
  async function experience() {
    if (busy) return
    setBusy(true); setError('')
    try { await cloudRequest('account-experience', 'POST', {}); registration(null); onReset(); await refresh() }
    catch (failure) { setError(failure instanceof Error ? failure.message : '体验账号暂不可用，请稍后重试。') }
    finally { setBusy(false) }
  }
  async function logout() {
    setBusy(true); setError('')
    try { await cloudRequest('account-logout', 'POST', {}); onReset(); setStatus(previous => ({ ...previous!, account: null })); setPassword(''); await refresh() }
    catch (failure) { setError(failure instanceof Error ? failure.message : '账号退出失败。') }
    finally { setBusy(false) }
  }
  if (status?.enabled === false) return <>{children}</>
  if (status?.account?.needsRecovery) return <><SecuritySetup key={status.account.username} username={status.account.username} onSaved={refresh} onLogout={logout} />{error && <PopupNotice text={error} />}</>
  const announcementScope = status?.account?.id ? `account:${status.account.id}` : 'public'
  return <Localized>{status && status.account?.role !== 'operator' && <AnnouncementNotifications key={announcementScope} scope={announcementScope} />}{status?.account ? <AccountContext.Provider value={status.account}>
    <div className="account-toolbar"><span data-verbatim>{status.account.username}</span>{status.account.role === 'user' && <><a className="button small" href={`?view=${encodeURIComponent(status.account.username)}`} target="_blank" rel="noopener noreferrer">只读分享</a><UserManualButton inline /><button className="button small" disabled={busy} onClick={() => setTool('feedback')}>反馈与充电</button>{!status.account.experience && <><button className="button small" disabled={busy} onClick={() => setChangePassword(true)}>修改登录密码</button><button className="button small danger-quiet" disabled={busy} onClick={() => setTool('delete')}>注销账号</button></>}</>}<button className="button small" disabled={busy} onClick={() => void logout()}>退出账号</button>{error && <PopupNotice text={error} />}</div>
    {status.account.username.toLowerCase() === 'test' && <aside className="account-experience-notice" role="note">当前为共享test体验账号，请勿填写个人隐私。体验登录无需密码；管理员模式仍需账号登录密码，未验证不能编辑。敏感信息继续遵守原查看保护。</aside>}
    {status.account.role === 'user' && status.account.plan === 'limited' && <aside className="account-capacity-notice"><p>{CAPACITY_HELP}</p><button className="button small" disabled={busy} onClick={() => setTool('upgrade')}>免费扩容</button></aside>}
    {tool === 'upgrade' && status.account.plan === 'limited' && <AccountUpgrade onClose={() => setTool(null)} onUpgraded={refresh} onOfficial={() => setTool('official')} />}
    {status.account.role === 'user' && status.account.needsSetup && <AccountOnboarding key={`onboarding-${status.account.id}`} onAdmin={onAdmin} onConfigured={async () => { await refreshCloudSecurity(); await refresh() }} />}
    {changePassword && status.account.role === 'user' && <AccountPassword onClose={() => setChangePassword(false)} onChanged={() => { setChangePassword(false); onReset(); void refresh().catch(e => setError(e.message)) }} />}
    {(tool === 'feedback' || tool === 'official') && status.account.role === 'user' && <UserFeedback key={tool} initialPage={tool === 'official' || status.account.experience ? 'official' : 'feedback'} experience={status.account.experience} onClose={() => setTool(null)} />}
    {tool === 'delete' && status.account.role === 'user' && <AccountDelete username={status.account.username} onClose={() => setTool(null)} onDeleted={pending => { setTool(null); onReset(); setStatus({ ...status, account: null }); setNotice(pending ? '账号已禁用，所有访问已撤销；档案清理由管理员继续处理。' : '账号已永久注销。'); void refresh().catch(e => setError(e.message)) }} />}
    {status.account.role === 'operator' ? <OperatorConsole /> : <div key={status.account.id}>{children}</div>}
  </AccountContext.Provider> : <main className="mode-page"><section className="mode-panel panel">
    <div className="mode-brand">FLAMESCION</div><h1>{!status && error ? '云端数据尚不可用' : setup ? '账号系统初始化' : register ? '注册账号' : '账号登录'}</h1>
    {!status ? <><p>正在读取账号状态…</p><button className="button" onClick={() => void refresh().catch(e => setError(e.message))}>重新连接</button></> : <form className="login-form" onSubmit={event => { event.preventDefault(); void submit() }}>
      <fieldset className="editor-fieldset" disabled={busy}>
        {setup ? <>
          <p className="cloud-warning">仅所有者操作：保留现有存档为Kiana，创建独立test副本。请分别设置三个账号的登录密码；档案管理使用对应账号的登录密码，查看密码保留。隔离本机服务没有真实进度，仅含默认空白种子。</p>
          {([['setupToken', '账号初始化令牌'], ['sourceAdminPassword', '原存档管理员密码'], ['kianaPassword', 'Kiana登录密码'], ['testPassword', 'test登录密码'], ['operatorPassword', '平台管理登录密码']] as const).map(([key, label]) => <PasswordInput key={key} label={label} required minLength={key === 'setupToken' ? 32 : 6} maxLength={256} autoComplete={key === 'setupToken' ? 'off' : key === 'sourceAdminPassword' ? 'current-password' : 'new-password'} value={fields[key]} onChange={e => setFields({ ...fields, [key]: e.target.value })} />)}
          <label className="consent-label"><input type="checkbox" required checked={copyConfirmed} onChange={e => setCopyConfirmed(e.target.checked)} />我确认绑定Kiana并复制独立test档案，已保留备份。</label>
        </> : status.initialized ? <>
          <label>用户名<input required minLength={3} maxLength={32} autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} /></label>
          <PasswordInput label="登录密码" required minLength={6} maxLength={256} autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} />
          {register && <>{register === 'activation' && <PasswordInput label="激活码" required maxLength={256} autoComplete="off" value={activationCode} onChange={e => setActivationCode(e.target.value)} />}{register === 'direct' && <p className="field-hint">{CAPACITY_HELP}</p>}<p className="field-hint">注册后，你就是自己档案的管理员。登录密码同时用于管理员模式；查看密码单独设置。新账号的院校、专业清单为空。</p><QuestionFields key={register} rows={questions} onChange={setQuestions} /></>}
        </> : <p>账号系统尚未初始化，请联系所有者完成设置。</p>}
        {(setup || status.initialized) && <div className="login-primary-row"><button className="button primary account-primary-action" type="submit">{busy ? '正在验证…' : setup ? '创建账号系统' : register ? '注册并登录' : '登录账号'}</button>{!setup && !register && <button type="button" className="button" onClick={() => { setError(''); setPassword(''); setRecover(true) }}>找回密码</button>}</div>}
      </fieldset>
      <div className="login-actions registration-actions">{status.initialized && !setup && <><button type="button" className="button" aria-pressed={register === 'direct'} disabled={busy} onClick={() => registration('direct')}>直接注册</button><button type="button" className="button" aria-pressed={register === 'activation'} disabled={busy} onClick={() => registration('activation')}>使用激活码注册</button><button type="button" className="button experience-button" disabled={busy} onClick={() => void experience()}>体验</button>{register && <button type="button" className="text-button" disabled={busy} onClick={() => registration(null)}>已有账号，去登录</button>}</>}{!status.initialized && status.setupAvailable && <button type="button" className="button" disabled={busy} onClick={() => setSetup(!setup)}>{setup ? '返回' : '所有者初始化'}</button>}</div>
      {status.initialized && !setup && <p className="field-hint">体验将免密码登录共享test账号；进入管理员模式仍需管理密码。</p>}
    </form>}
    {error && <PopupNotice text={error} />}
    {recover && <RecoverPassword initialName={username} onClose={() => setRecover(false)} onReset={name => { setRecover(false); registration(null); setUsername(name); setNotice('密码已重设，请使用新密码登录。') }} />}
    {notice && <PopupNotice text={notice} error={false} onClose={() => setNotice('')} />}
    {onLocal && <div className="channel-controls"><button type="button" className="button" disabled={busy} onClick={onLocal}>返回离线本地存档</button></div>}
  </section></main>}</Localized>
}
