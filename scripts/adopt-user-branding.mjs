import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'

// Explicit owner-supplied artwork adoption. Source files stay outside the repository;
// only reviewed raster derivatives and factual provenance records are published.
if (!process.argv.includes('--accept-reviewed')) throw new Error('Explicit owner-supplied artwork review required')
const assets = [
  { file: 'CUHK.svg', ids: ['hkg-chineseuniversityofhongkongcuhk', 'cuhk-shenzhen'], group: 'CUHK / CUHKSZ' },
  { file: 'DKU.png', ids: ['duke-kunshan'], group: 'Duke Kunshan University' },
  { file: 'HKBU.webp', ids: ['hkbu'], group: 'Hong Kong Baptist University' },
  { file: 'HKU.webp', ids: ['hkg-universityofhongkong'], group: 'University of Hong Kong' },
  { file: 'HKUST.webp', ids: ['hkg-hongkonguniversityofscienceandtechnology', 'hkust-guangzhou'], group: 'HKUST / HKUST(GZ)' },
  { file: 'NTU.png', ids: ['sgp-nanyangtechnologicaluniversitysingaporentusingapore'], group: 'Nanyang Technological University' },
  { file: 'NUS.png', ids: ['sgp-nationaluniversityofsingaporenus'], group: 'National University of Singapore' },
  { file: 'NYU Shanghai.webp', ids: ['nyu-shanghai'], group: 'NYU Shanghai' },
  { file: 'NYUAB.png', ids: ['nyu-abudhabi'], group: 'NYU Abu Dhabi' },
  { file: 'Nottingham.png', ids: ['gbr-universityofnottingham', 'nottingham-ningbo', 'nottingham-malaysia'], group: 'Nottingham / Ningbo / Malaysia', replace: 'gbr-universityofnottingham' },
  { file: 'U of T.webp', ids: ['can-universityoftoronto'], group: 'University of Toronto' },
  { file: 'UCL.svg', ids: ['gbr-ucl'], group: 'University College London' },
  { file: 'UNSW.png', ids: ['aus-universityofnewsouthwalesunswsydney'], group: 'UNSW Sydney' },
  { file: 'UTS.webp', ids: ['aus-universityoftechnologysydneyuts'], group: 'University of Technology Sydney' },
  { file: 'University_of_Edinburgh.svg', ids: ['gbr-universityofedinburgh'], group: 'University of Edinburgh' },
  { file: 'XJTLU.webp', ids: ['xjtlu'], group: "Xi'an Jiaotong-Liverpool University" },
  { file: 'cityU.webp', ids: ['hkg-cityuniversityofhongkongcityuhk', 'cityu-dongguan'], group: 'CityU / CityU(DG)' },
  { file: 'polyU.webp', ids: ['hkg-hongkongpolytechnicuniversity'], group: 'Hong Kong Polytechnic University' },
  { file: 'purdue.webp', ids: ['usa-purdueuniversity'], group: 'Purdue University' },
  { file: 'usyd.svg', ids: ['aus-universityofsydney'], group: 'University of Sydney' },
]
const ignored = [{ file: 'hku.svg.webp', reason: 'Duplicate horizontal HKU lockup; the full HKU crest HKU.webp is selected for the compact mark slot.' }]
const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const downloads = JSON.parse(await readFile('scripts/data/university-branding-downloads.json', 'utf8'))
const review = JSON.parse(await readFile('scripts/data/university-branding-review.json', 'utf8'))
review.excluded ??= {}
review.retiredExclusions ??= {}
review.replaced ??= {}
// Normalize records written by the initial string-spread implementation without losing its reason.
for (const retired of Object.values(review.retiredExclusions)) {
  if (!retired || typeof retired !== 'object') continue
  const indices = Object.keys(retired).filter(key => /^\d+$/.test(key)).sort((a, b) => Number(a) - Number(b))
  if (!indices.length) continue
  assert(indices.every((key, index) => Number(key) === index && typeof retired[key] === 'string'), 'Invalid retired exclusion reason')
  retired.reason = indices.map(key => retired[key]).join('')
  for (const key of indices) delete retired[key]
}
review.userProvided = { reviewedAt: '2026-11-03', policy: 'Owner-supplied institutional artwork, identity reviewed; licensing not independently verified. Raster derivatives only; source files are not committed.', groups: {}, ignored }
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
const page = await browser.newPage()
await page.route('**/*', route => route.abort())
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const pendingWrites = new Map()
try {
  for (const asset of assets) {
    const bytes = await readFile(`Schools/${asset.file}`)
    assert(bytes.length > 0 && bytes.length <= 12 * 1024 * 1024, `Unexpected source size: ${asset.file}`)
    const header = bytes.subarray(0, 512).toString('utf8')
    const type = header.includes('<svg') ? 'image/svg+xml' : bytes.subarray(0, 4).toString('ascii') === 'RIFF' ? 'image/webp' : 'image/png'
    if (type === 'image/svg+xml' && /<script|<foreignObject|<!ENTITY|\bon\w+\s*=|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i.test(bytes.toString('utf8'))) throw new Error(`Active SVG reference rejected: ${asset.file}`)
    const source = `data:${type};base64,${bytes.toString('base64')}`
    const raster = await page.evaluate(async ({ source, type }) => {
      const image = new Image(); image.src = source; await image.decode()
      if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 12_000_000) throw new Error('Invalid image dimensions')
      const full = document.createElement('canvas'); full.width = image.naturalWidth; full.height = image.naturalHeight
      let context = full.getContext('2d', { willReadFrequently: true }); context.drawImage(image, 0, 0)
      const pixels = context.getImageData(0, 0, full.width, full.height).data
      let minX = full.width, minY = full.height, maxX = -1, maxY = -1
      for (let y = 0; y < full.height; y++) for (let x = 0; x < full.width; x++) {
        const i = (y * full.width + x) * 4, alpha = pixels[i + 3], r = pixels[i], g = pixels[i + 1], b = pixels[i + 2]
        if (alpha < 16 || (r > 245 && g > 245 && b > 245)) continue
        minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y)
      }
      if (maxX < minX || maxY < minY) { minX = 0; minY = 0; maxX = full.width - 1; maxY = full.height - 1 }
      const contentWidth = maxX - minX + 1, contentHeight = maxY - minY + 1, padding = Math.max(2, Math.round(Math.max(contentWidth, contentHeight) * .015))
      minX = Math.max(0, minX - padding); minY = Math.max(0, minY - padding); maxX = Math.min(full.width - 1, maxX + padding); maxY = Math.min(full.height - 1, maxY + padding)
      const croppedWidth = maxX - minX + 1, croppedHeight = maxY - minY + 1, scale = Math.min(1, 192 / Math.max(croppedWidth, croppedHeight))
      const canvas = document.createElement('canvas'); canvas.width = Math.max(1, Math.round(croppedWidth * scale)); canvas.height = Math.max(1, Math.round(croppedHeight * scale))
      context = canvas.getContext('2d', { willReadFrequently: true }); context.drawImage(full, minX, minY, croppedWidth, croppedHeight, 0, 0, canvas.width, canvas.height)
      const finalPixels = context.getImageData(0, 0, canvas.width, canvas.height).data, bins = new Map()
      for (let i = 0; i < finalPixels.length; i += 4) {
        const rgb = [finalPixels[i], finalPixels[i + 1], finalPixels[i + 2]], max = Math.max(...rgb), min = Math.min(...rgb)
        if (finalPixels[i + 3] < 128 || max < 35 || min > 220 || (max - min) / Math.max(1, max) < .2) continue
        const bucket = rgb.map(value => Math.min(255, Math.round(value / 24) * 24)), key = bucket.join(',')
        bins.set(key, (bins.get(key) ?? 0) + (max - min) / 255)
      }
      const dominant = [...bins].sort((a, b) => b[1] - a[1])[0]?.[0].split(',').map(Number) ?? [71, 85, 105]
      const hex = values => '#' + values.map(value => Math.round(value).toString(16).padStart(2, '0')).join('')
      return { png: canvas.toDataURL('image/png').split(',')[1], width: canvas.width, height: canvas.height, accent: hex(dominant), background: hex(dominant.map(value => 255 * .9 + value * .1)), monochrome: !bins.size, type }
    }, { source, type })
    const png = Buffer.from(raster.png, 'base64'), pngSha = sha(png)
    for (const id of asset.ids) {
      const university = catalog.find(row => row.id === id)
      assert(university, `Unknown university: ${id}`)
      const path = `/university-logos/${id}.png`
      const existing = downloads.records.find(row => row.id === id)
      const replacingExcluded = Object.hasOwn(review.excluded, id)
      const unchanged = existing?.sourceType === 'user-provided' && existing.sourceFile === `Schools/${asset.file}` && existing.originalSha256 === sha(bytes) && existing.sha256 === pngSha
      if (existing?.path && !unchanged && asset.replace !== id && !replacingExcluded) throw new Error(`Refusing to overwrite existing artwork for ${id} without explicit replacement`)
      pendingWrites.set(`public${path}`, png)
      const record = {
        id, nameEn: university.nameEn, path, width: raster.width, height: raster.height, accent: raster.accent, background: raster.background, monochrome: raster.monochrome,
        bytes: png.length, sha256: pngSha, source: 'user-provided', sourceType: 'user-provided', sourceFile: `Schools/${asset.file}`, originalSha256: sha(bytes), originalType: raster.type,
        license: 'User-provided; licensing not independently verified', licenseUrl: '', artist: 'Project owner-provided institutional artwork',
        credit: `Provided by the project owner for display on this site; ${asset.group} trademarks and logo rights remain with their owners.`,
        restrictions: 'No open-license claim. Trademark and logo rights remain with the institution; use is at the project owner’s direction and does not imply endorsement.',
        modifications: 'Trimmed blank outer margins, sized to fit the local 192px catalog and rasterized to PNG; artwork was not redrawn.',
        sharedGroup: asset.group, sharedWith: asset.ids.filter(other => other !== id), collectedAt: new Date().toISOString(),
      }
      if (unchanged) {
        // Reruns retain the original adoption time and pre-replacement provenance.
      } else if (existing) {
        review.replaced[id] = { previousSource: existing.source, previousSha256: existing.sha256, replacedAt: '2026-11-03', reason: 'Owner-supplied current mark explicitly requested as replacement.' }
        Object.assign(record, { previousSource: existing.source, previousSha256: existing.sha256 })
        const at = downloads.records.indexOf(existing); downloads.records[at] = record
      } else downloads.records.push(record)
      review.userProvided.groups[id] = { file: asset.file, group: asset.group, sharedWith: record.sharedWith, originalSha256: record.originalSha256 }
    }
    console.log(JSON.stringify({ file: asset.file, ids: asset.ids, width: raster.width, height: raster.height, pngSha }))
  }
} finally { await browser.close() }
for (const id of ['gbr-ucl', 'gbr-universityofedinburgh', 'usa-purdueuniversity', 'aus-universityofnewsouthwalesunswsydney']) {
  if (review.excluded[id]) {
    const previous = review.excluded[id]
    review.retiredExclusions[id] = { ...(typeof previous === 'string' ? { reason: previous } : previous), supersededAt: '2026-11-03', supersededBy: 'Owner-supplied reviewed identity mark' }
    delete review.excluded[id]
  }
}
review.reviewedAt = '2026-11-03'
downloads.generatedAt = new Date().toISOString()
// Validate and decode the entire batch before changing any published derivative.
for (const [path, png] of pendingWrites) await writeFile(path, png)
await writeFile('scripts/data/university-branding-downloads.json', JSON.stringify(downloads, null, 2) + '\n')
await writeFile('scripts/data/university-branding-review.json', JSON.stringify(review, null, 2) + '\n')
console.log(JSON.stringify({ adopted: assets.reduce((sum, asset) => sum + asset.ids.length, 0), supported: downloads.records.filter(row => row.path && !review.excluded[row.id]).length, ignored }, null, 2))
