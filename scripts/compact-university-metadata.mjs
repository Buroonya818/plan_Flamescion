// Keep only the reviewed CC0 facts needed for offline regeneration. Preserve
// raw research responses in the approved development temporary directory.
import { copyFile, mkdtemp, readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

const base = process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : tmpdir()
await mkdir(base, { recursive: true })
const backup = await mkdtemp(join(base, 'flamescion-university-metadata-'))
for (const file of ['university-wikidata-entities.json', 'university-wikidata-candidates.json', 'university-editorial-draft.json', 'university-reconciliation.json']) await copyFile(`scripts/data/${file}`, join(backup, file))
const review = JSON.parse(await readFile('scripts/data/university-metadata-review.json', 'utf8'))
if (review.status !== 'accepted') throw new Error('Complete the identity review before compacting metadata.')
const path = 'scripts/data/university-wikidata-entities.json', original = await readFile(path, 'utf8'), entities = JSON.parse(original)
const used = [...new Set(Object.values(review.choices))], compact = {}
for (const id of used) {
  const e = entities[id]
  if (!e) throw new Error(`Missing reviewed entity ${id}`)
  compact[id] = { id, labels: e.labels, description: e.description, claims: Object.fromEntries(Object.entries(e.claims).map(([key, values]) => [key, values.map(s => ({
    rank: s.rank,
    mainsnak: { datavalue: s.mainsnak.datavalue },
    ...(s.qualifiers?.P582 ? { qualifiers: { P582: s.qualifiers.P582.map(q => ({ datavalue: q.datavalue })) } } : {}),
  }))])) }
}
const output = JSON.stringify(compact, null, 2) + '\n'
await writeFile(path, output)
console.log('Reviewed Wikidata facts:', used.length, 'entities;', Buffer.byteLength(original), '→', Buffer.byteLength(output), 'bytes; raw research preserved:', backup)
