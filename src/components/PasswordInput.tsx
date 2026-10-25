import { useId, useState } from 'react'
import type { InputHTMLAttributes } from 'react'
import { tr, useLocale } from '../lib/i18n'
import { Icon } from './Icon'

export function PasswordInput({ label, id, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'aria-label'> & { label: string }) {
  useLocale()
  const generated = useId()
  const inputId = id ?? generated
  const [visible, setVisible] = useState(false)
  return <div className="password-field">
    <label htmlFor={inputId}>{tr(label)}</label>
    <div className="password-control">
      <input spellCheck={false} autoCapitalize="none" autoCorrect="off" {...props} id={inputId} type={visible ? 'text' : 'password'} />
      <button type="button" className="password-toggle" disabled={props.disabled} aria-label={tr(visible ? '隐藏密码' : '显示密码')} aria-pressed={visible} aria-controls={inputId} title={tr(visible ? '隐藏密码' : '显示密码')} onClick={() => setVisible(value => !value)}><Icon name={visible ? 'eyeOff' : 'eye'} size={20} /></button>
    </div>
  </div>
}
