import { useEffect, useState } from 'react'
import { cloudRequest } from '../lib/cloud'
import { CPT_STALE_MS, parseCptFeed } from '../lib/cptFeed'
import type { CptFeed } from '../lib/cptFeed'

let cached: { loadedAt: number; feed: CptFeed } | null = null
let pending: Promise<CptFeed> | null = null
function loadReference() {
  if (!pending) pending = cloudRequest<{ feed: unknown }>('cpt-reference').then(result => {
    const feed = parseCptFeed(result.feed)
    cached = { loadedAt: Date.now(), feed }
    return feed
  }).finally(() => { pending = null })
  return pending
}
/** Mounted only by the knowledge base, never by startup, archives or progress editors. */
export function useCptReference(enabled: boolean) {
  const [feed, setFeed] = useState<CptFeed | null>(enabled ? cached?.feed ?? null : null)
  const [loading, setLoading] = useState(enabled && !cached), [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!enabled) return
    if (cached && Date.now() - cached.loadedAt < 5 * 60000) { setFeed(cached.feed); return }
    let active = true
    setLoading(true)
    void loadReference().then(next => {
      if (active) { setFeed(next); setFailed(false) }
    }).catch(() => { if (active) setFailed(true) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [enabled])
  return { feed, loading, failed, stale: !!feed && (feed.stale || feed.refreshFailed || Date.now() - Date.parse(feed.collectedAt) > CPT_STALE_MS) }
}
