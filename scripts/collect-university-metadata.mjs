// Manual development tool: discover candidate Wikidata identities, then review
// before applying metadata. Never picks entities silently in the application.
import { readFile, writeFile } from 'node:fs/promises'
import { setTimeout } from 'node:timers/promises'
const { catalog } = JSON.parse(await readFile('scripts/data/university-reconciliation.json', 'utf8'))
const path = 'scripts/data/university-wikidata-candidates.json'
const cache = await readFile(path, 'utf8').then(JSON.parse).catch(() => ({}))
const review = await readFile('scripts/data/university-metadata-review.json', 'utf8').then(JSON.parse).catch(() => ({ choices: {} }))
const headers = { 'User-Agent': 'FlamescionCatalog/2.0 (public university reference; development-only)' }
const get = async params => {
  const url = new URL('https://www.wikidata.org/w/api.php')
  url.search = new URLSearchParams({ format: 'json', ...params })
  let r
  for (let attempt = 0; attempt < 4; attempt++) {
    await setTimeout(1500)
    r = await fetch(url, { headers, signal: AbortSignal.timeout(45000) })
    if (r.status !== 429) break
    const seconds = Number(r.headers.get('retry-after'))
    const delay = Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 60000 * (attempt + 1)
    console.log('Respecting Wikidata rate limit; retry after', delay / 1000, 'seconds')
    await setTimeout(delay)
  }
  if (!r.ok) throw new Error(`Wikidata HTTP ${r.status}`)
  const json = await r.json()
  if (json.error) throw new Error(JSON.stringify(json.error))
  return json
}
let completed = 0
for (const c of catalog) {
    const query = review.queries?.[c.id] ?? c.nameZh ?? c.canonicalName ?? c.name
    if (review.choices[c.id] || cache[c.id]?.candidates.length && (!review.queries?.[c.id] || cache[c.id].query === query)) continue
    const result = await get({ action: 'wbsearchentities', search: query, language: c.nameZh && !review.queries?.[c.id] ? 'zh' : 'en', uselang: 'en', limit: '5', type: 'item' })
    cache[c.id] = { name: c.name, query, country: c.country, candidates: result.search.map(r => ({ id: r.id, label: r.label, description: r.description })) }
    completed++
  await writeFile(path, JSON.stringify(cache, null, 2) + '\n')
}
console.log('Wikidata candidate searches saved:', Object.keys(cache).length, 'new:', completed)
// Collect labels and identity facts for the first candidate; these still need
// explicit review against university type/country/description and source ID.
const ids = [...new Set(catalog.flatMap(c => review.choices[c.id] ?? cache[c.id]?.candidates[0]?.id ?? []))]
const entityPath = 'scripts/data/university-wikidata-entities.json'
const entities = await readFile(entityPath, 'utf8').then(JSON.parse).catch(() => ({}))
const wanted = ids.filter(id => !entities[id])
const langs = 'en|zh|zh-cn|zh-hans|zh-tw|zh-hant|ja|de|fr|it|nl|da|sv|fi|ru|ko|ms|ar|ca|es'
for (let i = 0; i < wanted.length; i += 30) {
  const result = await get({ action: 'wbgetentities', ids: wanted.slice(i, i + 30).join('|'), languages: langs, props: 'labels|descriptions|aliases|claims' })
  for (const [id, e] of Object.entries(result.entities)) {
    const props = ['P17', 'P31', 'P1559', 'P1448', 'P1813', 'P856', 'P576', 'P1365']
    entities[id] = { id, labels: e.labels, description: e.descriptions?.en?.value, aliases: e.aliases, claims: Object.fromEntries(props.map(p => [p, e.claims?.[p] ?? []])) }
  }
  await writeFile(entityPath, JSON.stringify(entities, null, 2) + '\n')
}
console.log('Candidate entity metadata cached:', Object.keys(entities).length, '; identity review is still required.')
