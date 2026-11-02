import { readFile, writeFile } from 'node:fs/promises'

// Development-only public metadata. No account information, school searches or applicant records are sent.
const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const ids = [...new Set(catalog.map(row => row.wikidata).filter(Boolean))]
const entities = {}
for (let at = 0; at < ids.length; at += 50) {
  const query = new URLSearchParams({ action: 'wbgetentities', ids: ids.slice(at, at + 50).join('|'), props: 'claims', format: 'json' })
  const response = await fetch(`https://www.wikidata.org/w/api.php?${query}`, { headers: { 'User-Agent': 'PlanFlamescion/2.3.1 (https://github.com/Buroonya818/plan_Flamescion; university identity reference)' }, redirect: 'error', signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`Wikidata metadata unavailable: ${response.status}`)
  const result = await response.json()
  if (!result.entities || result.error) throw new Error('Wikidata metadata invalid')
  Object.assign(entities, result.entities)
}
const rows = catalog.map(({ id, nameEn, wikidata }) => {
  const claims = entities[wikidata]?.claims ?? {}
  const files = ['P154', 'P94'].flatMap(property => (claims[property] ?? []).filter(claim => claim.rank !== 'deprecated' && claim.mainsnak?.snaktype === 'value' && typeof claim.mainsnak.datavalue?.value === 'string').map(claim => ({ property, file: claim.mainsnak.datavalue.value })))
  return { id, nameEn, ...(wikidata ? { wikidata } : {}), files }
})
await writeFile('scripts/data/university-branding-candidates.json', JSON.stringify({ collectedAt: new Date().toISOString(), source: 'https://www.wikidata.org/', rows }, null, 2) + '\n')
console.log(JSON.stringify({ institutions: rows.length, uniqueEntities: ids.length, withCandidates: rows.filter(row => row.files.length).length, withoutCandidates: rows.filter(row => !row.files.length).map(row => row.id) }, null, 2))
