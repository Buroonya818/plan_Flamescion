import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { parseUniversityVisualFacts } from './university-visual-parser.mjs'

// Development-only public references, never applicant/account data. HTML is parsed as text, not executed.
const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const target = 'scripts/data/university-visual-facts.json'
const cache = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-visual-html-v2')
await mkdir(cache, { recursive: true })
let output
try { output = JSON.parse(await readFile(target, 'utf8')) } catch { output = { collectedAt: new Date().toISOString(), source: 'Wikidata CC0; Wikipedia CC BY-SA 4.0 factual infobox references', rows: [] } }
const headers = { 'User-Agent': 'PlanFlamescion/2.4.0-pre1 (https://github.com/Buroonya818/plan_Flamescion; public university reference research)' }
const save = () => writeFile(target, JSON.stringify(output, null, 2) + '\n')
async function get(url) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`Public source unavailable: ${response.status}`)
  if (!['www.wikidata.org', 'en.wikipedia.org'].includes(new URL(response.url).hostname)) throw new Error('Unexpected redirect')
  return response
}
const values = (entity, property) => (entity?.claims?.[property] ?? []).filter(c => c.rank !== 'deprecated' && c.mainsnak?.snaktype === 'value').sort((a, b) => Number(b.rank === 'preferred') - Number(a.rank === 'preferred')).map(c => c.mainsnak.datavalue?.value).filter(Boolean)
const ids = catalog.filter(u => u.wikidata && !output.rows.some(r => r.id === u.id)).map(u => u.wikidata)
for (let at = 0; at < ids.length; at += 30) {
  const query = new URLSearchParams({ action: 'wbgetentities', ids: ids.slice(at, at + 30).join('|'), props: 'claims|sitelinks', format: 'json' })
  const result = await (await get(`https://www.wikidata.org/w/api.php?${query}`)).json()
  if (!result.entities || result.error) throw new Error('Invalid entity response')
  for (const [qid, entity] of Object.entries(result.entities)) {
    const university = catalog.find(u => u.wikidata === qid)
    if (!university) throw new Error('Unexpected identity')
    output.rows.push({ id: university.id, nameEn: university.nameEn, wikidata: qid, coordinates: values(entity, 'P625').map(c => ({ latitude: c.latitude, longitude: c.longitude, globe: c.globe, precision: c.precision })), colorEntities: values(entity, 'P462').map(c => c.id), ...(entity.sitelinks?.enwiki?.title ? { title: entity.sitelinks.enwiki.title } : {}) })
  }
  await save()
}
for (const row of output.rows) {
  if (!row.title || row.article?.parserVersion === 3) continue
  const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(row.title.replaceAll(' ', '_'))}`
  try {
    let html
    try { html = await readFile(join(cache, `${row.wikidata}.html`), 'utf8') } catch { html = await (await get(url)).text(); await writeFile(join(cache, `${row.wikidata}.html`), html) }
    const identity = html.match(/"wgWikibaseItemId"\s*:\s*"(Q\d+)"/)?.[1]
    if (identity && identity !== row.wikidata) throw new Error(`Article identity mismatch: ${identity}`)
    // Candidate filenames only. This does not download, approve or publish any image.
    row.article = { parserVersion: 3, url, checkedAt: new Date().toISOString(), sha256: createHash('sha256').update(html).digest('hex'), ...(identity ? { identity } : {}), ...parseUniversityVisualFacts(html) }
    delete row.error
  } catch (error) { row.error = error.message }
  await save()
}
console.log(JSON.stringify({ institutions: output.rows.length, coordinates: output.rows.filter(r => r.coordinates.length).length, articles: output.rows.filter(r => r.article).length, colors: output.rows.filter(r => r.article?.colors.length).length, errors: output.rows.filter(r => r.error).map(r => ({ id: r.id, error: r.error })) }))
