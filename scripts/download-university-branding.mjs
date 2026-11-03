import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { chromium } from '@playwright/test'
import { join } from 'node:path'

// Development-only: public reference imagery is sanitized by raster decoding in an offline browser.
// No source SVG/HTML is executed, and the application never contacts Wikimedia at runtime.
const additional = process.argv.includes('--additional'), prefix = additional ? 'additional-' : ''
const candidates = JSON.parse(await readFile(`scripts/data/university-branding-${prefix}candidates.json`, 'utf8'))
const metadata = JSON.parse(await readFile(`scripts/data/university-branding-${prefix}files.json`, 'utf8'))
const review = JSON.parse(await readFile(`scripts/data/university-branding-${prefix}review.json`, 'utf8'))
const aliases = new Map(metadata.aliases), files = new Map(metadata.files.map(file => [file.title, file]))
const acceptedLicense = /^(?:Public domain|CC0|CC BY(?:-SA)? (?:2\.5|3\.0(?: nl)?|4\.0))$/
const output = additional ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-branding-additional') : 'public/university-logos'
const resultsPath = `scripts/data/university-branding-${prefix}downloads.json`
await mkdir(output, { recursive: true })
let previous
try { previous = JSON.parse(await readFile(resultsPath, 'utf8')) } catch { previous = { records: [] } }
const results = new Map(previous.records.map(row => [row.id, row]))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
function resolveFile(name) {
  let title = `File:${name}`, seen = new Set()
  while (aliases.has(title) && !seen.has(title)) { seen.add(title); title = aliases.get(title) }
  return files.get(title)
}
const jobs = candidates.rows.filter(row => !review.excluded[row.id] && row.files.length && (!additional || Object.hasOwn(review.preferred, row.id))).map(row => {
  const selected = review.preferred[row.id] ?? row.files.find(file => file.property === 'P94')?.file ?? row.files[0].file
  return { row, file: resolveFile(selected) }
}).filter(({ file }) => file && !file.missing && acceptedLicense.test(file.license) && file.thumbnailUrl && !/\bunofficial\b|student newspaper/i.test(file.description))
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
let cursor = 0, completed = 0
try {
  await Promise.all(Array.from({ length: 3 }, async () => {
    const page = await browser.newPage()
    await page.route('**/*', route => route.abort())
    while (cursor < jobs.length) {
      const { row, file } = jobs[cursor++]
      try {
        const old = results.get(row.id)
        const existing = old?.path ? await readFile(join(output, `${row.id}.png`)).catch(() => null) : null
        if (old?.source === file.commonsUrl && existing && sha(existing) === old.sha256) { completed++; continue }
        const url = new URL(file.thumbnailUrl)
        if (url.protocol !== 'https:' || !['thumb.wikimedia.org', 'upload.wikimedia.org'].includes(url.hostname)) throw new Error('Unexpected thumbnail origin')
        const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'PlanFlamescion/2.3.1 (https://github.com/Buroonya818/plan_Flamescion; attributed university reference)' } })
        const type = response.headers.get('content-type')?.split(';')[0]
        if (!response.ok || !['image/png', 'image/jpeg', 'image/gif', 'image/webp'].includes(type) || Number(response.headers.get('content-length')) > 2 * 1024 * 1024) throw new Error(`Invalid raster response: ${response.status}`)
        const bytes = Buffer.from(await response.arrayBuffer())
        if (bytes.length > 2 * 1024 * 1024) throw new Error('Raster exceeds limit')
        const raster = await page.evaluate(async ({ source }) => {
          const image = new Image()
          image.src = source
          await image.decode()
          if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 4_000_000) throw new Error('Invalid raster dimensions')
          const canvas = document.createElement('canvas'), scale = Math.min(1, 192 / Math.max(image.naturalWidth, image.naturalHeight))
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
          const context = canvas.getContext('2d', { willReadFrequently: true })
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data, bins = new Map()
          for (let i = 0; i < pixels.length; i += 4) {
            const rgb = [pixels[i], pixels[i + 1], pixels[i + 2]], max = Math.max(...rgb), min = Math.min(...rgb)
            if (pixels[i + 3] < 128 || max < 35 || min > 220 || (max - min) / Math.max(1, max) < .2) continue
            const bucket = rgb.map(value => Math.min(255, Math.round(value / 24) * 24)), key = bucket.join(',')
            bins.set(key, (bins.get(key) ?? 0) + (max - min) / 255)
          }
          const dominant = [...bins].sort((a, b) => b[1] - a[1])[0]?.[0].split(',').map(Number) ?? [71, 85, 105]
          const hex = values => '#' + values.map(value => Math.round(value).toString(16).padStart(2, '0')).join('')
          return { data: canvas.toDataURL('image/png').split(',')[1], width: canvas.width, height: canvas.height, accent: hex(dominant), background: hex(dominant.map(value => 255 * .9 + value * .1)), monochrome: !bins.size }
        }, { source: `data:${type};base64,${bytes.toString('base64')}` })
        const png = Buffer.from(raster.data, 'base64'), path = `/university-logos/${row.id}.png`
        await writeFile(join(output, `${row.id}.png`), png)
        results.set(row.id, { id: row.id, nameEn: row.nameEn, path, width: raster.width, height: raster.height, accent: raster.accent, background: raster.background, monochrome: raster.monochrome, bytes: png.length, sha256: sha(png), source: file.commonsUrl, sourceFile: file.title, originalUrl: file.originalUrl, license: file.license, licenseUrl: file.licenseUrl, artist: file.artist, credit: file.credit, restrictions: file.restrictions, modifications: 'Resized and rasterized to PNG; artwork and colors not redrawn.', collectedAt: new Date().toISOString() })
      } catch (error) { results.set(row.id, { id: row.id, nameEn: row.nameEn, source: file.commonsUrl, failed: String(error.message).slice(0, 200) }) }
      completed++
      console.log(`Processed ${completed}/${jobs.length}: ${row.id}`)
    }
    await page.close()
  }))
} finally {
  await browser.close()
  await writeFile(resultsPath, JSON.stringify({ generatedAt: new Date().toISOString(), reviewRequired: true, records: candidates.rows.map(row => results.get(row.id)).filter(Boolean) }, null, 2) + '\n')
}
console.log(JSON.stringify({ selected: jobs.length, downloaded: [...results.values()].filter(row => row.path).length, failed: [...results.values()].filter(row => row.failed).map(row => ({ id: row.id, reason: row.failed })) }, null, 2))
