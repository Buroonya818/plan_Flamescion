// Offline identity reconciliation. No fuzzy matching or parent-campus inheritance.
// Explicit reviewed aliases live alongside the immutable, source-ID ranking facts.
import { readFile, writeFile, mkdir } from 'node:fs/promises'

const read = async path => JSON.parse(await readFile(path, 'utf8'))
const facts = await read('scripts/data/university-ranking-facts.json')
const identities = await read('scripts/data/university-identities.json')
export const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
  .replaceAll('&amp;', '&').replace(/&/g, ' and ').replace(/[’‘`]/g, "'").replace(/^the /, '')
  .replace(/[^a-z0-9]/g, '')
const rankStart = value => /^(?:=\s*)?\d/.test(value) ? Number(value.match(/\d+/)[0]) : Infinity
const byName = new Map(), catalog = []
const aliases = identities.aliases, canonicalNames = new Map()
for (const [country, canonical, ...alternatives] of identities.nameGroups) {
  canonicalNames.set(`${country}:${normalize(canonical)}`, canonical)
  for (const name of alternatives) {
    const alias = `${country}:${normalize(name)}`, target = normalize(canonical)
    if (aliases[alias] && aliases[alias] !== target) throw new Error(`Conflicting reviewed alias: ${name}`)
    aliases[alias] = target
  }
}
function key(country, name) {
  const normal = normalize(name)
  return `${country}:${aliases[`${country}:${normal}`] ?? normal}`
}
function add(name, country, reason, id, nameZh) {
  const k = key(country, name)
  let institution = byName.get(k)
  if (!institution) {
    institution = { id: id ?? `${country.toLowerCase()}-${normalize(name)}`, identityKey: k, name, canonicalName: canonicalNames.get(k) ?? name, country, ...(nameZh ? { nameZh } : {}), reasons: [], rankings: {}, sourceIds: {}, aliases: [] }
    byName.set(k, institution); catalog.push(institution)
  }
  if (reason && !institution.reasons.includes(reason)) institution.reasons.push(reason)
  return institution
}
for (const s of identities.supplements) add(s.name, s.country, 'supplement', s.id, s.nameZh)
for (const [source, dataset] of Object.entries(facts.sources)) {
  if (source === 'csrankings') continue
  const limit = source === 'usnews-national' ? 50 : 200
  for (const [, name, country, rank] of dataset.facts) {
    if (country === 'CHN' || rankStart(rank) > limit) continue
    add(name, country, source)
  }
}
for (const [source, dataset] of Object.entries(facts.sources)) {
  for (const [id, name, country, rank] of dataset.facts) {
    const institution = byName.get(key(country, name))
    if (!institution) continue
    if (institution.sourceIds[source]) throw new Error(`Ambiguous ${source} match for ${institution.name}: ${institution.sourceIds[source]} and ${id}`)
    institution.sourceIds[source] = id
    if (Number.isFinite(rankStart(rank))) institution.rankings[source] = rank
    if (!institution.aliases.includes(name)) institution.aliases.push(name)
  }
}
const ordering = (a, b) => a.country.localeCompare(b.country) || a.name.localeCompare(b.name, 'en')
const coverage = {}
for (const [source, dataset] of Object.entries(facts.sources)) {
  if (source === 'csrankings') continue
  const limit = source === 'usnews-national' ? 50 : 200
  const required = dataset.facts.filter(([, , country, rank]) => country !== 'CHN' && rankStart(rank) <= limit)
  for (const [id, name] of required) {
    const matches = catalog.filter(c => c.sourceIds[source] === id)
    if (matches.length !== 1) throw new Error(`Inclusion coverage failure: ${source}:${id}:${name}`)
  }
  coverage[source] = { threshold: limit, requiredRows: required.length, coveredRows: required.length }
}
const joints = catalog.filter(c => c.country === 'CHN')
if (joints.length !== 11 || new Set(joints.map(c => c.id)).size !== 11 || joints.some(c => !identities.supplements.some(s => s.id === c.id && s.country === 'CHN'))) throw new Error('Joint university identity boundary changed')
if (new Set(catalog.map(c => c.id)).size !== catalog.length) throw new Error('Duplicate stable university ID')
for (const c of catalog) {
  for (const [source, sourceId] of Object.entries(c.sourceIds)) {
    const row = facts.sources[source].facts.find(r => r[0] === sourceId)
    if (!row || row[2] !== c.country || key(row[2], row[1]) !== c.identityKey) throw new Error(`Source identity mismatch: ${c.id}:${source}`)
    const actual = Number.isFinite(rankStart(row[3])) ? row[3] : undefined
    if (c.rankings[source] !== actual) throw new Error(`Rank copying mismatch: ${c.id}:${source}`)
  }
}
const unmatched = {}
for (const [source, dataset] of Object.entries(facts.sources)) {
  unmatched[source] = dataset.facts.filter(([, name, country]) => country !== 'CHN' && !byName.has(key(country, name)))
}
await mkdir('scripts/data', { recursive: true })
await writeFile('scripts/data/university-reconciliation.json', JSON.stringify({ coverage, catalog: catalog.sort(ordering), ...(process.argv.includes('--unmatched') ? { unmatched } : {}) }, null, 2) + '\n')
console.log('Exact source-row inclusion coverage:', coverage)
console.log('Candidate identities:', catalog.length, Object.fromEntries([...new Set(catalog.map(s => s.country))].sort().map(code => [code, catalog.filter(s => s.country === code).length])))
console.log('Inspect university-reconciliation.json; candidate identities are NOT a complete verified application catalog.')
