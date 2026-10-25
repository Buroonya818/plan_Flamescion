import { useEffect, useRef, useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { Modal } from './Modal'
import { PasswordInput } from './PasswordInput'

export function UserCode({ onClose }: { onClose: () => void }) {
  const [code, setCode] = useState('')
  const [deadline, setDeadline] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const requested = useRef(false)
  async function generate() {
    setBusy(true); setError(''); setCode('')
    try {
      const result = await cloudRequest<{ code: string; expires: number; serverNow: number }>('user-code', 'POST', {})
      setCode(result.code); setDeadline(Date.now() + Math.max(0, result.expires - result.serverNow))
    } catch (failure) { setError(failure instanceof Error ? failure.message : '验证码生成失败。') }
    finally { setBusy(false) }
  }
  useEffect(() => { if (!requested.current) { requested.current = true; void generate() } }, [])
  useEffect(() => {
    const tick = () => { const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); setSeconds(remaining); if (!remaining) setCode('') }
    tick(); const timer = window.setInterval(tick, 250); return () => window.clearInterval(timer)
  }, [deadline])
  return <Modal title="动态验证码" onClose={() => { if (!busy) onClose() }}>
    <p className="information-intro">仅在你同意临时协助编辑时提供此码。验证码为六位数字，60秒有效且只能使用一次；重新生成会作废旧码和旧授权。</p>
    {error && <p className="form-error" role="alert">{error}</p>}
    {code && seconds > 0 ? <div className="dynamic-code"><strong data-verbatim>{code}</strong><p>有效剩余秒数：<span>{seconds}</span></p></div> : <p>当前没有有效验证码。</p>}
    <div className="modal-footer"><button className="button" disabled={busy} onClick={onClose}>关闭</button><button className="button primary" disabled={busy} onClick={() => void generate()}>{busy ? '正在生成…' : '生成动态验证码'}</button></div>
  </Modal>
}

export function AccountPassword({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const [oldPassword, setOldPassword] = useState(''), [newPassword, setNewPassword] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function save() {
    setBusy(true); setError('')
    try { await cloudRequest('account-password', 'POST', { oldPassword, newPassword }); onChanged() }
    catch (failure) { setError(failure instanceof Error ? failure.message : '登录密码修改失败。') }
    finally { setBusy(false) }
  }
  return <Modal title="修改登录密码" onClose={() => { if (!busy) onClose() }}><form className="cloud-tool-form" onSubmit={e => { e.preventDefault(); void save() }}>
    <p>登录密码可与模式密码重复。此处只修改账号登录密码，不改变模式密码或申请存档；其他旧账号会话将失效。</p>
    <PasswordInput label="原登录密码" autoComplete="current-password" required minLength={6} maxLength={256} disabled={busy} value={oldPassword} onChange={e => setOldPassword(e.target.value)} />
    <PasswordInput label="新登录密码" autoComplete="new-password" required minLength={6} maxLength={256} disabled={busy} value={newPassword} onChange={e => setNewPassword(e.target.value)} />
    {error && <p role="alert" className="form-error">{error}</p>}
    <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy}>保存登录密码</button></div>
  </form></Modal>
}
