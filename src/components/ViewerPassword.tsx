import { useState } from 'react'
import { AUTH_KEY, VIEWER_KEY, createCredential, readCredential, verifyPassword } from '../lib/auth'
import { cloudRequest } from '../lib/cloud'
import { Modal } from './Modal'

export function ViewerPassword({ cloud, onClose, onChanged }: { cloud: boolean; onClose: () => void; onChanged: () => void | Promise<void> }) {
  const [adminPassword, setAdminPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function save() {
    setBusy(true); setError('')
    try {
      if (password !== confirmation) throw new Error('两次输入的查看密码不一致。')
      if (cloud) await cloudRequest('detail-password', 'POST', { adminPassword, newPassword: password })
      else {
        const before = localStorage.getItem(AUTH_KEY)
        const viewerBefore = localStorage.getItem(VIEWER_KEY)
        const admin = readCredential(localStorage)
        if (!admin || !await verifyPassword(adminPassword, admin)) throw new Error('管理员密码不正确。')
        if (await verifyPassword(password, admin)) throw new Error('查看密码不能与管理员密码相同。')
        const next = await createCredential(password)
        if (localStorage.getItem(AUTH_KEY) !== before || localStorage.getItem(VIEWER_KEY) !== viewerBefore) throw new Error('密码设置已被其他页面修改，请重试。')
        localStorage.setItem(VIEWER_KEY, JSON.stringify(next))
      }
      await onChanged()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '查看密码未能保存，请重试。') }
    finally { setBusy(false) }
  }
  return <Modal title="设置详细模式查看密码" onClose={() => { if (!busy) onClose() }}>
    <form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void save() }}>
      <p>查看密码独立于管理员密码，只授权只读查看。设置或修改后，旧查看密码及其会话失效；申请数据和管理员密码不变。</p>
      <fieldset className="editor-fieldset" disabled={busy}>
        <label>管理员密码<input type="password" autoComplete="current-password" required minLength={6} maxLength={256} value={adminPassword} onChange={event => setAdminPassword(event.target.value)} /></label>
        <label>新查看密码<input type="password" autoComplete="new-password" required minLength={6} maxLength={256} value={password} onChange={event => setPassword(event.target.value)} /></label>
        <label>确认查看密码<input type="password" autoComplete="new-password" required minLength={6} maxLength={256} value={confirmation} onChange={event => setConfirmation(event.target.value)} /></label>
      </fieldset>{error && <p role="alert" className="form-error">{error}</p>}
      <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy}>{busy ? '正在保存…' : '保存查看密码'}</button></div>
    </form>
  </Modal>
}
