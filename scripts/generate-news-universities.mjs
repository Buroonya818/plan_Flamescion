import { readFile, writeFile } from 'node:fs/promises'

// Shared server/client validation needs only identities and countries, never ranking/CPT data.
const catalog = JSON.parse(await readFile(new URL('../src/data/universities.json', import.meta.url), 'utf8'))
const result = Object.fromEntries(catalog.map(({ id, country }) => [id, country]))
if (Object.keys(result).length !== catalog.length) throw new Error('Duplicate university identity')
await writeFile(new URL('../src/data/newsUniversityCountries.json', import.meta.url), JSON.stringify(result, null, 2) + '\n')
console.log(`Generated ${catalog.length} news university country references`)
