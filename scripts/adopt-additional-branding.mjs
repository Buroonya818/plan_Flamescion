import { readFile, writeFile, copyFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import assert from 'node:assert/strict'

if (!process.argv.includes('--accept-reviewed')) throw new Error('Explicit reviewed-artwork acceptance required')
const read = async suffix => JSON.parse(await readFile(`scripts/data/university-branding-${suffix}.json`, 'utf8'))
const [additionalReview, staged, additionalCandidates, additionalFiles, review, downloads, candidates, files] = await Promise.all(['additional-review', 'additional-downloads', 'additional-candidates', 'additional-files', 'review', 'downloads', 'candidates', 'files'].map(read))
assert.equal(additionalReview.status, 'accepted')
const input = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-branding-additional')
const accepted = staged.records.filter(row => row.path && Object.hasOwn(additionalReview.preferred, row.id) && !additionalReview.excluded[row.id])
assert.equal(accepted.length, Object.keys(additionalReview.preferred).length)
for (const record of accepted) {
  const expected = additionalReview.preferred[record.id]
  assert.equal(record.sourceFile, `File:${expected}`)
  assert.match(record.license, /^(?:Public domain|CC0|CC BY(?:-SA)? (?:2\.5|3\.0(?: nl)?|4\.0))$/)
  const bytes = await readFile(join(input, `${record.id}.png`))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256)
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  const existing = await readFile(`public${record.path}`).catch(() => null)
  if (existing) assert.equal(createHash('sha256').update(existing).digest('hex'), record.sha256, 'Never overwrite unrelated artwork')
  else await copyFile(join(input, `${record.id}.png`), `public${record.path}`)
  const attribution = additionalReview.attributionOverrides?.[record.id]
  if (attribution) { record.artist = attribution.artist; record.credit = attribution.credit }
  const at = downloads.records.findIndex(row => row.id === record.id)
  if (at < 0) downloads.records.push(record); else downloads.records[at] = record
  const candidate = candidates.rows.find(row => row.id === record.id)
  assert(candidate)
  if (!candidate.files.some(file => file.file === expected)) candidate.files.push({ property: 'enwiki-infobox', file: expected })
  candidate.additionalSource = additionalCandidates.rows.find(row => row.id === record.id)?.source
  review.preferred[record.id] = expected
  if (review.excluded[record.id]) { review.retiredExclusions ??= {}; review.retiredExclusions[record.id] = review.excluded[record.id]; delete review.excluded[record.id] }
}
const fileMap = new Map(files.files.map(file => [file.title, file]))
for (const file of additionalFiles.files) if (!file.missing) fileMap.set(file.title, file)
files.files = [...fileMap.values()]; files.aliases = [...new Map([...files.aliases, ...additionalFiles.aliases])]
review.reviewedAt = additionalReview.reviewedAt
review.additionalReview = 'university-branding-additional-review.json'
for (const [suffix, value] of [['review', review], ['downloads', downloads], ['candidates', candidates], ['files', files]]) await writeFile(`scripts/data/university-branding-${suffix}.json`, JSON.stringify(value, null, 2) + '\n')
console.log(JSON.stringify({ accepted: accepted.length, newTotal: downloads.records.filter(row => row.path && !review.excluded[row.id]).length }))
