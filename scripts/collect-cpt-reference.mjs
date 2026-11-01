// Development-only GET snapshot. No third-party scripts/analytics executed.
// The publicly embedded anon key stays in memory, never output or saved.
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { effectiveCpt } from '../src/lib/cpt.ts'

const source = 'https://cptmap.com/'
const hash = text => createHash('sha256').update(text).digest('hex')
const response = await fetch(source, { signal: AbortSignal.timeout(60000) })
if (!response.ok) throw new Error(`CPT source HTTP ${response.status}`)
const html = await response.text()
const literal = html.match(/\bconst DATA\s*=\s*(\[[\s\S]*?\n\]);/)?.[1]
if (!literal) throw new Error('Missing CPT literal array')
const token = /"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\/|\s+|[A-Za-z_$][\w$]*|-?\d+(?:\.\d+)?|[{}\[\],:]/gy
const tokens = []
let at = 0
while (at < literal.length) {
  token.lastIndex = at
  const match = token.exec(literal)
  if (!match) throw new Error(`Unexpected nonliteral CPT syntax at ${at}`)
  const text = match[0]; at = token.lastIndex
  if (/^\s|^\//.test(text)) continue
  tokens.push(/^[A-Za-z_$]/.test(text) ? JSON.stringify(text) : text)
}
const rows = JSON.parse(tokens.filter((t, i) => t !== ',' || !['}', ']'].includes(tokens[i + 1])).join(''))
if (!rows?.length || new Set(rows.map(r => r.en)).size !== rows.length) throw new Error('Missing or duplicated CPT identities')
for (const row of rows) if (!['normal', 'review', 'suspend'].includes(row.status) || !row.en) throw new Error('Invalid CPT initial record')
// Fail closed if upstream changes its voting rules; inspect before updating.
if (!html.includes('const SEVERITY={suspend:3,review:2,normal:1}') || !/return Math\.pow\(\.5,age\/7\)/.test(html) || !html.includes('SEVERITY[b]-SEVERITY[a]') || !html.includes('if(p.parent_id)')) throw new Error('CPT upstream algorithm changed; review required')
const url = html.match(/\bconst SUPABASE_URL\s*=\s*['"]([^'"]+)/)?.[1]
const key = html.match(/\bconst SUPABASE_KEY\s*=\s*['"]([^'"]+)/)?.[1]
if (url !== 'https://mzbnareewrxmvmdcwkbl.supabase.co' || !key) throw new Error('Missing or changed public CPT endpoint')
const headers = { apikey: key, Authorization: `Bearer ${key}`, Prefer: 'count=exact' }
async function get(table, params) {
  const res = await fetch(`${url}/rest/v1/${table}?${params}`, { headers, signal: AbortSignal.timeout(60000) })
  if (!res.ok) throw new Error(`CPT ${table} HTTP ${res.status}`)
  const text = await res.text(), data = JSON.parse(text)
  if (!Array.isArray(data)) throw new Error(`Invalid CPT ${table} rows`)
  return { data, sha256: hash(text), contentRange: res.headers.get('content-range') }
}
// Same latest-1000 window as the actual source page, not a different all-history rule.
const [posts, summaries] = await Promise.all([
  get('cpt_posts', 'select=id,parent_id,school,color,created_at&order=created_at.desc&limit=1000'),
  get('cpt_summaries', 'select=school,summary,updated_at&limit=1000'),
])
if (new Set(posts.data.map(p => p.id)).size !== posts.data.length) throw new Error('Duplicated CPT report IDs')
const mapping = JSON.parse(await readFile('scripts/data/university-cpt-mapping.json', 'utf8'))
const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const usa = catalog.filter(u => u.country === 'USA')
if (new Set(Object.values(mapping.matches)).size !== Object.keys(mapping.matches).length || Object.keys(mapping.matches).some(id => !usa.some(u => u.id === id))) throw new Error('Invalid reviewed CPT identity mapping')
const collectedAt = new Date().toISOString(), now = Date.parse(collectedAt)
const records = Object.entries(mapping.matches).map(([id, nameEn]) => {
  const row = rows.find(r => r.en === nameEn)
  if (!row) throw new Error(`Reviewed CPT identity missing: ${nameEn}`)
  const reports = posts.data.filter(p => p.school === nameEn)
  const calculated = effectiveCpt(row.status, reports, now)
  const summary = summaries.data.find(r => r.school === nameEn)
  if (summary && (typeof summary.summary !== 'string' || !Number.isFinite(Date.parse(summary.updated_at)))) throw new Error('Invalid CPT AI summary')
  return { id, nameEn, initialStatus: row.status, ...calculated,
    reports: reports.filter(p => !p.parent_id && ['normal', 'review', 'suspend'].includes(p.color)).map(({ id, color, created_at }) => ({ id, parent_id: null, color, created_at })),
    evidence: row.ver ?? '', scope: row.act ?? '', ...(row.note ? { note: row.note } : {}), ...(row.chk ? { sourceChecked: row.chk } : {}),
    ...(summary ? { summary: summary.summary, summaryUpdatedAt: summary.updated_at } : {}),
  }
})
const snapshot = { source, sourceType: 'cptmap-community', collectedAt, sourceUpdated: html.match(/id="ticker-left">([^<]+)/)?.[1] ?? '',
  sha256: hash(html), postsSha256: posts.sha256, summariesSha256: summaries.sha256,
  algorithm: 'cptmap effStatus: top-level status reports only; weight=0.5^(max(0,ageDays)/7); ties favor severity suspend>review>normal; initial DATA only if no valid reports; likes and AI summaries never vote.',
  window: { limit: 1000, loaded: posts.data.length, contentRange: posts.contentRange, summariesLoaded: summaries.data.length },
  identityMappingSha256: hash(JSON.stringify(mapping)), records, uncovered: usa.filter(u => !mapping.matches[u.id]).map(u => u.id),
}
await writeFile('scripts/data/cpt-community-reference.json', JSON.stringify(snapshot, null, 2) + '\n')
console.log('CPT public snapshot:', JSON.stringify({ collectedAt, sourceRecords: rows.length, posts: posts.data.length, matched: records.length, uncovered: snapshot.uncovered.length, statuses: Object.fromEntries(['normal', 'review', 'suspend'].map(s => [s, records.filter(r => r.status === s).length])), princeton: records.find(r => r.nameEn === 'Princeton University')?.status }))
