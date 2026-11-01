import { useState } from 'react'
import { readCredential, verifyPassword } from '../lib/auth'
import { cloudRequest } from '../lib/cloud'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { PasswordInput } from './PasswordInput'

export function AdminLogin({ cloud, onClose, onSuccess, onboarding = false }: { cloud: boolean; onClose: () => void; onSuccess: () => void; onboarding?: boolean }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function login() {
    setBusy(true); setError('')
    try {
      if (cloud) await cloudRequest('login', 'POST', { password })
      else {
        const credential = readCredential(localStorage)
        if (!credential || !await verifyPassword(password, credential)) throw new Error('管理员密码不正确。')
        if (JSON.stringify(readCredential(localStorage)) !== JSON.stringify(credential)) throw new Error('密码记录已变化，请重新进入管理员模式。')
      }
      setPassword(''); onSuccess()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '云端登录失败。') }
    finally { setBusy(false) }
  }
  return <Modal title="进入管理员模式" onClose={() => { if (!busy) onClose() }}>
    <form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void login() }}>
      {onboarding && <p>请输入注册时的登录密码，这是系统已为你设好的初始管理密码；如果后来改过管理密码，请用修改后的密码。</p>}
      <PasswordInput label="管理员密码" autoFocus required minLength={6} maxLength={256} autoComplete="current-password" value={password} disabled={busy} onChange={event => setPassword(event.target.value)} />
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy}>{busy ? '正在验证…' : '登录'}</button></div>
    </form>
  </Modal>
}
