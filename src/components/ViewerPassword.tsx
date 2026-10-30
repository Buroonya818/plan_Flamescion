import { useEffect, useState } from 'react'
import { AUTH_KEY, DETAIL_ACCESS_KEY, VIEWER_KEY, createCredential, detailPasswordRequired, localHiddenFields, readCredential, verifyPassword } from '../lib/auth'
import { DETAIL_POLICY_VERSION, parseHiddenFields, SENSITIVE_FIELDS } from '../lib/detailAccess'
import type { SensitiveField } from '../lib/detailAccess'
import { cloudRequest } from '../lib/cloud'
import type { CloudStatus } from '../lib/cloud'
import { tr } from '../lib/i18n'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { PasswordInput } from './PasswordInput'
import { useAccount } from './AccountGateway'

export function ViewerPassword({ cloud, onClose, onChanged }: { cloud: boolean; onClose: () => void; onChanged: () => void | Promise<void> }) {
  const account = useAccount()
  const [adminPassword, setAdminPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [required, setRequired] = useState(true)
  const [originalRequired, setOriginalRequired] = useState(true)
  const [passwordSet, setPasswordSet] = useState(false)
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState('')
  const [originalAccess, setOriginalAccess] = useState<string | null>(null)
  const [hiddenFields, setHiddenFields] = useState<SensitiveField[]>([...SENSITIVE_FIELDS])
  const [originalHidden, setOriginalHidden] = useState<SensitiveField[]>([...SENSITIVE_FIELDS])
  useEffect(() => {
    let active = true
    void (async () => {
      try {
        if (cloud) {
          const status = await cloudRequest<CloudStatus>('status')
          if (!status.authenticated || !status.revision) throw new Error('管理员会话已失效，请返回模式选择重新登录。')
           if (active) { const next = status.detailPasswordRequired !== false; const fields = parseHiddenFields(status.hiddenFields); setHiddenFields(fields); setOriginalHidden(fields); setRequired(next); setOriginalRequired(next); setPasswordSet(Boolean(status.detailPasswordSet)); setRevision(status.revision) }
        } else if (active) {
           const next = detailPasswordRequired(localStorage)
           setOriginalAccess(localStorage.getItem(DETAIL_ACCESS_KEY))
           const fields = localHiddenFields(localStorage); setHiddenFields(fields); setOriginalHidden(fields)
          setRequired(next); setOriginalRequired(next); setPasswordSet(Boolean(readCredential(localStorage, VIEWER_KEY)))
        }
      } catch (failure) { if (active) setError(failure instanceof Error ? failure.message : '查看密码设置无效。') }
      finally { if (active) setLoading(false) }
    })()
    return () => { active = false }
  }, [cloud])

  function checkAdmin(value: string) {
    if (value.trim().length < 6) throw new Error('请输入至少 6 位管理员密码。')
  }
  function checkPassword(value: string, confirmationValue: string) {
    if (value.length < 6 || value.length > 256) throw new Error('查看密码需为 6–256 位。')
    if (value !== confirmationValue) throw new Error('两次输入的查看密码不一致。')
    if (value === adminPassword) throw new Error('查看密码不能与管理员密码相同。')
  }
  async function writePassword(value: string) {
    if (cloud) await cloudRequest('detail-password', 'POST', { adminPassword, newPassword: value })
    else {
      const before = localStorage.getItem(AUTH_KEY), viewerBefore = localStorage.getItem(VIEWER_KEY)
      const admin = readCredential(localStorage)
      if (!admin || !await verifyPassword(adminPassword, admin)) throw new Error('管理员密码不正确。')
      if (await verifyPassword(value, admin)) throw new Error('查看密码不能与管理员密码相同。')
      const next = await createCredential(value)
      if (localStorage.getItem(AUTH_KEY) !== before || localStorage.getItem(VIEWER_KEY) !== viewerBefore) throw new Error('密码设置已被其他页面修改，请重试。')
      localStorage.setItem(VIEWER_KEY, JSON.stringify(next))
    }
  }
  async function currentRevision(): Promise<string> {
    if (!cloud) return revision
    const status = await cloudRequest<CloudStatus>('status')
    if (!status.authenticated || !status.revision) throw new Error('管理员会话已失效，请返回模式选择重新登录。')
    if (status.detailPasswordRequired !== originalRequired || JSON.stringify(parseHiddenFields(status.hiddenFields)) !== JSON.stringify(originalHidden)) throw new Error('访问设置已变化，请重新打开设置后重试。')
    setRevision(status.revision); setPasswordSet(Boolean(status.detailPasswordSet))
    return status.revision
  }
  async function writeAccess(accessRevision = revision) {
    if (cloud) await cloudRequest('detail-access', 'POST', { adminPassword, passwordRequired: required, hiddenFields, revision: accessRevision, sharingConfirmed: !required })
    else {
      const before = localStorage.getItem(AUTH_KEY), accessBefore = localStorage.getItem(DETAIL_ACCESS_KEY)
      if (accessBefore !== originalAccess) throw new Error('访问设置已变化，请重新打开设置后重试。')
      const admin = readCredential(localStorage)
      if (!admin || !await verifyPassword(adminPassword, admin)) throw new Error('管理员密码不正确。')
      if (required && !readCredential(localStorage, VIEWER_KEY)) throw new Error('请先设置查看密码，再开启密码保护。')
      if (localStorage.getItem(AUTH_KEY) !== before || localStorage.getItem(DETAIL_ACCESS_KEY) !== accessBefore) throw new Error('访问设置已变化，请重新打开设置后重试。')
      localStorage.setItem(DETAIL_ACCESS_KEY, JSON.stringify({ version: 1, policyVersion: DETAIL_POLICY_VERSION, passwordRequired: required, hiddenFields }))
    }
  }

  async function save() {
    setError('')
    let passwordSaved = false
    try {
      checkAdmin(adminPassword)
      if (!cloud && localStorage.getItem(DETAIL_ACCESS_KEY) !== originalAccess) throw new Error('访问设置已变化，请重新打开设置后重试。')
      const passwordProvided = Boolean(password || confirmation)
      // Password inputs are hidden while protection is off, so they must never be applied then.
      if (required && passwordProvided) checkPassword(password, confirmation)
      if (required && !passwordSet && !passwordProvided) throw new Error('请先设置查看密码，再开启密码保护。')
      if (!required && required !== originalRequired && !window.confirm(tr(account ? '关闭模式密码后，分享链接将允许免登录读取完整详细数据（含备注、金额及备份）。确定关闭吗？' : '关闭密码将允许任何人查看全部详细数据，包括备注、金额及导出备份。确定关闭吗？'))) return
      setBusy(true)
      if (required && passwordProvided) { await writePassword(password); passwordSaved = true }
      // The one save action also applies the checkbox; enabling never relies on a second click.
      if (required !== originalRequired || JSON.stringify(hiddenFields) !== JSON.stringify(originalHidden)) {
        const accessRevision = cloud && passwordSaved ? await currentRevision() : revision
        await writeAccess(accessRevision)
      }
      await onChanged()
    } catch (failure) {
      const message = failure instanceof Error ? failure.message : '查看密码未能保存，请重试。'
      setError(passwordSaved ? `查看密码已保存，但访问设置未更新：${message}` : message)
    } finally { setBusy(false) }
  }

  const disabled = busy || loading
  return <Modal title="设置详细模式查看密码" onClose={() => { if (!busy) onClose() }}>
    <div className="cloud-tool-form">
      <p>查看密码独立于管理员密码，只授权只读查看。设置或修改后，旧查看密码及其会话失效；申请数据和管理员密码不变。</p>
      <fieldset className="editor-fieldset" disabled={disabled}>
        <PasswordInput label="管理员密码" autoComplete="current-password" required minLength={6} maxLength={256} value={adminPassword} onChange={event => setAdminPassword(event.target.value)} />
        <label className="consent-label detail-access-option"><input type="checkbox" checked={required} onChange={event => { setRequired(event.target.checked); if (!event.target.checked) { setPassword(''); setConfirmation('') } }} /><span>详细模式查看敏感信息需要密码</span></label>
        <fieldset className="sensitive-options" disabled={!required}><legend>未验证查看密码时隐藏的信息</legend>
          {([['school', '院校'], ['program', '专业'], ['difficulty', '难度'], ['priority', '优先度'], ['money', '费用金额'], ['notes', '备注'], ['preparation', '前期材料与考试成绩']] as const).map(([key, label]) => <label className="check-label" key={key}><input type="checkbox" checked={hiddenFields.includes(key)} onChange={event => setHiddenFields(SENSITIVE_FIELDS.filter(field => field === key ? event.target.checked : hiddenFields.includes(field)))} />{label}</label>)}
        </fieldset>
        <p className="field-hint">升级后隐藏项会一次性全部勾选，沿用原保护开关及查看密码；此后可自行调整。费用金额包含币种、汇率和汇总；备注与前期材料／考试在未验证的响应中移除，原文保留。请逐项检查备注并在进度或材料编辑中清理不必要的敏感内容；自定义名称仍需自行检查。录取模式仅公开Offer安全信息。</p>
        {!required && <p className="cloud-warning">{account ? '关闭后，任何持有分享链接的人均可读取该账号的详细数据（含备注、金额和备份）；编辑仍需管理员密码。' : '关闭后，任何人均可读取详细数据（含备注、金额和备份）；编辑仍需管理员密码。'}</p>}
        {required && <section className="viewer-password-section" aria-labelledby="viewer-password-title">
          <h3 id="viewer-password-title">查看密码</h3>
          <p>{passwordSet ? '已设置查看密码。留空表示只保存访问开关；填写则同时更新密码。' : '尚未设置查看密码；开启保护前必须填写。'}</p>
          <PasswordInput label="新查看密码" autoComplete="new-password" minLength={6} maxLength={256} value={password} onChange={event => setPassword(event.target.value)} />
          <PasswordInput label="确认查看密码" autoComplete="new-password" minLength={6} maxLength={256} value={confirmation} onChange={event => setConfirmation(event.target.value)} />
        </section>}
      </fieldset>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={onClose}>取消</button><button type="button" className="button primary" disabled={disabled} onClick={() => void save()}>{busy ? '正在保存…' : '保存设置'}</button></div>
    </div>
  </Modal>
}
