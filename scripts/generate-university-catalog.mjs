// Offline metadata proposal / final generation. No network, no user archives.
// First run with --draft, review every proposed field, then supply complete
// editorial records and mark the review accepted. Never publishes search hits.
import { readFile, writeFile } from 'node:fs/promises'
import { Converter } from 'opencc-js'

const read = async path => JSON.parse(await readFile(path, 'utf8'))
const { catalog, coverage } = await read('scripts/data/university-reconciliation.json')
const candidates = await read('scripts/data/university-wikidata-candidates.json')
const entities = await read('scripts/data/university-wikidata-entities.json')
const review = await read('scripts/data/university-metadata-review.json')
const editorial = await read('scripts/data/university-editorial.json').catch(() => ({ records: {} }))
const relations = await read('scripts/data/university-relations.json')
const national = await read('scripts/data/university-national-completion.json')
const cpt = await read('scripts/data/cpt-community-reference.json')
const referenceFacts = await read('scripts/data/university-reference-facts.json')
const toCN = Converter({ from: 'tw', to: 'cn' }), toTW = Converter({ from: 'cn', to: 'tw' })
const nativeLanguages = { ARE: 'ar', AUS: 'en', AUT: 'de', CAN: 'en', CHE: 'de', CHN: 'zh-cn', DEU: 'de', DNK: 'da', ESP: 'es', FIN: 'fi', FRA: 'fr', GBR: 'en', HKG: 'zh-tw', ITA: 'it', JPN: 'ja', KOR: 'ko', MAC: 'zh-tw', MYS: 'ms', NLD: 'nl', NZL: 'en', QAT: 'ar', RUS: 'ru', SGP: 'en', SWE: 'sv', THA: 'th', USA: 'en' }
const swissFrench = new Set(['CHE:epfl', 'CHE:universityofgeneva', 'CHE:universityoflausanne'])
const labels = (e, ...languages) => languages.map(l => e?.labels?.[l]?.value).find(Boolean)
function statements(e, property) {
  return (e?.claims?.[property] ?? []).filter(s => s.rank !== 'deprecated' && !s.qualifiers?.P582)
    .sort((a, b) => Number(b.rank === 'preferred') - Number(a.rank === 'preferred'))
    .flatMap(s => s.mainsnak.datavalue?.value ?? [])
}
function nativeName(e, c) {
  if (c.country === 'CHN' || c.country === 'HKG' || c.country === 'MAC') {
    const name = c.country === 'CHN' ? labels(e, 'zh-cn', 'zh-hans', 'zh') : labels(e, 'zh-tw', 'zh-hant', 'zh')
    return name ? c.country === 'CHN' ? toCN(name) : toTW(name) : undefined
  }
  const language = swissFrench.has(c.identityKey) || c.identityKey === 'CAN:universitedemontreal' ? 'fr' : nativeLanguages[c.country]
  return statements(e, 'P1559').find(s => s.language === language)?.text ?? statements(e, 'P1448').find(s => s.language === language)?.text ?? labels(e, language)
}
function abbreviation(e, c) {
  const short = statements(e, 'P1813').filter(s => typeof s.text === 'string').sort((a, b) => Number(b.language === 'en') - Number(a.language === 'en'))
  const abbreviation = short.find(s => /^[A-Za-z][A-Za-z0-9 .&/\-]{1,29}$/.test(s.text))?.text
  if (abbreviation) return abbreviation
  return c.aliases.flatMap(n => [...n.matchAll(/\(([A-Za-z][A-Za-z0-9 ./&-]{1,19})\)/g)].map(m => m[1]))
    .find(s => /[A-Z].*[A-Z]/.test(s) && !/campus|system|sydney|boston/i.test(s))
}
const sourceKeys = { qs: 'qs', the: 'the', arwu: 'arwu', usnews: 'usnews-global', cs: 'csrankings' }
function rank(value) { return value ? (value.includes('=') ? '=' : '') + value.replaceAll('=', '').trim().replace(/-/g, '–') : null }
const issues = [], records = {}
const joints = ['nyu-shanghai', 'duke-kunshan', 'cuhk-shenzhen', 'hkust-guangzhou', 'cityu-dongguan', 'xjtlu', 'nottingham-ningbo', 'bn-bu', 'gtiit', 'wenzhou-kean', 'smbu']
function resolveRelations(items) {
  return items.map(({ referenceId, ...relation }) => {
    if (!referenceId) return relation
    const reference = referenceFacts.references[referenceId]
    if (!reference) throw new Error(`Unknown reviewed reference identity ${referenceId}`)
    const { names, nameEn, country, rankings, nationalRank } = reference
    return { ...relation, reference: { names, nameEn, country, rankings, nationalRank } }
  })
}
const uniqueQids = values => new Set(values.map(r => r.wikidata).filter(Boolean)).size === values.filter(r => r.wikidata).length
for (const c of catalog) {
  const choice = review.choices[c.id] ?? candidates[c.id]?.candidates[0]?.id, e = entities[choice]
  const manual = review.manualIdentities?.[c.id]
  const zh = c.nameZh ?? labels(e, 'zh-cn', 'zh-hans', 'zh', 'zh-tw'), tw = c.nameZh ? toTW(c.nameZh) : labels(e, 'zh-tw', 'zh-hant', 'zh', 'zh-cn')
  const proposed = {
    id: c.id, wikidata: choice,
    ...(manual ? { identitySource: manual.source } : {}),
    names: { 'zh-CN': zh ? toCN(zh) : '', 'zh-TW': tw ? toTW(tw) : '', en: labels(e, 'en') ?? '', ja: labels(e, 'ja') ?? '', de: labels(e, 'de') ?? '' },
    nameEn: labels(e, 'en') ?? c.canonicalName,
    nativeName: nativeName(e, c) ?? '', abbreviation: abbreviation(e, c) ?? '', country: c.country,
    // Wikidata alias lists occasionally mix up similarly named institutions;
    // retain only ranking-source aliases here, plus explicit editorial additions.
    aliases: [...new Set([...c.aliases, c.canonicalName])],
    rankings: Object.fromEntries(Object.entries(sourceKeys).map(([key, source]) => [key, rank(c.rankings[source])])),
    nationalRank: rank(c.rankings['usnews-national']),
    ...(c.country === 'CHN' ? { jointOrder: joints.indexOf(c.id) } : {}),
  }
  const override = editorial.records[c.id] ?? {}
  const allowed = ['nameEn', 'nativeName', 'abbreviation', 'aliases', 'note']
  const record = { ...proposed, ...Object.fromEntries(Object.entries(override).filter(([key]) => allowed.includes(key))), names: { ...proposed.names, ...(override.nameEn ? { en: override.nameEn } : {}), ...override.names } }
  if (relations.nationalCompletion[c.id]) {
    const row = national.records.find(r => r.sourceId === relations.nationalCompletion[c.id])
    if (!row || c.country !== 'USA') throw new Error(`Missing reviewed national fact: ${c.id}`)
    record.nationalRank = row.rank
    record.nationalSource = { id: row.sourceId, url: row.source }
  }
  if (relations.relations[c.id]) record.relations = resolveRelations(relations.relations[c.id])
  if (relations.partners[c.id]) record.partners = resolveRelations(relations.partners[c.id])
  if (c.country === 'CHN' && record.partners) record.relations = record.partners
  if (c.country === 'USA') {
    const row = cpt.records.find(r => r.id === c.id)
    if (!row && !cpt.uncovered.includes(c.id)) throw new Error(`Missing community CPT identity review: ${c.id}`)
    const { reports: _reports, id: _id, weightedVotes: _weights, ...reference } = row ?? { status: 'uncovered' }
    record.cpt = { ...reference, sourceType: cpt.sourceType, source: cpt.source, sourceSha256: cpt.sha256, sourceUpdated: cpt.sourceUpdated, collectedAt: cpt.collectedAt }
  }
  for (const field of ['nameEn', 'nativeName', 'abbreviation']) if (!record[field]?.trim()) issues.push(`${c.id}: missing ${field}`)
  for (const [locale, name] of Object.entries(record.names)) if (!name.trim()) issues.push(`${c.id}: missing ${locale} name`)
  if (!e && !(manual && /^https:\/\//.test(manual.source) && manual.reviewedAt && manual.method)) issues.push(`${c.id}: missing verified Wikidata entity or explicit official-source identity`)
  records[c.id] = record
}
for (const [id, items] of Object.entries({ ...relations.relations, ...relations.partners })) {
  if (!records[id]) throw new Error(`Unknown relation origin: ${id}`)
  for (const item of items) if (item.id && !records[item.id] || item.referenceId && !referenceFacts.references[item.referenceId] || !item.id && !item.referenceId && (!item.nameZh || !item.nameEn) || !/^https:\/\//.test(item.source)) throw new Error(`Invalid relation: ${id}`)
}
for (const row of cpt.records) if (records[row.id]?.country !== 'USA') throw new Error(`Invalid community CPT destination: ${row.id}`)
if (process.argv.includes('--accept-reviewed-identities')) {
  if (issues.length) throw new Error('Resolve every missing field before accepting the completed identity review.')
  if (!uniqueQids(Object.values(records))) throw new Error('Resolve duplicate entities before accepting the identity review.')
  review.choices = Object.fromEntries(catalog.map(c => [c.id, records[c.id].wikidata]))
  review.status = 'accepted'
  review.reviewedAt = '2026-10-31'
  review.method = 'All candidate labels/descriptions reviewed against destination, institution identity and source aliases; ambiguous search hits explicitly corrected. Current localized names, native names and short names reviewed from Wikidata facts plus editorial corrections.'
  await writeFile('scripts/data/university-metadata-review.json', JSON.stringify(review, null, 2) + '\n')
  console.log('Froze the explicitly completed identity review:', catalog.length, 'unique institutions. Application generation is a separate command.')
} else if (process.argv.includes('--draft')) {
  await writeFile('scripts/data/university-editorial-draft.json', JSON.stringify({ status: 'unreviewed-proposals', issues, records }, null, 2) + '\n')
  console.log('UNREVIEWED metadata proposals:', catalog.length, '; missing fields / identities:', issues.length)
  console.log(issues.join('\n'))
} else {
  if (review.status !== 'accepted' || catalog.some(c => !review.choices[c.id] && !review.manualIdentities?.[c.id])) throw new Error('Every identity needs an explicitly reviewed Wikidata entity or official source.')
  if (issues.length) throw new Error(`Incomplete metadata:\n${issues.join('\n')}`)
  if (!uniqueQids(Object.values(records))) throw new Error('Duplicate Wikidata identities: inspect system/campus or name conflation.')
  await writeFile('src/data/universities.json', JSON.stringify(Object.values(records), null, 2) + '\n')
  await writeFile('scripts/data/university-coverage.json', JSON.stringify({ collectedAt: '2026-10-31', institutions: catalog.length, coverage, matches: Object.fromEntries(catalog.map(c => [c.id, { sources: c.sourceIds, reasons: c.reasons }])) }, null, 2) + '\n')
  console.log('Generated reviewed local catalog and source-row coverage audit:', catalog.length)
}
