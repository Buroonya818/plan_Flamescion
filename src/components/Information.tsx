import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { APP_VERSION } from '../data/currentRelease'
import { LanguageSelector, Localized } from '../lib/i18n'
import { LatestReleaseNotice } from './LatestReleaseNotice'
import { deferred } from './Deferred'

const UserManual = deferred<{ onClose: () => void }>(() => import('./InformationDialogs').then(m => ({ default: m.UserManual })), '说明书')
export const AdminGuide = deferred<{ onClose: () => void }>(() => import('./InformationDialogs').then(m => ({ default: m.AdminGuide })), '管理员使用说明')
const ReleaseNotes = deferred<{ onClose: () => void }>(() => import('./InformationDialogs').then(m => ({ default: m.ReleaseNotes })), '版本更新说明')
const ManualContext = createContext<{ open: () => void; inline: number; register: () => () => void } | null>(null)

export function UserManualProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false), [inline, setInline] = useState(0)
  const register = useCallback(() => { setInline(n => n + 1); return () => setInline(n => n - 1) }, [])
  const show = useCallback(() => setOpen(true), [])
  const value = useMemo(() => ({ open: show, inline, register }), [show, inline, register])
  return <ManualContext.Provider value={value}>{children}{open && <UserManual onClose={() => setOpen(false)} />}</ManualContext.Provider>
}

export function UserManualButton({ inline = false }: { inline?: boolean }) {
  const manual = useContext(ManualContext)
  const register = manual?.register
  useEffect(() => inline ? register?.() : undefined, [inline, register])
  if (!manual || !inline && manual.inline > 0) return null
  return <Localized><button type="button" className={`button small user-manual-button ${inline ? 'manual-inline' : ''}`} onClick={manual.open}>说明书</button></Localized>
}

export function ProductInfoBar() {
  const [notes, setNotes] = useState(false)
  return <Localized><div className="product-info-bar">
    <button className="text-button version-button" aria-label="版本更新说明" onClick={() => setNotes(true)}><span data-verbatim>v{APP_VERSION}</span><span>版本更新说明</span></button>
    <UserManualButton />
    <LanguageSelector />
    {notes && <ReleaseNotes onClose={() => setNotes(false)} />}
    <LatestReleaseNotice />
  </div></Localized>
}
