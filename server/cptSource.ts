import mapping from '../scripts/data/university-cpt-mapping.json' with { type: 'json' }
import { effectiveCpt } from '../src/lib/cpt'
import type { CptPost, CptStatus } from '../src/lib/cpt'
import { cptTimestamp, parseCptFeed } from '../src/lib/cptFeed'
import type { CptFeed } from '../src/lib/cptFeed'

export const CPT_SOURCE = 'https://cptmap.com/'
const CPT_API = 'https://mzbnareewrxmvmdcwkbl.supabase.co'
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const status = (v: unknown): v is CptStatus => ['normal', 'review', 'suspend'].includes(String(v))
const id = (v: unknown) => typeof v === 'string' && v.length > 0 && v.length <= 100 || typeof v === 'number' && Number.isSafeInteger(v)

/** Parse only literal syntax. Never evaluate source JS, imports, analytics or policy links. */
export function parseCptSource(html: string) {
  const literal = html.match(/\bconst DATA\s*=\s*(\[[\s\S]*?\n\]);/)?.[1]
  if (!literal) throw new Error('CPT source format changed')
  const token = /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\/|\s+|[A-Za-z_$][\w$]*|-?\d+(?:\.\d+)?|[{}\[\],:]/gy
  const tokens: string[] = []
  let at = 0
  while (at < literal.length) {
    token.lastIndex = at
    const match = token.exec(literal)
    if (!match) throw new Error('CPT nonliteral source rejected')
    const text = match[0]; at = token.lastIndex
    if (/^\s|^\//.test(text)) continue
    tokens.push(/^[A-Za-z_$]/.test(text) ? JSON.stringify(text) : text)
  }
  const raw: unknown = JSON.parse(tokens.filter((t, i) => t !== ',' || !['}', ']'].includes(tokens[i + 1])).join(''))
  if (!Array.isArray(raw) || !raw.length || raw.length > 1000 || raw.some(r => !object(r) || typeof r.en !== 'string' || !r.en.trim() || r.en.length > 300 || !status(r.status)) || new Set(raw.map(r => r.en)).size !== raw.length) throw new Error('CPT initial identities invalid')
  if (!html.includes('const SEVERITY={suspend:3,review:2,normal:1}') || !/return Math\.pow\(\.5,age\/7\)/.test(html) || !html.includes('SEVERITY[b]-SEVERITY[a]') || !html.includes('if(p.parent_id)')) throw new Error('CPT algorithm changed; review required')
  const url = html.match(/\bconst SUPABASE_URL\s*=\s*['"]([^'"]+)/)?.[1], key = html.match(/\bconst SUPABASE_KEY\s*=\s*['"]([^'"]+)/)?.[1]
  if (url !== CPT_API || !key || key.length > 10000) throw new Error('CPT endpoint changed')
  return { rows: raw as { en: string; status: CptStatus; ver?: string; act?: string; note?: string; chk?: string }[], key, sourceUpdated: html.match(/id="ticker-left">([^<]+)/)?.[1] ?? '' }
}

async function limitedText(response: Response, limit = 2 * 1024 * 1024) {
  if (!response.ok || !response.body || Number(response.headers.get('content-length')) > limit) throw new Error('CPT source unavailable')
  const reader = response.body.getReader(), chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) { await reader.cancel(); throw new Error('CPT response too large') }
      chunks.push(value)
    }
  } finally { reader.releaseLock() }
  return new TextDecoder().decode(Buffer.concat(chunks))
}

/** Only fixed cptmap and its currently reviewed API host. The public anon config remains in memory. */
export async function collectLiveCpt(now: number, fetcher: typeof fetch = fetch): Promise<CptFeed> {
  const html = await limitedText(await fetcher(CPT_SOURCE, { redirect: 'error', signal: AbortSignal.timeout(8000) }))
  const source = parseCptSource(html), headers = { apikey: source.key, Authorization: `Bearer ${source.key}` }
  async function get(table: 'cpt_posts' | 'cpt_summaries', query: string) {
    const text = await limitedText(await fetcher(`${CPT_API}/rest/v1/${table}?${query}`, { headers, redirect: 'error', signal: AbortSignal.timeout(8000) }))
    const rows: unknown = JSON.parse(text)
    if (!Array.isArray(rows) || rows.length > 1000) throw new Error('CPT response invalid')
    return rows
  }
  const [rawPosts, summaries] = await Promise.all([
    get('cpt_posts', 'select=id,parent_id,school,color,created_at&order=created_at.desc&limit=1000'),
    get('cpt_summaries', 'select=school,summary,updated_at&limit=1000').catch(() => [] as unknown[]),
  ])
  if (rawPosts.some(p => !object(p) || !id(p.id) || p.parent_id !== null && !id(p.parent_id) || typeof p.school !== 'string' || p.school.length > 300 || p.color !== null && typeof p.color !== 'string' || !cptTimestamp(p.created_at)) || new Set(rawPosts.map(p => (p as { id: unknown }).id)).size !== rawPosts.length) throw new Error('CPT posts invalid')
  const posts = rawPosts as (CptPost & { school: string })[]
  const records = Object.entries(mapping.matches).map(([id, nameEn]) => {
    const row = source.rows.find(r => r.en === nameEn)
    if (!row) throw new Error('CPT reviewed identity missing')
    const result = effectiveCpt(row.status, posts.filter(p => p.school === nameEn), now)
    const summary = summaries.find(s => object(s) && s.school === nameEn)
    const validSummary = object(summary) && typeof summary.summary === 'string' && summary.summary.length <= 20000 && cptTimestamp(summary.updated_at)
    return { id, nameEn, initialStatus: row.status, status: result.status, basis: result.basis, votes: result.votes, latestReport: result.latestReport, evidence: row.ver ?? '', scope: row.act ?? '', ...(row.note ? { note: row.note } : {}), ...(row.chk ? { sourceChecked: row.chk } : {}), ...(validSummary ? { summary: summary.summary as string, summaryUpdatedAt: summary.updated_at as string } : {}) }
  })
  const date = new Date(now).toISOString()
  return parseCptFeed({ collectedAt: date, attemptedAt: date, stale: false, refreshFailed: false, sourceUpdated: source.sourceUpdated, records })
}
