// Offline extraction for reference-only partners outside the selectable catalog.
// Never consults CPT data and never promotes a parent's rank to a branch campus.
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
const directory = process.argv[2]
if (!directory) throw new Error('Supply the existing complete ranking snapshot directory')
const manifest = JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'))
const keys = { qs: 'qs', the: 'the', arwu: 'arwu', usnews: 'usnews-global', cs: 'csrankings' }
const expected = { qs: 1504, the: 3146, arwu: 1000, 'usnews-global': 2250, csrankings: 675 }
const snapshots = {}, sources = {}
for (const source of Object.values(keys)) {
  const bytes = await readFile(join(directory, `${source}.json`))
  let rows = JSON.parse(bytes)
  if (source === 'arwu') rows = rows.data[0].univList.map(r => ({ id: r.univUp, name: r.univNameEn, rank: r.ranking, country: r.region }))
  if (rows.length !== expected[source]) throw new Error(`Incomplete archived ${source}`)
  snapshots[source] = rows
  sources[source] = { ...manifest.sources[source], rows: rows.length, sha256: createHash('sha256').update(bytes).digest('hex') }
}
const definitions = {
  xiamen: { country: 'China', names: { 'zh-CN': '厦门大学', 'zh-TW': '廈門大學', en: 'Xiamen University', ja: '厦門大学', de: 'Xiamen University' }, sourceNames: { qs: 'Xiamen University', the: 'Xiamen University', arwu: 'Xiamen University', usnews: 'Xiamen University (XMU)', cs: 'Xiamen University' } },
  technion: { country: 'Israel', names: { 'zh-CN': '以色列理工学院', 'zh-TW': '以色列理工學院', en: 'Technion – Israel Institute of Technology', ja: 'テクニオン・イスラエル工科大学', de: 'Technion – Israel Institute of Technology' }, sourceNames: { qs: 'Technion - Israel Institute of Technology', the: 'Technion Israel Institute of Technology', arwu: 'Technion-Israel Institute of Technology', usnews: 'Technion – Israel Institute of Technology', cs: 'Technion' } },
  kean: { country: 'United States', names: { 'zh-CN': '肯恩大学', 'zh-TW': '肯恩大學', en: 'Kean University', ja: 'キーン大学', de: 'Kean University' }, sourceNames: Object.fromEntries(Object.keys(keys).map(key => [key, 'Kean University'])) },
}
const references = {}
for (const [id, definition] of Object.entries(definitions)) {
  const rankings = {}, facts = {}
  for (const [key, source] of Object.entries(keys)) {
    const found = snapshots[source].filter(r => r.name === definition.sourceNames[key] && r.country === definition.country)
    if (found.length > 1 || id !== 'kean' && found.length !== 1) throw new Error(`Missing or ambiguous reviewed source row ${id}:${source}`)
    const row = found[0]
    rankings[key] = row && /^=?\s*\d/.test(row.rank) ? (row.rank.includes('=') ? '=' : '') + row.rank.replaceAll('=', '').trim().replace(/-/g, '–') : null
    facts[key] = row ? { sourceId: String(row.id ?? row.slug ?? row.name), name: row.name, rank: row.rank, country: row.country } : { absentFromCompleteSnapshot: true, searchedName: definition.sourceNames[key] }
  }
  references[id] = { names: definition.names, nameEn: definition.names.en, country: { China: 'CHN', Israel: 'ISR', 'United States': 'USA' }[definition.country], rankings, nationalRank: null, facts }
}
await writeFile('scripts/data/university-reference-facts.json', JSON.stringify({ collectedAt: manifest.collectedAt, sources, references }, null, 2) + '\n')
console.log(Object.fromEntries(Object.entries(references).map(([id, record]) => [id, record.rankings])))
