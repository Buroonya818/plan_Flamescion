import { useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { CAPACITY_HELP } from '../lib/accountCapacity'
import { Modal } from './Modal'
import { PasswordInput } from './PasswordInput'
import { PopupNotice } from './PopupNotice'

export function AccountUpgrade({ onClose, onUpgraded, onOfficial }: { onClose: () => void; onUpgraded: () => Promise<void>; onOfficial: () => void }) {
  const [code, setCode] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function redeem() {
    if (busy) return
    setBusy(true); setError('')
    try { await cloudRequest('account-upgrade', 'POST', { activationCode: code.trim() }); setCode(''); await onUpgraded(); onClose() }
    catch (failure) { setError(failure instanceof Error ? failure.message : '扩容未确认，请刷新账号状态后重试。') }
    finally { setBusy(false) }
  }
  return <Modal title="免费扩容" closeOnBackdrop={false} onClose={() => { if (!busy) onClose() }}><form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void redeem() }}>
    <p>{CAPACITY_HELP}</p><button type="button" className="button" disabled={busy} onClick={onOfficial}>前往官方账号</button>
    <PasswordInput label="激活码" required maxLength={256} autoComplete="off" value={code} disabled={busy} onChange={event => setCode(event.target.value)} />
    <p className="field-hint">使用管理员生成的原有激活码；兑换会使用一次额度，不改变申请记录或任何密码。</p>
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button className="button primary" disabled={busy || !code.trim()}>{busy ? '正在验证…' : '兑换并解除容量限制'}</button></div>
  </form></Modal>
}
