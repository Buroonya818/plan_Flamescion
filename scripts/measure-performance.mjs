// Reproducible local production-build measurements, never a real account or production API.
import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { chromium } from '@playwright/test'
import { performance } from 'node:perf_hooks'

const origin = 'http://127.0.0.1:4182'
const { version } = JSON.parse(await readFile('package.json', 'utf8'))
const preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4182', '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
let browser
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Local preview did not start')), 20000)
    preview.stdout.on('data', chunk => { if (String(chunk).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').includes(origin)) { clearTimeout(timeout); resolve() } })
    preview.once('error', reject)
    preview.once('exit', code => { clearTimeout(timeout); reject(new Error(`Local preview exited: ${code}`)) })
  })
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' })
  const runs = []
  for (let run = 0; run < 3; run++) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1080 } })
    await context.addInitScript(version => localStorage.setItem('flamescion.release.seen.v1', version), version)
    const page = await context.newPage(), flags = [], errors = []
    await page.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.startsWith('/api/') || !['GET', 'HEAD'].includes(route.request().method())) return route.abort()
      if (url.pathname.startsWith('/flags/')) flags.push(url.pathname)
      return route.continue()
    })
    page.on('pageerror', error => errors.push(error.message))
    const cdp = await context.newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    const start = performance.now()
    await page.goto(origin)
    await page.getByRole('button', { name: /^管理员模式/ }).waitFor()
    const startupMs = performance.now() - start
    const initialScripts = await page.evaluate(() => performance.getEntriesByType('resource').filter(r => new URL(r.name).pathname.endsWith('.js')).map(r => new URL(r.name).pathname))
    await page.getByRole('button', { name: /^管理员模式/ }).click()
    await page.getByLabel('管理员密码', { exact: true }).fill('isolated-performance-only-password')
    await page.getByLabel('确认密码', { exact: true }).fill('isolated-performance-only-password')
    await page.getByRole('button', { name: '设置并进入', exact: true }).click()
    await page.getByRole('button', { name: '院校知识库', exact: true }).waitFor()
    const click = performance.now()
    await page.getByRole('button', { name: '院校知识库', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: '院校知识库', exact: true })
    await dialog.locator('.university-card').first().waitFor()
    const knowledgeMs = performance.now() - click
    const open = performance.now()
    await dialog.locator('.destination-trigger').click()
    await page.waitForFunction(() => {
      const images = [...document.querySelectorAll('.destination-options img')]
      return images.length === 26 && images.every(img => img.complete && img.naturalWidth > 0)
    })
    const flagsMs = performance.now() - open
    const flagImages = await dialog.locator('.destination-options img').evaluateAll(imgs => imgs.map(img => ({ inline: img.src.startsWith('data:'), complete: img.complete && img.naturalWidth > 0 })))
    runs.push({ startupMs: Math.round(startupMs), knowledgeMs: Math.round(knowledgeMs), flagsMs: Math.round(flagsMs), flagRequests: [...new Set(flags)].length, inlineFlags: flagImages.filter(i => i.inline).length, initialScripts, errors })
    await context.close()
  }
  const resources = await Promise.all(runs[0].initialScripts.map(async path => { const bytes = await readFile(`dist${path}`); return { path, bytes: bytes.length, gzipBytes: gzipSync(bytes).length } }))
  const median = key => runs.map(r => r[key]).sort((a, b) => a - b)[1]
  console.log(JSON.stringify({ note: 'Loopback dist, cold browser contexts, CPU 4x slowdown, no network throttle or production API; includes browser automation overhead, not a public-network SLA.', initialResources: resources, initialRawBytes: resources.reduce((n, r) => n + r.bytes, 0), initialGzipBytes: resources.reduce((n, r) => n + r.gzipBytes, 0), median: { startupMs: median('startupMs'), knowledgeMs: median('knowledgeMs'), flagsMs: median('flagsMs') }, runs }, null, 2))
} finally {
  await browser?.close()
  preview.kill()
}
