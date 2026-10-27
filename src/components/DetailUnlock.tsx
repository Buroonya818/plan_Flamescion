import { useState } from 'react'
import { VIEWER_KEY, grantLocalDetail, readCredential, verifyPassword } from '../lib/auth'
import { cloudRequest } from '../lib/cloud'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { PasswordInput } from './PasswordInput'

export function DetailUnlock({ cloud, sharedUser, onClose, onUnlocked }: { cloud: boolean; sharedUser?: string; onClose: () => void; onUnlocked: () => void | Promise<void> }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function unlock() {
    setBusy(true); setError('')
    try {
      if (cloud) await cloudRequest(sharedUser === undefined ? 'detail-login' : 'share-login', 'POST', { password }, sharedUser === undefined ? {} : { publicUser: sharedUser })
      else {
        const before = localStorage.getItem(VIEWER_KEY)
        const credential = readCredential(localStorage, VIEWER_KEY)
        if (!credential) throw new Error('尚未设置查看密码，请联系管理员。')
        if (!await verifyPassword(password, credential)) throw new Error('查看密码不正确，请重试。')
        if (before !== localStorage.getItem(VIEWER_KEY)) throw new Error('查看密码已变化，请重新登录。')
        grantLocalDetail()
      }
      setPassword(''); await onUnlocked()
    } catch (failure) { setError(failure instanceof Error ? failure.message : '云端登录失败。') }
    finally { setBusy(false) }
  }
  return <Modal title="查看敏感信息" onClose={() => { if (!busy) onClose() }}><form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void unlock() }}>
    <p>输入独立查看密码后显示完整只读内容，不授予编辑权限。</p>
    <PasswordInput label="查看密码" autoFocus autoComplete="current-password" required minLength={6} maxLength={256} value={password} disabled={busy} onChange={event => setPassword(event.target.value)} />
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div className="login-actions"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy}>{busy ? '正在验证…' : '登录'}</button></div>
  </form></Modal>
}
