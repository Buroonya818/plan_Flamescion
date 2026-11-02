import { randomUUID } from 'node:crypto'
import snapshot from '../scripts/data/cpt-community-reference.json' with { type: 'json' }
import { CPT_STALE_MS, parseCptFeed } from '../src/lib/cptFeed'
import type { CptFeed } from '../src/lib/cptFeed'
import { collectLiveCpt } from './cptSource'
import type { Repository } from './repository'

export const CPT_CACHE_KEY = 'cpt-reference-cache-v1'
const CPT_LOCK_KEY = 'cpt-reference-refresh-lock-v1'
export function baselineCpt(): CptFeed {
  return parseCptFeed({ collectedAt: snapshot.collectedAt, attemptedAt: snapshot.collectedAt, stale: true, refreshFailed: false, sourceUpdated: snapshot.sourceUpdated, records: snapshot.records })
}
async function readCache(repo: Repository) {
  const entry = await repo.read(CPT_CACHE_KEY)
  if (!entry) return { entry, feed: baselineCpt() }
  const raw = entry.data as { version?: unknown; feed?: unknown } | null
  if (!raw || raw.version !== 1) throw new Error('Invalid CPT cache; preserve storage')
  return { entry, feed: parseCptFeed(raw.feed) }
}
/** Read-only public projection; opening a knowledge base never causes an upstream request or a write. */
export async function readCptFeed(repo: Repository, now: number): Promise<CptFeed> {
  const { feed } = await readCache(repo)
  return { ...feed, stale: feed.refreshFailed || now - Date.parse(feed.collectedAt) > CPT_STALE_MS }
}
export async function refreshCptCache(repo: Repository, now: number, collect: (now: number) => Promise<CptFeed> = collectLiveCpt) {
  const lock = await repo.read(CPT_LOCK_KEY), raw = lock?.data as { expires?: unknown } | null
  if (raw && typeof raw.expires === 'number' && raw.expires > now) return { refreshed: false, reason: 'busy' }
  const nonce = randomUUID()
  if (!(await repo.write(CPT_LOCK_KEY, { expires: now + 120000, nonce }, lock?.etag ?? null)).modified) return { refreshed: false, reason: 'busy' }
  try {
    const { entry, feed: previous } = await readCache(repo)
    if (entry && now - Date.parse(previous.attemptedAt) < 23 * 60 * 60 * 1000) return { refreshed: false, reason: 'recent' }
    let feed: CptFeed
    try { feed = parseCptFeed(await collect(now)) }
    catch { feed = { ...previous, attemptedAt: new Date(now).toISOString(), stale: true, refreshFailed: true } }
    const saved = await repo.write(CPT_CACHE_KEY, { version: 1, feed }, entry?.etag ?? null)
    return { refreshed: saved.modified && !feed.refreshFailed, reason: !saved.modified ? 'conflict' : feed.refreshFailed ? 'source-unavailable' : 'updated' }
  } finally {
    const current = await repo.read(CPT_LOCK_KEY)
    if ((current?.data as { nonce?: unknown } | null)?.nonce === nonce) await repo.delete(CPT_LOCK_KEY)
  }
}
