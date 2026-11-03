import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { chromium } from '@playwright/test'

// PRIVATE RESEARCH ONLY. Non-free article logos may be inspected for factual colors;
// neither these images nor their derivatives may enter public/ or application assets.
const facts = JSON.parse(await readFile('scripts/data/university-visual-facts.json', 'utf8'))
const proposals = JSON.parse(await readFile('scripts/data/university-theme-proposals.json', 'utf8'))
const input = proposals.records.filter(row => !row.proposed).map(row => {
  const fact = facts.rows.find(fact => fact.id === row.id)
  const file = fact?.article?.files.find(file => /logo|emblem|seal|coat|KUSTAR/i.test(file) && !/OOjs|\.wav|\.ogg|campus|building/i.test(file))
  return { ...row, ...(file ? { sourceFile: file } : {}) }
})
const directory = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-theme-reference')
await mkdir(directory, { recursive: true }); await mkdir('test-results', { recursive: true })
const headers = { 'User-Agent': 'PlanFlamescion/2.4.0-pre1 (https://github.com/Buroonya818/plan_Flamescion; private visual color research)' }
const metadata = new Map()
const names = [...new Set(input.map(row => row.sourceFile).filter(Boolean))]
for (let at = 0; at < names.length; at += 20) {
  const query = new URLSearchParams({ action: 'query', titles: names.slice(at, at + 20).map(name => `File:${name}`).join('|'), redirects: '1', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '330', format: 'json' })
  const response = await fetch(`https://en.wikipedia.org/w/api.php?${query}`, { headers, signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`Reference metadata ${response.status}`)
  const result = await response.json(), aliases = new Map([...result.query?.normalized ?? [], ...result.query?.redirects ?? []].map(row => [row.from, row.to]))
  const pages = Object.values(result.query?.pages ?? {})
  for (const name of names.slice(at, at + 20)) {
    let title = `File:${name}`, visited = new Set()
    while (aliases.has(title) && !visited.has(title)) { visited.add(title); title = aliases.get(title) }
    const info = pages.find(page => page.title === title)?.imageinfo?.[0]
    if (info) metadata.set(name, info)
  }
}
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
const records = []
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
try {
  const page = await browser.newPage({ viewport: { width: 1320, height: 1000 } })
  await page.route('**/*', route => route.abort())
  for (const row of input) {
    const info = metadata.get(row.sourceFile)
    if (!info?.thumburl) { records.push({ id: row.id, nameEn: row.nameEn, missing: true }); continue }
    try {
      const url = new URL(info.thumburl)
      if (!['thumb.wikimedia.org', 'upload.wikimedia.org'].includes(url.hostname) || url.protocol !== 'https:') throw new Error('Unexpected thumbnail host')
      url.search = ''
      const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(30000) })
      const type = response.headers.get('content-type')?.split(';')[0]
      if (!response.ok || !['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(type)) throw new Error(`Invalid raster ${response.status}`)
      const bytes = Buffer.from(await response.arrayBuffer())
      if (bytes.length > 2 * 1024 * 1024) throw new Error('Raster too large')
      const raster = await page.evaluate(async source => {
        const image = new Image(); image.src = source; await image.decode()
        if (image.naturalWidth * image.naturalHeight > 4_000_000) throw new Error('Unexpected dimensions')
        const canvas = document.createElement('canvas'), scale = Math.min(1, 256 / Math.max(image.naturalWidth, image.naturalHeight))
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data, bins = new Map()
        for (let i = 0; i < pixels.length; i += 4) {
          const rgb = [pixels[i], pixels[i + 1], pixels[i + 2]], max = Math.max(...rgb), min = Math.min(...rgb)
          if (pixels[i + 3] < 128 || min > 225 || max < 30 || max - min < 35) continue
          const color = '#' + rgb.map(v => Math.min(255, Math.round(v / 8) * 8).toString(16).padStart(2, '0')).join('')
          bins.set(color, (bins.get(color) ?? 0) + 1)
        }
        return { png: canvas.toDataURL('image/png').split(',')[1], colors: [...bins].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([color]) => color) }
      }, `data:${type};base64,${bytes.toString('base64')}`)
      const png = Buffer.from(raster.png, 'base64')
      await writeFile(join(directory, `${row.id}.png`), png)
      records.push({ id: row.id, nameEn: row.nameEn, sourceFile: row.sourceFile, source: info.descriptionurl, imageSha256: createHash('sha256').update(bytes).digest('hex'), privateRasterSha256: createHash('sha256').update(png).digest('hex'), candidateColors: raster.colors, imageLicense: info.extmetadata?.LicenseShortName?.value ?? 'Not established; private inspection only' })
    } catch (error) { records.push({ id: row.id, nameEn: row.nameEn, failed: error.message }) }
  }
  const available = records.filter(row => row.candidateColors)
  for (let at = 0; at < available.length; at += 24) {
    const tiles = await Promise.all(available.slice(at, at + 24).map(async row => `<article><img src="data:image/png;base64,${(await readFile(join(directory, `${row.id}.png`))).toString('base64')}"><strong>${escape(row.nameEn)}</strong><small>${escape(row.id)}</small><small>${row.candidateColors.map(color => `<span style="background:${color};color:white">${color}</span>`).join(' ')}</small></article>`))
    await page.setContent(`<style>body{font:12px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin:12px}article{border:1px solid #ccc;background:#fff;display:flex;align-items:center;flex-direction:column;gap:6px;padding:8px;min-height:230px;overflow-wrap:anywhere;text-align:center}img{width:150px;height:130px;object-fit:contain}small{max-width:100%;line-height:1.5}small span{display:inline-block;padding:2px}</style>${tiles.join('')}`)
    await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
    await page.screenshot({ path: `test-results/theme-reference-contact-${Math.floor(at / 24) + 1}.png`, fullPage: true })
  }
} finally {
  await browser.close()
  await writeFile('scripts/data/university-theme-image-references.json', JSON.stringify({ policy: 'PRIVATE reference-image inspection for factual representative colors only. Non-free artwork must not be published. Candidate RGB values are not official brand specifications.', records }, null, 2) + '\n')
}
console.log(JSON.stringify({ references: records.filter(row => row.candidateColors).length, unresolved: records.filter(row => !row.candidateColors).map(row => ({ id: row.id, failed: row.failed })) }))
