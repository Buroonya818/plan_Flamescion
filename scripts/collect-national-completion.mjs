// Additional national ranks for already-included universities; no membership expansion.
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const base = 'https://xuanxiao.org/en/rankings/usnews/regional/national-universities/2027'
const pages = [], rows = []
for (const page of [3, 4]) {
  const url = `${base}?page=${page}`
  const archive = process.argv[page - 1]
  let html
  if (archive) html = await readFile(archive, 'utf8')
  else {
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
    if (!response.ok) throw new Error(`National source HTTP ${response.status}; supply two legitimately acquired public HTML snapshots as arguments`)
    html = await response.text()
  }
  const lists = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(m => JSON.parse(m[1])['@graph'] ?? [])
  const list = lists.find(x => x['@type'] === 'ItemList')?.itemListElement
  if (list?.length !== 50 || !html.includes('2027')) throw new Error(`Incomplete national page ${page}`)
  rows.push(...list.map(r => ({ sourceId: r.item.split('/').at(-1), name: r.name, position: r.position, source: url })))
  pages.push({ url, sha256: createHash('sha256').update(html).digest('hex') })
}
if (new Set(rows.map(r => r.sourceId)).size !== 100) throw new Error('Duplicate national rows')
const records = rows.map(r => ({ ...r, rank: `${rows.filter(x => x.position === r.position).length > 1 ? '=' : ''}${r.position}` }))
await writeFile('scripts/data/university-national-completion.json', JSON.stringify({ collectedAt: new Date().toISOString().slice(0, 10), edition: '2027', pages, records }, null, 2) + '\n')
console.log(records.filter(r => /Arizona|Utah|Alabama at Birmingham|Colorado Boulder|Santa Cruz/i.test(r.name)))
