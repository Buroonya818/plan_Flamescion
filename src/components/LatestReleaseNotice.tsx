import { useEffect, useState } from 'react'
import { APP_VERSION, CURRENT_RELEASE } from '../data/currentRelease'
import { Modal } from './Modal'

export const RELEASE_SEEN_KEY = 'flamescion.release.seen.v1'
function acknowledged() { try { return localStorage.getItem(RELEASE_SEEN_KEY) === APP_VERSION } catch { return false } }

/** One current release, one local acknowledgement. Historical notes and independent announcements are not removed. */
export function LatestReleaseNotice() {
  const [seen, setSeen] = useState(acknowledged), [open, setOpen] = useState(false)
  const release = CURRENT_RELEASE.version === APP_VERSION ? CURRENT_RELEASE : null
  useEffect(() => {
    if (seen || !release) return
    const check = () => {
      if (document.hidden || document.querySelector('dialog[open]') || document.activeElement?.closest('input, textarea, select, [contenteditable="true"], form')) return
      setOpen(true)
    }
    const startup = window.setTimeout(check, 750), timer = window.setInterval(check, 1000)
    return () => { clearTimeout(startup); clearInterval(timer) }
  }, [seen, release])
  useEffect(() => {
    const sync = (event: StorageEvent) => { if ((event.key === RELEASE_SEEN_KEY || event.key === null) && acknowledged()) { setSeen(true); setOpen(false) } }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function close() {
    setSeen(true); setOpen(false)
    try { localStorage.setItem(RELEASE_SEEN_KEY, APP_VERSION) } catch { /* This mounted visit still remembers dismissal. */ }
  }
  if (!open || seen || !release) return null
  return <Modal title="本次版本更新" wide onClose={close}><div className="information-body" data-testid="latest-release-notice"><article className="release-note"><header><h3 data-verbatim>v{release.version}</h3><time dateTime={release.date}>{release.date}</time></header><h4>{release.title}</h4><ul>{release.changes.map(text => <li key={text}>{text}</li>)}</ul></article><p className="field-hint">这里只显示最新版本；历史记录仍可在版本更新说明中查阅。</p></div><div className="modal-footer"><span /><button className="button primary" onClick={close}>我知道了</button></div></Modal>
}
