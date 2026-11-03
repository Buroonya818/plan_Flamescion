import { readFile, writeFile } from 'node:fs/promises'

// Additional third-party discovery, not approval. Exact article identities were checked by the facts collector.
const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const existing = JSON.parse(await readFile('src/data/universityBranding.json', 'utf8'))
const facts = JSON.parse(await readFile('scripts/data/university-visual-facts.json', 'utf8'))
const supported = new Set(existing.records.map(row => row.id))
const rows = catalog.filter(university => !supported.has(university.id)).map(university => {
  const fact = facts.rows.find(row => row.id === university.id && row.wikidata === university.wikidata)
  const files = (fact?.article?.files ?? []).filter(name => /\.(?:svg|png|jpe?g|gif)$/i.test(name) && !/OOjs|\bicon\b|location map|\bFlag\b|\bMap\b|\bpog\b|building|campus|entrance|DSC\d|\.JPG$/i.test(name) && /logo|coat|seal|arms|shield|emblem|crest|symbol|signet|logotype|namestyle|wordmark|KUSTAR|NUS|CityU|Guangdong Technion/i.test(name)).map(file => ({ property: 'enwiki-infobox', file }))
  return { id: university.id, nameEn: university.nameEn, ...(fact?.article ? { source: fact.article.url } : {}), files }
})
await writeFile('scripts/data/university-branding-additional-candidates.json', JSON.stringify({ collectedAt: new Date().toISOString(), policy: 'Candidates only. Confirm institution/campus identity, current mark, license, attribution and visual quality before adopting. Do not replace a campus with its parent by inference.', rows }, null, 2) + '\n')
console.log(JSON.stringify({ missingInstitutions: rows.length, withAdditionalCandidates: rows.filter(row => row.files.length).length, fileCandidates: new Set(rows.flatMap(row => row.files.map(file => file.file))).size }))
