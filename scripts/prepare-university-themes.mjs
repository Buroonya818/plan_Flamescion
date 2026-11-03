import { readFile, writeFile } from 'node:fs/promises'

// Draft only. Do not publish these choices until representative-color review and unresolved entries are complete.
const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const facts = JSON.parse(await readFile('scripts/data/university-visual-facts.json', 'utf8'))
const logos = JSON.parse(await readFile('scripts/data/university-branding-downloads.json', 'utf8'))
const excluded = JSON.parse(await readFile('scripts/data/university-branding-review.json', 'utf8')).excluded
const named = { blue: '#0000ff', green: '#008000', purple: '#800080', orange: '#ffa500', red: '#ff0000', gold: '#ffd700', white: '#ffffff', black: '#000000', skyblue: '#87ceeb' }
function normalize(raw) {
  if (named[raw]) return named[raw]
  if (/^#[a-f\d]{3}$/i.test(raw)) return '#' + [...raw.slice(1)].map(c => c + c).join('')
  return /^#[a-f\d]{6}$/i.test(raw) ? raw.toLowerCase() : undefined
}
function chromatic(color) {
  const channels = color.match(/[a-f\d]{2}/g).map(n => parseInt(n, 16))
  return Math.max(...channels) - Math.min(...channels) >= 35
}
const records = catalog.map(university => {
  const row = facts.rows.find(row => row.id === university.id), colors = (row?.article?.colors ?? []).map(normalize).filter(Boolean)
  const declared = colors.find(chromatic)
  if (declared) return { id: university.id, nameEn: university.nameEn, proposed: declared, source: row.article.url, sourceType: 'declared-colors', evidence: row.article.colorText || 'Infobox color swatches', candidates: colors }
  const logo = !excluded[university.id] && logos.records.find(row => row.id === university.id && row.path)
  if (logo && chromatic(logo.accent)) return { id: university.id, nameEn: university.nameEn, proposed: logo.accent, source: logo.source, sourceType: 'reviewed-mark', evidence: 'Exact previously reviewed institution mark; representative accent still requires checking against the institution colors.' }
  return { id: university.id, nameEn: university.nameEn, source: row?.article?.url ?? university.identitySource ?? `https://www.wikidata.org/wiki/${university.wikidata}`, sourceType: 'unresolved', evidence: row?.article?.colorText ?? '' }
})
await writeFile('scripts/data/university-theme-proposals.json', JSON.stringify({ status: 'draft', policy: 'Declared institutional colors first; manual representative-color review required. A missing logo must not prevent a verified school-specific palette. Never hash a school name into a random color.', records }, null, 2) + '\n')
console.log(JSON.stringify({ proposed: records.filter(r => r.proposed).length, unresolved: records.filter(r => !r.proposed).map(r => ({ id: r.id, nameEn: r.nameEn, evidence: r.evidence })) }, null, 2))
