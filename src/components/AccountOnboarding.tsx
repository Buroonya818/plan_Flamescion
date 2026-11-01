import { useState } from 'react'
import { AdminLogin } from './AdminLogin'
import { Modal } from './Modal'
import { ViewerPassword } from './ViewerPassword'
import { Localized } from '../lib/i18n'

export function AccountOnboarding({ onAdmin, onConfigured }: { onAdmin: () => void; onConfigured: () => Promise<void> }) {
  const [step, setStep] = useState<'welcome' | 'login' | 'password' | 'paused'>('welcome')
  function begin() { setStep('login') }
  const guidance = <><p>这里的“管理员”就是你自己，不是网站维护者。你负责添加院校、专业和记录进度。</p><ol><li>登录密码：用来进入你的账号。</li><li>管理密码：用来确认是你本人在编辑。注册时已自动设好，与当时的登录密码相同，不需要重新创建；改过就用当前管理密码。</li><li>查看密码：给需要看完整资料的人，和管理密码不能相同。你可以设置一个，也可以明确关闭查看保护；关闭前请确认未隐藏内容可被分享访问者看到。</li></ol><p>接下来只会验证现有管理密码，再让你选择分享保护方式，不会重设你的登录或管理密码。</p></>
  return <Localized>
    <aside className="account-onboarding setup-callout" aria-labelledby="first-step-heading"><span className="setup-step-number" aria-hidden="true">01</span><div><h2 id="first-step-heading">你就是自己档案的管理员</h2><p>管理密码已设好，不用再创建。下一步只需选择分享时的隐私保护。</p><button className="button primary" onClick={begin}>用现有密码继续</button></div></aside>
    {step === 'welcome' && <Modal title="你就是自己档案的管理员" onClose={() => setStep('paused')}><div className="setup-welcome"><span className="setup-step-number" aria-hidden="true">01</span><p className="setup-lead">欢迎！先分清三个密码，就能放心开始。</p>{guidance}</div><div className="modal-footer"><button className="button" onClick={() => setStep('paused')}>稍后设置</button><button className="button primary" onClick={begin}>用现有密码继续</button></div></Modal>}
    {step === 'login' && <AdminLogin cloud onboarding onClose={() => setStep('paused')} onSuccess={() => { onAdmin(); setStep('password') }} />}
    {step === 'password' && <ViewerPassword cloud onClose={() => setStep('paused')} onChanged={async () => { await onConfigured(); setStep('paused') }} />}
  </Localized>
}
