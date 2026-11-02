import { useCallback, useEffect, useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { hasNewsUpdates, NEWS_SEEN_KEY, parseNewsUpdates, readNewsSeen } from '../lib/news'
import type { NewsUpdate } from '../lib/news'
function savedNews() { try { return readNewsSeen(localStorage) } catch { return {} } }

/** Small metadata check only; never fetch full news text as a startup dependency. */
export function useNewsUpdates(enabled: boolean) {
  const [updates, setUpdates] = useState<NewsUpdate[]>([]), [seen, setSeen] = useState<Record<string, number>>(savedNews)
  useEffect(() => {
    if (!enabled) return
    let stopped = false, pending = false
    const check = async () => {
      if (stopped || pending || document.visibilityState !== 'visible') return
      pending = true
      try { const result = await cloudRequest<{ updates: unknown }>('news-status'); if (!stopped) setUpdates(parseNewsUpdates(result.updates)) } catch { /* Optional news badge must not block work. The reader exposes failures. */ }
      finally { pending = false }
    }
    const startup = window.setTimeout(() => void check(), 1500), timer = window.setInterval(() => void check(), 60000)
    const sync = () => { setSeen(savedNews()); void check() }
    const storage = (event: StorageEvent) => { if (event.key === NEWS_SEEN_KEY || event.key === null) setSeen(savedNews()) }
    window.addEventListener('focus', sync); window.addEventListener('storage', storage)
    return () => { stopped = true; clearTimeout(startup); clearInterval(timer); window.removeEventListener('focus', sync); window.removeEventListener('storage', storage) }
  }, [enabled])
  const markSeen = useCallback((articles: NewsUpdate[]) => {
    // Only acknowledge versions actually loaded in the reader; keep newer versions unread.
    const value = Object.fromEntries(articles.map(a => [a.id, a.version]))
    setSeen(value)
    try { localStorage.setItem(NEWS_SEEN_KEY, JSON.stringify(value)) } catch { /* Badge can still clear in this tab. */ }
  }, [])
  return { unread: enabled && hasNewsUpdates(updates, seen), markSeen }
}
