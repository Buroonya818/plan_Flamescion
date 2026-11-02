import { describe, expect, it } from 'vitest'
import mapping from '../scripts/data/university-cpt-mapping.json' with { type: 'json' }
import { collectLiveCpt, CPT_SOURCE, parseCptSource } from './cptSource'
import { baselineCpt, CPT_CACHE_KEY, readCptFeed, refreshCptCache } from './cptCache'
import { parseCptFeed } from '../src/lib/cptFeed'
import { MemoryRepository } from './testing'

const now = Date.parse('2026-11-02T00:00:00.000Z'), date = new Date(now).toISOString(), key = 'isolated-public-cpt-configuration-not-secret'
const html = `const DATA = ${JSON.stringify(Object.values(mapping.matches).map(en => ({ en, status: 'normal', ver: 'source evidence', act: 'scope', note: 'source note' }))).slice(0, -1)}\n];\nconst SEVERITY={suspend:3,review:2,normal:1}; return Math.pow(.5,age/7); SEVERITY[b]-SEVERITY[a]; if(p.parent_id);\nconst SUPABASE_URL='https://mzbnareewrxmvmdcwkbl.supabase.co';const SUPABASE_KEY='${key}';\n<span id="ticker-left">source date text</span>`
describe('scheduled CPT source and shared cache', () => {
  it('only GETs fixed cptmap endpoints, uses top-level recency weighting, and keeps anon config/reports/policy links out of the feed', async () => {
    const requests: { url: string; init?: RequestInit }[] = []
    const fetcher: typeof fetch = async (input, init) => {
      const url = String(input); requests.push({ url, init })
      if (url === CPT_SOURCE) return new Response(html)
      expect(url.startsWith('https://mzbnareewrxmvmdcwkbl.supabase.co/rest/v1/')).toBe(true)
      expect((init?.headers as { apikey: string }).apikey).toBe(key)
      if (url.includes('/cpt_posts?')) return Response.json([
        { id: 1, parent_id: null, school: 'Princeton University', color: 'suspend', created_at: date },
        { id: 2, parent_id: 1, school: 'Princeton University', color: 'normal', created_at: date },
        { id: 3, parent_id: null, school: 'Princeton University', color: 'normal', created_at: '2026-10-01T00:00:00.000Z' },
      ])
      return Response.json([{ school: 'Princeton University', summary: 'independent AI text', updated_at: date }])
    }
    const result = await collectLiveCpt(now, fetcher), princeton = result.records.find(r => r.nameEn === 'Princeton University')!
    expect(result.records).toHaveLength(66)
    expect(princeton).toMatchObject({ status: 'suspend', initialStatus: 'normal', basis: 'community', votes: { normal: 1, review: 0, suspend: 1 }, summary: 'independent AI text' })
    expect(result.records.find(r => r.nameEn === 'Harvard University')).toMatchObject({ status: 'normal', basis: 'initial' })
    expect(requests).toHaveLength(3); expect(requests.every(r => !r.init?.method || r.init.method === 'GET')).toBe(true)
    expect(requests.every(r => r.init?.redirect === 'error')).toBe(true)
    expect(requests[1].url).toContain('limit=1000')
    expect(JSON.stringify(result)).not.toMatch(/isolated-public-cpt|apikey|Authorization|parent_id|policySource/)
    expect(() => parseCptFeed({ ...result, records: [...result.records, result.records[0]] })).toThrow()
  })
  it('rejects executable syntax, changed voting rules or hosts, malformed posts and missing reviewed identities; AI failures do not block valid status updates', async () => {
    for (const invalid of [html.replace('status":"normal"', 'status":evil()'), html.replace('age/7', 'age/8'), html.replace('mzbnareewrxmvmdcwkbl.supabase.co', 'foreign.invalid')]) expect(() => parseCptSource(invalid)).toThrow()
    const mock = (source = html, posts: unknown[] = []) => (async (input: RequestInfo | URL) => String(input) === CPT_SOURCE ? new Response(source) : String(input).includes('/cpt_posts?') ? Response.json(posts) : new Response('', { status: 503 })) as typeof fetch
    const valid = await collectLiveCpt(now, mock())
    expect(valid.records.every(r => r.basis === 'initial' && r.summary === undefined)).toBe(true)
    await expect(collectLiveCpt(now, mock(html.replace('Princeton University', 'Unreviewed identity')))).rejects.toThrow(/identity missing/)
    await expect(collectLiveCpt(now, mock(html, [{ id: 1, parent_id: null, school: 'Princeton University', color: 'normal', created_at: 'not-date' }]))).rejects.toThrow(/posts invalid/)
    await expect(collectLiveCpt(now, (async () => new Response('x'.repeat(2 * 1024 * 1024 + 1))) as typeof fetch)).rejects.toThrow(/too large/)
  })
  it('reads without writing/fetching, refreshes shared cache, skips recent work, and preserves the last good result with freshness on failure', async () => {
    const repo = new MemoryRepository(), original = baselineCpt()
    expect((await readCptFeed(repo, now)).records).toEqual(original.records); expect(repo.entries.size).toBe(0)
    const live = { ...original, collectedAt: date, attemptedAt: date, stale: false, refreshFailed: false }
    expect(await refreshCptCache(repo, now, async () => live)).toEqual({ refreshed: true, reason: 'updated' })
    expect(await readCptFeed(repo, now)).toEqual(live)
    const stored = structuredClone(repo.entries.get(CPT_CACHE_KEY))
    expect(await refreshCptCache(repo, now + 3600000, async () => { throw new Error('must not fetch') })).toEqual({ refreshed: false, reason: 'recent' })
    expect(await refreshCptCache(repo, now + 6 * 3600000, async () => { throw new Error('daily means no six-hour refresh') })).toEqual({ refreshed: false, reason: 'recent' })
    expect(repo.entries.get(CPT_CACHE_KEY)).toEqual(stored)
    const later = now + 24 * 3600000
    expect(await refreshCptCache(repo, later, async () => { throw new Error('upstream failed') })).toEqual({ refreshed: false, reason: 'source-unavailable' })
    expect(await readCptFeed(repo, later)).toEqual({ ...live, attemptedAt: new Date(later).toISOString(), stale: true, refreshFailed: true })
    expect(JSON.stringify([...repo.entries.values()])).not.toContain('upstream failed')
    expect((await readCptFeed(repo, now + 49 * 3600000)).stale).toBe(true)
  })
  it('deduplicates overlapping refreshes, uses CAS, and never overwrites corrupt cache or account/archive documents', async () => {
    const repo = new MemoryRepository(), live = { ...baselineCpt(), collectedAt: date, attemptedAt: date, stale: false, refreshFailed: false }
    await repo.write('planner-v1', { preserve: 'business and credentials' }, null)
    const archive = structuredClone(repo.entries.get('planner-v1'))
    let resolve!: (feed: typeof live) => void
    const pending = new Promise<typeof live>(r => { resolve = r })
    let started!: () => void
    const start = new Promise<void>(r => { started = r })
    const first = refreshCptCache(repo, now, async () => { started(); return pending })
    await start
    expect(await refreshCptCache(repo, now, async () => { throw new Error('must not fetch twice') })).toEqual({ refreshed: false, reason: 'busy' })
    resolve(live); await first
    expect(repo.entries.get('planner-v1')).toEqual(archive)
    const entry = (await repo.read(CPT_CACHE_KEY))!
    await repo.write(CPT_CACHE_KEY, { version: 1, feed: { invalid: true } }, entry.etag)
    const corrupt = structuredClone(repo.entries.get(CPT_CACHE_KEY))
    await expect(refreshCptCache(repo, now + 24 * 3600000, async () => live)).rejects.toThrow()
    expect(repo.entries.get(CPT_CACHE_KEY)).toEqual(corrupt)
    await expect(readCptFeed(repo, now)).rejects.toThrow()
  })
})
