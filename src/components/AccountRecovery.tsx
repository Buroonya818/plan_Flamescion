import { useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { Localized, tf, tr } from '../lib/i18n'
import { freshQuestions, QUESTION_EXAMPLES, LEGACY_COLLISION, type QuestionInput } from '../lib/securityQuestions'
import { Modal } from './Modal'
import { PasswordInput } from './PasswordInput'
import { PopupNotice } from './PopupNotice'

export function QuestionFields({ rows, onChange }: { rows: QuestionInput[]; onChange: (rows: QuestionInput[]) => void }) {
  const [custom, setCustom] = useState<boolean[]>([false,false,false])
  const change = (index: number, patch: Partial<QuestionInput>) => onChange(rows.map((row,i) => i === index ? { ...row, ...patch } : row))
  return <Localized><fieldset className="security-questions"><legend>三个安保问题</legend>
    <p className="field-hint">可使用示例，也可自定义一至三题。找回时会显示题目，答对任意一题即可重设密码。题目不要写隐私或答案；答案请选别人猜不到、自己记得住的内容。</p>
    {rows.map((row,i) => <div className="security-question" key={i}>
      <label>{tf('问题 {0}', [i+1])}<select aria-label={tf('问题 {0}', [i+1])} value={custom[i] ? 'custom' : row.question} onChange={e => {
        const value = e.target.value; setCustom(custom.map((v,j) => j === i ? value === 'custom' : v)); change(i,{ question: value === 'custom' ? '' : value, answer: '' })
      }}>{QUESTION_EXAMPLES.map(q => <option key={q} value={q} disabled={rows.some((r,j) => j !== i && r.question === q)}>{q}</option>)}<option value="custom">自定义问题</option></select></label>
      {custom[i] && <label>{tf('自定义问题 {0}',[i+1])}<input required maxLength={120} value={row.question} onChange={e => change(i,{ question: e.target.value })} /></label>}
      <PasswordInput label={tf('答案 {0}',[i+1])} required maxLength={256} autoComplete="off" value={row.answer} onChange={e => change(i,{ answer:e.target.value })} />
    </div>)}
  </fieldset></Localized>
}

/** A full gate, not a dismissible modal layered over a mounted workspace. */
export function SecuritySetup({ username, onSaved, onLogout }: { username: string; onSaved: () => Promise<void>; onLogout: () => Promise<void> }) {
  const [rows,setRows] = useState(freshQuestions), [password,setPassword] = useState('')
  const [legacy,setLegacy] = useState(''), [replace,setReplace] = useState(false), [next,setNext] = useState(''), [confirm,setConfirm] = useState('')
  const [busy,setBusy] = useState(false), [error,setError] = useState('')
  async function save() {
    setBusy(true); setError('')
    try {
      if (replace && next !== confirm) throw new Error('两次输入的新密码不一致。')
      await cloudRequest('account-security-setup','POST',{ questions: rows, password, ...(replace ? { newPassword:next, legacyAdminPassword:legacy } : {}) }); await onSaved()
    } catch (e) { const message = e instanceof Error ? e.message : '账号操作失败，请重试。'; setError(message); if (message === LEGACY_COLLISION) setReplace(true) }
    finally { setBusy(false) }
  }
  return <Localized><main className="mode-page"><section className="mode-panel panel"><div className="mode-brand">FLAMESCION</div><h1>设置安保问题</h1>
    <form className="login-form" onSubmit={e => { e.preventDefault(); void save() }}><fieldset className="editor-fieldset" disabled={busy}>
      <p><strong data-verbatim>{username}</strong></p><p>请先设置三个安保问题，再继续使用账号。</p>
      <PasswordInput label="当前登录密码" required minLength={6} maxLength={256} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} />
      {replace && <><p>{LEGACY_COLLISION}</p><PasswordInput label="原存档管理员密码" autoComplete="current-password" required minLength={6} maxLength={256} value={legacy} onChange={e => setLegacy(e.target.value)} /><NewPasswordFields password={next} confirm={confirm} setPassword={setNext} setConfirm={setConfirm} /></>}
      <QuestionFields rows={rows} onChange={setRows} />
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="login-actions"><button type="button" className="button" onClick={() => void onLogout()}>退出账号</button><button className="button primary">保存安保问题</button></div>
    </fieldset></form></section></main></Localized>
}

function NewPasswordFields({ password, confirm, setPassword, setConfirm }: { password: string; confirm: string; setPassword: (v: string) => void; setConfirm: (v: string) => void }) {
  return <><PasswordInput label="新登录密码" required minLength={6} maxLength={256} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} />
    <PasswordInput label="确认新密码" required minLength={6} maxLength={256} autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} /></>
}

export function RecoverPassword({ initialName, onClose, onReset }: { initialName: string; onClose: () => void; onReset: (name: string) => void }) {
  const [name,setName] = useState(initialName), [request,setRequest] = useState<{ questions: string[]; challenge: string } | null>(null)
  const [index,setIndex] = useState(0), [answer,setAnswer] = useState(''), [password,setPassword] = useState(''), [confirm,setConfirm] = useState('')
  const [busy,setBusy] = useState(false), [error,setError] = useState('')
  async function submit() {
    setBusy(true); setError('')
    try {
      if (!request) setRequest(await cloudRequest('account-recovery-questions','POST',{ username:name }))
      else {
        if (password !== confirm) throw new Error('两次输入的新密码不一致。')
        await cloudRequest('account-recovery-reset','POST',{ username:name, challenge:request.challenge, index, answer, newPassword:password }); onReset(name.trim())
      }
    } catch (e) { setError(e instanceof Error ? e.message : '账号操作失败，请重试。') }
    finally { setBusy(false) }
  }
  return <Modal title="找回密码" closeOnBackdrop={false} onClose={() => { if (!busy) onClose() }}><Localized><form className="cloud-tool-form" onSubmit={e => { e.preventDefault(); void submit() }}><fieldset className="editor-fieldset" disabled={busy}>
    {!request ? <><p>找回密码需要事先设置安保问题。尚未设置的账号请先用原登录密码登录。</p><label>用户名<input autoFocus required minLength={3} maxLength={32} autoComplete="username" value={name} onChange={e => setName(e.target.value)} /></label></> : <>
      <strong data-verbatim>{name}</strong><p>选择一道安保问题并回答。新密码同时用于登录和管理员模式，查看密码不变。</p>
      <label>选择安保问题<select aria-label="选择安保问题" value={index} onChange={e => { setIndex(Number(e.target.value)); setAnswer('') }}>{request.questions.map((q,i) => <option key={i} value={i} data-verbatim>{(QUESTION_EXAMPLES as readonly string[]).includes(q) ? tr(q) : q}</option>)}</select></label>
      <PasswordInput label="安保答案" required maxLength={256} autoComplete="off" value={answer} onChange={e => setAnswer(e.target.value)} />
      <NewPasswordFields password={password} confirm={confirm} setPassword={setPassword} setConfirm={setConfirm} />
      <button className="text-button" type="button" onClick={() => { setRequest(null); setIndex(0); setAnswer(''); setPassword(''); setConfirm(''); setError('') }}>重新获取问题</button>
    </>}
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div className="modal-footer"><button type="button" className="button" onClick={onClose}>取消</button><button className="button primary">{busy ? '正在验证…' : request ? '重设登录密码' : '获取安保问题'}</button></div>
  </fieldset></form></Localized></Modal>
}
