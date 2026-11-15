import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { chromium } from '@playwright/test'
import { spawnSync } from 'node:child_process'

// Pre-render the existing reviewed public-domain geometry. No network or new source data.
const raw = await readFile('src/data/sailingLand.json'), land = JSON.parse(raw)
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
try {
  const page = await browser.newPage()
  await page.route('**/*', route => route.abort())
  const encoded = await page.evaluate(land => {
    const canvas = document.createElement('canvas'); canvas.width = 3072; canvas.height = 1536
    const context = canvas.getContext('2d')
    context.fillStyle = '#e8f0f6'; context.fillRect(0, 0, 3072, 1536)
    context.fillStyle = '#d0dfd7'; context.strokeStyle = '#9eb5a9'; context.lineWidth = 1.4
    for (const polygon of land) {
      context.beginPath()
      for (const ring of polygon) {
        ring.forEach(([longitude, latitude], i) => { const x = (longitude + 180) / 360 * 3072, y = (90 - latitude) / 180 * 1536; if (!i) context.moveTo(x, y); else context.lineTo(x, y) }); context.closePath()
      }
      context.fill('evenodd'); context.stroke()
    }
    context.strokeStyle = '#9fb6ce40'; context.lineWidth = .8
    for (let x = 0; x < 3072; x += 256) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, 1536); context.stroke() }
    for (let y = 0; y < 1536; y += 256) { context.beginPath(); context.moveTo(0, y); context.lineTo(3072, y); context.stroke() }
    return canvas.toDataURL('image/png').split(',')[1]
  }, land)
  const optimized = spawnSync(process.env.FLAMESCION_IMAGE_PYTHON || 'python', ['-c', 'import sys,io; from PIL import Image; im=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert("RGB").quantize(colors=128); im.save(sys.stdout.buffer,format="PNG",optimize=True)'], { input: Buffer.from(encoded, 'base64'), maxBuffer: 8 * 1024 * 1024 })
  if (optimized.error || optimized.status !== 0) throw new Error(`Pillow optimization failed: ${optimized.error ?? optimized.stderr}`)
  const png = optimized.stdout
  await mkdir('src/assets', { recursive: true })
  await writeFile('src/assets/sailing-earth.png', png)
  const manifest = { version: 1, source: 'src/data/sailingLand.json', sourceSha256: createHash('sha256').update(raw).digest('hex'), polygons: land.length, path: 'src/assets/sailing-earth.png', width: 3072, height: 1536, bytes: png.length, sha256: createHash('sha256').update(png).digest('hex'), license: 'Public domain — Natural Earth 1:50m', changes: 'Pre-rendered reviewed coastlines at the same 3072×1536 resolution, quantized to 128 colors; shared local PNG replaces client-side polygon parsing and canvas drawing.' }
  await writeFile('scripts/data/sailing-texture.json', JSON.stringify(manifest, null, 2) + '\n')
  console.log(manifest)
} finally { await browser.close() }
