import { useEffect, useState } from 'react'
import { AUTH_KEY, DETAIL_ACCESS_KEY, VIEWER_KEY, createCredential, detailPasswordRequired, readCredential, verifyPassword } from '../lib/auth'
import { cloudRequest } from '../lib/cloud'
import type { CloudStatus } from '../lib/cloud'
import { tr } from '../lib/i18n'
import { Modal } from './Modal'
import { PasswordInput } from './PasswordInput'

export function ViewerPassword({ cloud, onClose, onChanged }: { cloud: boolean; onClose: () => void; onChanged: () => void | Promise<void> }) {
  const [adminPassword, setAdminPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [required, setRequired] = useState(true)
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState('')
  useEffect(() => {
    let active = true
    void (async () => {
      try {
        if (cloud) {
          const status = await cloudRequest<CloudStatus>('status')
          if (!status.authenticated || !status.revision) throw new Error('管理员会话已失效，请返回模式选择重新登录。')
          if (active) { setRequired(status.detailPasswordRequired !== false); setRevision(status.revision) }
        } else if (active) setRequired(detailPasswordRequired(localStorage))
        if (active) setLoading(false)
      } catch (failure) { if (active) setError(failure instanceof Error ? failure.message : '查看密码设置无效。') }
    })()
    return () => { active = false }
  }, [cloud])

  async function saveAccess() {
    if (!required && !window.confirm(tr('关闭密码将允许任何人查看全部详细数据，包括备注、金额及导出备份。确定关闭吗？'))) return
    setBusy(true); setError('')
    try {
      if (cloud) await cloudRequest('detail-access', 'POST', { adminPassword, passwordRequired: required, revision, sharingConfirmed: !required })
      else {
        const before = localStorage.getItem(AUTH_KEY)
        const accessBefore = localStorage.getItem(DETAIL_ACCESS_KEY)
        const admin = readCredential(localStorage)
        if (!admin || !await verifyPassword(adminPassword, admin)) throw new Error('管理员密码不正确。')
        if (required && !readCredential(localStorage, VIEWER_KEY)) throw new Error('请先设置查看密码，再开启密码保护。')
        if (localStorage.getItem(AUTH_KEY) !== before || localStorage.getItem(DETAIL_ACCESS_KEY) !== accessBefore) throw new Error('访问设置已变化，请重新打开设置后重试。')
        localStorage.setItem(DETAIL_ACCESS_KEY, JSON.stringify({ version: 1, passwordRequired: required }))
      }
      await onChanged()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '查看密码未能保存，请重试。') }
    finally { setBusy(false) }
  }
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
      <fieldset className="editor-fieldset" disabled={busy || loading}>
        <PasswordInput label="管理员密码" autoComplete="current-password" required minLength={6} maxLength={256} value={adminPassword} onChange={event => setAdminPassword(event.target.value)} />
        <label className="consent-label"><input type="checkbox" checked={required} onChange={event => setRequired(event.target.checked)} />详细模式需要密码</label>
        {!required && <p className="cloud-warning">关闭后，任何人均可读取详细数据（含备注、金额和备份）；编辑仍需管理员密码。</p>}
        <button type="button" className="button" onClick={() => void saveAccess()}>保存访问设置</button>
        <PasswordInput label="新查看密码" autoComplete="new-password" required minLength={6} maxLength={256} value={password} onChange={event => setPassword(event.target.value)} />
        <PasswordInput label="确认查看密码" autoComplete="new-password" required minLength={6} maxLength={256} value={confirmation} onChange={event => setConfirmation(event.target.value)} />
      </fieldset>{error && <p role="alert" className="form-error">{error}</p>}
      <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy || loading}>{busy ? '正在保存…' : '保存查看密码'}</button></div>
    </form>
  </Modal>
}
