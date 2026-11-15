import { mkdir, readFile, writeFile } from 'node:fs/promises'

// Exact-name candidates only; stage outside public for visual/identity review.
const selected = {
  'are-khalifauniversity': 'File:Khalifa University New Logo.png',
  'aus-universityofwollongong': 'File:Logotype of the University of Wollongong.svg',
  'can-mcmasteruniversity': 'File:McMaster University wordmark.png',
  'gbr-londonschoolofhygieneandtropicalmedicinelshtm': 'File:LSHTM.Logo.png',
  'ita-universityofmilanunimi': 'File:Unimi-logo.png',
  'nzl-universityofauckland': 'File:Coat of arms of the University of Auckland.svg',
  'usa-rutgersthestateuniversityofnewjerseynewbrunswick': 'File:Rutgers University New Brunswick logotype.svg',
}
const all = (await Promise.all(['discovery', 'native'].map(async key => JSON.parse(await readFile(`scripts/data/university-branding260-${key}.json`, 'utf8')).rows))).flat()
const records = []
await mkdir('test-results/branding260-source', { recursive: true })
for (const [id, title] of Object.entries(selected)) {
  const row = all.find(row => row.id === id && row.files.some(file => file.title === title)), file = row?.files.find(file => file.title === title)
  if (!file || !/^(Public domain|CC0|CC BY(?:-SA)? (?:2\.5|3\.0|4\.0))$/.test(file.license)) throw new Error(`Missing source/licence ${id}`)
  const url = file.thumbnailUrl ?? file.originalUrl
  if (!['upload.wikimedia.org', 'thumb.wikimedia.org'].includes(new URL(url).hostname)) throw new Error('Unexpected source host')
  const response = await fetch(url, { headers: { 'User-Agent': 'PlanFlamescion/2.6.0 (public reference logo review)' }, signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`${id}: HTTP ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (bytes.length > 2000000 || !/^image\/(png|jpeg|webp)/.test(response.headers.get('content-type') ?? '')) throw new Error(`Unexpected image ${id}`)
  const staged = `test-results/branding260-source/${id}.image`
  await writeFile(staged, bytes)
  records.push({ id, nameEn: row.nameEn, ...file, staged, candidateOnly: true })
  console.log(`${id}: staged ${bytes.length} bytes`)
}
await writeFile('scripts/data/university-branding260-staged.json', JSON.stringify({ records }, null, 2) + '\n')
