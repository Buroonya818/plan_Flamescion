// Manual, development-only collection of publicly displayed ranking facts.
// Raw responses stay in an isolated approved temporary directory, never in dist.
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { runInNewContext } from 'node:vm'
import { chromium } from '@playwright/test'

const root = process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : tmpdir()
await mkdir(root, { recursive: true })
const directory = await mkdtemp(join(root, 'flamescion-university-sources-'))
const manifest = { collectedAt: new Date().toISOString(), directory, sources: {} }
console.log('Public source snapshots:', directory)
async function text(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) })
  if (!response.ok) throw new Error(`Public source HTTP ${response.status}: ${url}`)
  return response.text()
}
async function save(id, data, metadata) {
  await writeFile(join(directory, `${id}.json`), JSON.stringify(data))
  manifest.sources[id] = metadata
  await writeFile(join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2))
  console.log(id, metadata)
}
async function collectQS() {
  const url = 'https://www.topuniversities.com/world-university-rankings'
  const html = await text(url)
  const settings = JSON.parse(html.match(/<script[^>]+data-drupal-selector="drupal-settings-json"[^>]*>([\s\S]*?)<\/script>/)[1])
  const nid = settings.qs_rankings_rest_api.nid
  const rows = []
  let pages = 1, total
  for (let page = 0; page < pages; page++) {
    const endpoint = `https://www.topuniversities.com/rankings/endpoint?nid=${nid}&page=${page}&items_per_page=150&tab=indicators`
    const response = JSON.parse(await text(endpoint))
    if (!Array.isArray(response.score_nodes)) throw new Error('QS response schema changed')
    pages = Number(response.total_pages); total = Number(response.total_record)
    rows.push(...response.score_nodes.map(r => ({ id: r.nid, name: r.title, country: r.country, rank: r.rank_display, url: new URL(r.path, url).href })))
  }
  if (rows.length !== total || new Set(rows.map(r => r.id)).size !== total) throw new Error('Incomplete/duplicate QS snapshot')
  await save('qs', rows, { url, nid, edition: html.match(/QS World University Rankings (\d{4})/)?.[1], rows: rows.length })
}
async function collectTHE() {
  const url = 'https://www.timeshighereducation.com/world-university-rankings/latest/world-ranking'
  const html = await text(url)
  const next = JSON.parse(html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)[1])
  const rows = next.props.pageProps.page.rankingsTableConfig.rankingsData.data
  if (!Array.isArray(rows) || rows.length < 200) throw new Error('Incomplete THE snapshot')
  await save('the', rows.map(r => ({ id: r.iid, name: r.name, country: r.location, rank: r.rank, url: new URL(r.url, url).href })), { url, edition: html.match(/World University Rankings (\d{4})/)?.[1], rows: rows.length })
}
async function collectARWU() {
  const url = 'https://www.shanghairanking.com/rankings/arwu/2026'
  const html = await text(url)
  const path = html.match(/(?:href|src)="([^" ]+\/rankings\/arwu\/2026\/payload\.js)"/)?.[1]
  if (!path) throw new Error('ARWU public payload link changed')
  const payloadUrl = new URL(path, url).href
  const serialized = await text(payloadUrl)
  if (!serialized.startsWith('__NUXT_JSONP__(')) throw new Error('Unexpected ARWU serialization')
  let payload
  // Nuxt's public JSONP is a self-contained data expression, not an app script.
  // No process, filesystem, network or dynamic code generation in the context.
  runInNewContext(serialized, { __NUXT_JSONP__: (_path, data) => { payload = data } }, { timeout: 1000, contextCodeGeneration: { strings: false, wasm: false } })
  if (!payload || !Array.isArray(payload.data)) throw new Error('ARWU payload schema changed')
  await save('arwu', payload, { url, payloadUrl, edition: '2026' })
}
async function collectCS() {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    // No login, user profile or production application is involved.
    await page.goto('https://csrankings.org/#/index?all&world', { waitUntil: 'domcontentloaded', timeout: 60000 })
    await page.locator('#ranking .rank-cell').first().waitFor({ timeout: 120000 })
    const snapshot = await page.evaluate(() => ({
      from: document.getElementById('fromyear').value,
      to: document.getElementById('toyear').value,
      region: document.getElementById('regions').value,
      rows: [...document.querySelectorAll('#ranking .rank-cell')].map(cell => {
        const cells = cell.parentElement.cells
        const name = [...cells[1].querySelectorAll('span')].find(s => !s.id && s.title === 'Click to show/hide faculty')?.textContent?.trim()
        return { rank: cell.textContent.trim(), name, score: cells[2].textContent.trim(), country: cells[1].querySelector('img[title]')?.title }
      }),
    }))
    if (snapshot.region !== 'world' || snapshot.rows.length < 200 || snapshot.rows.some(r => !r.name)) throw new Error('Incomplete CSRankings World snapshot')
    await save('csrankings', snapshot.rows, { url: page.url(), from: snapshot.from, to: snapshot.to, areas: 'All Areas', region: snapshot.region, rows: snapshot.rows.length })
  } finally { await browser.close() }
}
for (const [id, collect] of Object.entries({ qs: collectQS, the: collectTHE, arwu: collectARWU, csrankings: collectCS })) {
  try { await collect() }
  catch (error) { manifest.sources[id] = { error: error.message }; console.error(id, error.message); process.exitCode = 1 }
}
await writeFile(join(directory, 'manifest.json'), JSON.stringify(manifest, null, 2))
console.log('Collection finished. These snapshots are source material, not a verified/merged university catalog.')
