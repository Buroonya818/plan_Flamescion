import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { Localized } from '../lib/i18n'

/** Top-layer feedback remains visible inside a scrolled page or dialog.
 * Non-modal success messages do not interrupt repeated editing; errors persist.
 */
export function PopupNotice({ text, error = true, onClose, children, className = '' }: { text: string; error?: boolean; onClose?: () => void; children?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [dismissed, setDismissed] = useState(false)
  useEffect(() => {
    setDismissed(false)
    const element = ref.current
    element?.showPopover()
    const timer = !error ? window.setTimeout(() => { element?.hidePopover(); setDismissed(true); onClose?.() }, 6500) : undefined
    return () => { window.clearTimeout(timer); element?.hidePopover() }
  }, [text, error])
  function close() { ref.current?.hidePopover(); setDismissed(true); onClose?.() }
  return <Localized><div ref={ref} popover="manual" role={error ? 'alert' : 'status'} className={`popup-notice ${className} ${error ? 'popup-error' : ''}`} aria-hidden={dismissed || undefined}>
    <Icon name={error ? 'close' : 'check'} size={18} /><div className="popup-content"><p>{text}</p>{children}</div><button type="button" className="icon-button" aria-label="关闭提示" onClick={close}><Icon name="close" size={15} /></button>
  </div></Localized>
}
