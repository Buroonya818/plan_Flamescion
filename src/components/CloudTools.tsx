import { useState } from 'react'
import { AUTH_KEY, VIEWER_KEY, readCredential } from '../lib/auth'
import { CLOUD_SITE, cloudRequest } from '../lib/cloud'
import { loadData } from '../lib/domain'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { PasswordInput } from './PasswordInput'

export function CloudMigration({ onClose, onComplete }: { onClose: () => void; onComplete: () => void }) {
  const [token, setToken] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function migrate() {
    setBusy(true); setError('')
    try {
      const loaded = loadData(localStorage)
      if (loaded.error) throw new Error(loaded.error)
      const credential = readCredential(localStorage)
      if (!credential) throw new Error('请先设置并登录本地管理员，原密码会随数据安全迁移。')
      // Credentials are sent only to the configured same-origin Netlify API, with owner confirmation.
      if (!localStorage.getItem(AUTH_KEY)) throw new Error('本地密码记录已变化，请重新登录。')
      const viewerCredential = readCredential(localStorage, VIEWER_KEY)
      await cloudRequest('bootstrap', 'POST', { setupToken: token, credential, viewerCredential, data: loaded.data, sharingConfirmed: confirmed })
      setToken(''); onComplete()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '迁移失败。原本地存档未删除。') }
    finally { setBusy(false) }
  }
  return <Modal title="首次迁移到云端" onClose={() => { if (!busy) onClose() }}>
    <form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void migrate() }}>
      <p>目标：{CLOUD_SITE}</p><p>上传全部专业进度、备注、金额、全局任务、排序、置顶、修改时间及当前密码派生值；原管理员密码不变。不会删除本地原存档。</p>
      <p className="cloud-warning">仅用于云端首次初始化。云端已有数据时会拒绝；此时请登录云端管理员，导入本地导出的申请 JSON，不能用初始化覆盖。</p>
      <fieldset className="editor-fieldset" disabled={busy}>
        <PasswordInput label="站点初始化令牌" autoComplete="off" minLength={32} maxLength={256} required value={token} onChange={event => setToken(event.target.value)} />
        <label className="consent-label"><input type="checkbox" required checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />我同意上传数据；录取模式会公开 Offer 名称及录取日期，详细信息由独立查看密码保护。已设置的本地查看密码会一同迁移。</label>
      </fieldset>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy}>{busy ? '正在迁移…' : '上传现有数据和密码'}</button></div>
    </form>
  </Modal>
}

export function CloudPassword({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const [oldPassword, setOldPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function change() {
    setBusy(true); setError('')
    try {
      if (password !== confirmation) throw new Error('两次输入的新密码不一致。')
      await cloudRequest('password', 'POST', { oldPassword, newPassword: password })
      onChanged()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '无法确认改密结果，请重新登录验证。') }
    finally { setBusy(false) }
  }
  return <Modal title="修改云端管理员密码" onClose={() => { if (!busy) onClose() }}>
    <form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void change() }}>
      <p>本机云端模式与公网共用此密码。成功后，其他设备的旧会话立即失效；离线副本的本地锁不受影响。</p>
      <fieldset className="editor-fieldset" disabled={busy}>
        <PasswordInput label="原密码" autoComplete="current-password" required minLength={6} maxLength={256} value={oldPassword} onChange={event => setOldPassword(event.target.value)} />
        <PasswordInput label="新密码" autoComplete="new-password" required minLength={6} maxLength={256} value={password} onChange={event => setPassword(event.target.value)} />
        <PasswordInput label="确认新密码" autoComplete="new-password" required minLength={6} maxLength={256} value={confirmation} onChange={event => setConfirmation(event.target.value)} />
      </fieldset>{error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy}>{busy ? '正在修改…' : '确认修改密码'}</button></div>
    </form>
  </Modal>
}
