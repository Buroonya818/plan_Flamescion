import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from '@playwright/test'

// Offline private inspection; never execute the source pages or publish their imagery.
const final = process.argv.includes('--final'), suffix = final ? 'final' : 'specific'
const inputPath = `scripts/data/university-theme-${suffix}-references.json`
const input = JSON.parse(await readFile(inputPath, 'utf8'))
const directory = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', `flamescion-theme-${suffix}`)
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1000 } })
  await page.route('**/*', route => route.abort())
  const tiles = []
  for (const row of input.records.filter(row => row.filename)) {
    const source = `data:${row.type};base64,${(await readFile(join(directory, row.filename))).toString('base64')}`
    row.candidateColors = await page.evaluate(async source => {
      const image = new Image(); image.src = source; await image.decode()
      const canvas = document.createElement('canvas'), scale = Math.min(1, 900 / Math.max(image.width, image.height))
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale)
      const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data, bins = new Map()
      for (let i = 0; i < data.length; i += 4) {
        const rgb = [data[i], data[i + 1], data[i + 2]]
        if (data[i + 3] < 200 || Math.max(...rgb) - Math.min(...rgb) < 35) continue
        const hex = '#' + rgb.map(value => Math.min(255, Math.round(value / 8) * 8).toString(16).padStart(2, '0')).join('')
        bins.set(hex, (bins.get(hex) ?? 0) + 1)
      }
      return [...bins].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([hex]) => hex)
    }, source)
    tiles.push(`<article><h3>${row.id}</h3><img src="${source}"><p>${row.candidateColors.join(' ')}</p></article>`)
  }
  await page.setContent(`<style>body{font:14px sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:12px}article{border:1px solid #ccc;padding:12px;overflow-wrap:anywhere}img{width:100%;height:220px;object-fit:contain}article:first-child{grid-column:span 3}article:first-child img{height:550px}</style>${tiles.join('')}`)
  await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  await page.screenshot({ path: `test-results/theme-${suffix}-contact.png`, fullPage: true })
  await writeFile(inputPath, JSON.stringify(input, null, 2) + '\n')
} finally { await browser.close() }
