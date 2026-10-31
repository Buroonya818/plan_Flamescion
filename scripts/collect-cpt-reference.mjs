// Development-only public snapshot; never load third-party scripts or analytics.
import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'

const source = 'https://cptmap.com/'
const response = await fetch(source, { signal: AbortSignal.timeout(60000) })
if (!response.ok) throw new Error(`CPT source HTTP ${response.status}`)
const html = await response.text()
const literal = html.match(/\bconst DATA\s*=\s*(\[[\s\S]*?\n\]);/)?.[1]
if (!literal) throw new Error('Missing CPT literal array')
// Tokenize only data literals (quoted strings, numeric values, keys, punctuation).
// This deliberately cannot execute expressions, calls or any remote JavaScript.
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
// Discard trailing comma tokens only, without modifying string contents.
const rows = JSON.parse(tokens.filter((t, i) => t !== ',' || !['}', ']'].includes(tokens[i + 1])).join(''))
if (!rows?.length || new Set(rows.map(r => r.en)).size !== rows.length) throw new Error('Missing or duplicated CPT source identities')
for (const row of rows) if (!['normal', 'review', 'suspend'].includes(row.status) || !row.en || typeof row.src !== 'string' || row.src && !/^https?:\/\//.test(row.src)) throw new Error(`Invalid CPT status/source: ${row.en} ${row.src}`)
const snapshot = {
  source, collectedAt: new Date().toISOString().slice(0, 10),
  sourceUpdated: html.match(/id="ticker-left">([^<]+)/)?.[1] ?? null,
  sha256: createHash('sha256').update(html).digest('hex'),
  records: rows.map(r => ({ nameEn: r.en, nameZh: r.zh, state: r.st, status: r.status, policySource: r.src, evidence: r.ver ?? '', scope: r.act ?? '', ...(r.chk ? { sourceChecked: r.chk } : {}), ...(r.note ? { note: r.note } : {}) })),
}
await writeFile('scripts/data/cpt-reference.json', JSON.stringify(snapshot, null, 2) + '\n')
console.log('CPT snapshot:', rows.length, Object.fromEntries(['normal', 'review', 'suspend'].map(s => [s, rows.filter(r => r.status === s).length])))
