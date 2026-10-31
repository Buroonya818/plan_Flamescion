// Development-only: normalize archived public ranking facts for an offline audit.
// Usage: node scripts/prepare-university-facts.mjs <snapshot-directory>
import { createHash } from 'node:crypto'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const directory = process.argv[2]
if (!directory) throw new Error('Supply the directory containing the six source snapshots and manifest.json.')
const countries = {
  ARE: ['United Arab Emirates'], AUT: ['Austria'], AUS: ['Australia'], CAN: ['Canada'], CHE: ['Switzerland'],
  CHN: ['China'], DEU: ['Germany'], DNK: ['Denmark'], ESP: ['Spain'], FIN: ['Finland'], FRA: ['France'],
  GBR: ['United Kingdom'], HKG: ['Hong Kong', 'Hong Kong SAR China', 'China-Hong Kong'], ITA: ['Italy'],
  JPN: ['Japan'], KOR: ['South Korea'], MAC: ['Macao', 'Macau', 'Macao SAR China', 'China-Macau'],
  MYS: ['Malaysia'], NLD: ['Netherlands'], NZL: ['New Zealand'], RUS: ['Russia', 'Russian Federation'],
  SGP: ['Singapore'], SWE: ['Sweden'], THA: ['Thailand'], USA: ['United States'],
}
const destination = new Map(Object.entries(countries).flatMap(([code, names]) => names.map(name => [name, code])))
const manifest = JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'))
const sources = {}
const expected = { qs: 1504, the: 3146, arwu: 1000, csrankings: 675, 'usnews-global': 2250, 'usnews-national': 100 }
for (const id of Object.keys(expected)) {
  const original = await readFile(join(directory, `${id}.json`))
  let rows = JSON.parse(original)
  if (id === 'arwu') rows = rows.data[0].univList.map(r => ({ id: r.univUp, name: r.univNameEn, country: r.region, rank: r.ranking }))
  if (rows.length !== expected[id]) throw new Error(`Incomplete ${id}: ${rows.length} rows`)
  const facts = rows.filter(r => destination.has(r.country)).map(r => [
    String(r.id ?? r.slug ?? r.name), r.name.replaceAll('&amp;', '&'), destination.get(r.country), String(r.rank),
  ])
  if (new Set(facts.map(r => r[0])).size !== facts.length) throw new Error(`Duplicate source identities in ${id}`)
  sources[id] = { ...manifest.sources[id], sha256: createHash('sha256').update(original).digest('hex'), supportedRows: facts.length, facts }
}
await mkdir('scripts/data', { recursive: true })
await writeFile('scripts/data/university-ranking-facts.json', JSON.stringify({ collectedAt: manifest.collectedAt, columns: ['sourceId', 'name', 'destination', 'rank'], sources }, null, 2) + '\n')
console.log(Object.fromEntries(Object.entries(sources).map(([id, s]) => [id, { total: expected[id], supported: s.facts.length }])))
