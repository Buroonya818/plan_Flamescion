import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { join } from 'node:path'

const additional = process.argv.includes('--additional'), prefix = additional ? 'additional-' : ''
const review = JSON.parse(await readFile(`scripts/data/university-branding-${prefix}review.json`, 'utf8'))
const rows = JSON.parse(await readFile(`scripts/data/university-branding-${prefix}downloads.json`, 'utf8')).records.filter(row => row.path && !review.excluded[row.id])
const input = additional ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-branding-additional') : 'public/university-logos'
const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
await mkdir('test-results', { recursive: true })
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1320, height: 1000 } })
  await page.route('**/*', route => route.abort())
  for (let at = 0; at < rows.length; at += 24) {
    const tiles = await Promise.all(rows.slice(at, at + 24).map(async row => `<article style="background:${escape(row.background)}"><img src="data:image/png;base64,${(await readFile(join(input, `${row.id}.png`))).toString('base64')}" alt=""><strong>${escape(row.nameEn)}</strong><small>${escape(row.id)}</small><small>${escape(row.license)} · ${escape(row.accent)}</small></article>`))
    await page.setContent(`<style>body{font:12px sans-serif;margin:12px;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}article{height:206px;border:1px solid #aaa;border-radius:6px;padding:8px;display:flex;align-items:center;flex-direction:column;gap:5px;text-align:center;overflow-wrap:anywhere}img{width:146px;height:130px;object-fit:contain;mix-blend-mode:multiply}strong,small{max-width:100%}</style>${tiles.join('')}`)
    await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
    const path = `test-results/branding-${prefix}contact-${Math.floor(at / 24) + 1}.png`
    await page.screenshot({ path, fullPage: true })
    console.log(`${path}: ${at + 1}–${Math.min(at + 24, rows.length)}`)
  }
} finally { await browser.close() }
