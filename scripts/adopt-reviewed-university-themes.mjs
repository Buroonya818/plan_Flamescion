import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

// One reviewed snapshot, not a rule approving future scraped colours. This explicit adoption
// follows the complete 258-row identity/colour table review and the separately recorded exceptions.
if (!process.argv.includes('--accept-reviewed')) throw new Error('Explicit --accept-reviewed required after human colour review')
const bytes = await readFile('scripts/data/university-theme-proposals.json')
const snapshot = '0030b5ed570ef50cf3d5b9e0c9c604fccb0bde533e93e4881203fdf4b1fd39f6'
if (createHash('sha256').update(bytes.toString('utf8').replaceAll('\r\n', '\n')).digest('hex') !== snapshot) throw new Error('Unreviewed proposal changes; review a new snapshot, never silently accept it')
const proposals = JSON.parse(bytes), review = JSON.parse(await readFile('scripts/data/university-theme-review.json', 'utf8'))
const universities = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
for (const university of universities) {
  if (Object.hasOwn(review.choices, university.id)) continue
  const row = proposals.records.find(row => row.id === university.id)
  if (!row?.proposed || !['declared-colors', 'reviewed-mark'].includes(row.sourceType)) throw new Error(`Unresolved representative colour: ${university.id}`)
  review.choices[university.id] = {
    accent: row.proposed, source: row.source, kind: row.sourceType,
    evidence: row.sourceType === 'declared-colors'
      ? `Reviewed institution-specific declared palette: ${row.evidence}. Select ${row.proposed} as a representative tone of that named colour; article swatch RGB is not represented as a certified official brand specification.`
      : 'Reviewed exact institutional mark and its school-specific representative hue. Source artwork identity was individually inspected in the crest review; RGB is a representative sampled tone, not a certified official brand specification.',
  }
}
if (Object.keys(review.choices).length !== universities.length || Object.keys(review.choices).some(id => !universities.some(row => row.id === id))) throw new Error('Theme review/catalog identity mismatch')
review.status = 'reviewed'
review.acceptedProposalSha256 = snapshot
review.pendingNotes = [
  'Representative-colour review is complete; generated soft-background contact sheets and text contrast must still be checked before UI acceptance.',
  'All choices have independent institution IDs. Missing or non-free crest artwork is not distributed through this colour catalog.',
  'Monochrome Charité, Helsinki, Strasbourg and LSHTM are deliberate verified identities, not random fallback colours.',
]
await writeFile('scripts/data/university-theme-review.json', JSON.stringify(review, null, 2) + '\n')
console.log(JSON.stringify({ reviewed: universities.length, explicitChoices: 44, acceptedSnapshotChoices: universities.length - 44 }))
