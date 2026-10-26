import { useState } from 'react'
import { AdminLogin } from './AdminLogin'
import { Modal } from './Modal'
import { ViewerPassword } from './ViewerPassword'
import { Localized } from '../lib/i18n'

export function AccountOnboarding({ onAdmin, onConfigured }: { onAdmin: () => void; onConfigured: () => Promise<void> }) {
  const [step, setStep] = useState<'welcome' | 'login' | 'password' | 'paused'>('welcome')
  function begin() { setStep('login') }
  const guidance = <><p>新注册账号的初始管理员模式密码与注册时的登录密码相同；若已修改，请使用当前管理员密码。</p><ol><li>进入管理员模式，验证管理员密码。</li><li>设置独立查看密码，或明确确认关闭查看保护。</li><li>完成后开始添加专业、查看与分享申请。</li></ol></>
  return <Localized>
    <aside className="account-onboarding setup-callout" aria-labelledby="first-step-heading"><span className="setup-step-number" aria-hidden="true">01</span><div><h2 id="first-step-heading">第一步：进入管理员模式设置密码</h2><p>请先完成密码设置，再使用完整的查看与分享功能。</p><button className="button primary" onClick={begin}>立即进入管理员模式</button></div></aside>
    {step === 'welcome' && <Modal title="第一步：进入管理员模式设置密码" onClose={() => setStep('paused')}><div className="setup-welcome"><span className="setup-step-number" aria-hidden="true">01</span><p className="setup-lead">欢迎使用！开始之前，请先完成密码设置。</p>{guidance}</div><div className="modal-footer"><button className="button" onClick={() => setStep('paused')}>稍后设置</button><button className="button primary" onClick={begin}>立即进入管理员模式</button></div></Modal>}
    {step === 'login' && <AdminLogin cloud onClose={() => setStep('paused')} onSuccess={() => { onAdmin(); setStep('password') }} />}
    {step === 'password' && <ViewerPassword cloud onClose={() => setStep('paused')} onChanged={async () => { await onConfigured(); setStep('paused') }} />}
  </Localized>
}
