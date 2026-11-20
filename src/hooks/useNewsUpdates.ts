import { useCallback, useEffect, useRef, useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { hasNewsUpdates, NEWS_SEEN_KEY, parseNewsUpdates, readNewsSeen, rememberNewsVersions } from '../lib/news'
import type { NewsUpdate } from '../lib/news'
import type { Locale } from '../lib/languages'
function savedNews() { try { return readNewsSeen(localStorage) } catch { return {} } }

/** Small metadata check only; never fetch full news text as a startup dependency. */
export function useNewsUpdates(enabled: boolean, locale: Locale) {
  const [snapshot, setSnapshot] = useState<{ locale: Locale; updates: NewsUpdate[] }>()
  const [seen, setSeen] = useState<Record<string, number>>(savedNews)
  const seenRef = useRef(seen)
  useEffect(() => {
    if (!enabled) return
    let stopped = false, pending = false
    const check = async () => {
      if (stopped || pending || document.visibilityState !== 'visible') return
      pending = true
      try { const result = await cloudRequest<{ updates: unknown }>('news-status', 'GET', undefined, { language: locale }); if (!stopped) setSnapshot({ locale, updates: parseNewsUpdates(result.updates) }) } catch { /* Optional news badge must not block work. The reader exposes failures. */ }
      finally { pending = false }
    }
    const startup = window.setTimeout(() => void check(), 1500), timer = window.setInterval(() => void check(), 60000)
    const syncSeen = () => { seenRef.current = savedNews(); setSeen(seenRef.current) }
    const sync = () => { syncSeen(); void check() }
    const storage = (event: StorageEvent) => { if (event.key === NEWS_SEEN_KEY || event.key === null) syncSeen() }
    window.addEventListener('focus', sync); window.addEventListener('storage', storage)
    return () => { stopped = true; clearTimeout(startup); clearInterval(timer); window.removeEventListener('focus', sync); window.removeEventListener('storage', storage) }
  }, [enabled, locale])
  const markSeen = useCallback((articles: NewsUpdate[]) => {
    // Only acknowledge versions actually loaded in the reader; keep newer versions unread.
    const value = rememberNewsVersions(seenRef.current, articles)
    seenRef.current = value; setSeen(value)
    try { localStorage.setItem(NEWS_SEEN_KEY, JSON.stringify(value)) } catch { /* Badge can still clear in this tab. */ }
  }, [])
  return { unread: enabled && snapshot?.locale === locale && hasNewsUpdates(snapshot.updates, seen), markSeen }
}
