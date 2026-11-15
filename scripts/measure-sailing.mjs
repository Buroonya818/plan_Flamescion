import { spawn } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { chromium, expect } from '@playwright/test'
import { performance } from 'node:perf_hooks'

const origin = 'http://127.0.0.1:4183', { version } = JSON.parse(await readFile('package.json', 'utf8'))
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4183', '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'] })
let browser
try {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Sailing preview failed to start')), 20000)
    server.stdout.on('data', chunk => { if (String(chunk).replace(/\x1b\[[0-?]*[ -/]*[@-~]/g, '').includes(origin)) { clearTimeout(timer); resolve() } })
    server.once('error', reject); server.once('exit', code => { clearTimeout(timer); reject(new Error(`Preview exited ${code}`)) })
  })
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1080 } }), page = await context.newPage(), errors = []
  await context.addInitScript(version => { localStorage.setItem('flamescion.release.seen.v1', version); localStorage.setItem('flamescion.sailing.origin.v1', JSON.stringify({ version: 1, cityId: '1816670' })) }, version)
  await page.route('**/*', route => { const url = new URL(route.request().url()); return url.origin !== origin || url.pathname.startsWith('/api/') || !['GET', 'HEAD'].includes(route.request().method()) ? route.abort() : route.continue() })
  page.on('pageerror', error => errors.push(error.message))
  const cdp = await context.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await page.goto(origin); await page.getByRole('button', { name: /^管理员模式/ }).click()
  await page.getByLabel('管理员密码', { exact: true }).fill('isolated-sailing-only'); await page.getByLabel('确认密码', { exact: true }).fill('isolated-sailing-only'); await page.getByRole('button', { name: '设置并进入', exact: true }).click()
  await expect(page.getByRole('button', { name: '启航地图', exact: true })).toBeVisible()
  const archive = await page.evaluate(() => localStorage.getItem('flamescion.applications.v1'))
  const resources = async () => page.evaluate(() => performance.getEntriesByType('resource').map(r => new URL(r.name).pathname))
  const before = new Set(await resources()), start = performance.now()
  await page.getByRole('button', { name: '启航地图', exact: true }).click()
  const dialog = page.locator('.sailing-modal')
  try { await expect(dialog.locator('.sailing-overview')).toBeVisible() }
  catch (failure) {
    const diagnostic = await page.evaluate(() => ({ dialogs: [...document.querySelectorAll('dialog')].map(element => ({ className: element.className, text: element.innerText })), resources: performance.getEntriesByType('resource').map(entry => ({ name: new URL(entry.name).pathname, duration: entry.duration })), ready: document.readyState }))
    await page.screenshot({ path: 'test-results/260-sailing-timeout.png' })
    await writeFile('test-results/260-sailing-timeout.json', JSON.stringify({ ...diagnostic, errors }, null, 2))
    console.error(JSON.stringify({ dialogs: diagnostic.dialogs, errors, diagnostic: 'test-results/260-sailing-timeout.json' }))
    throw failure
  }
  await dialog.getByRole('radio', { name: '全部计划', exact: true }).check()
  await expect(dialog.locator('.sailing-route-list li').first()).toBeVisible()
  const overviewMs = Math.round(performance.now() - start), loaded = (await resources()).filter(path => !before.has(path))
  expect(loaded.filter(path => /SailingGlobe/.test(path))).toEqual([])
  await dialog.screenshot({ path: 'test-results/260-map-dist-desktop.png' })
  const switched = performance.now(); await dialog.locator('[data-view="globe"]').click()
  const globe = dialog.locator('.sailing-globe'); await expect(globe.locator('canvas')).toBeVisible(); await globe.scrollIntoViewIfNeeded(); await expect(globe).toHaveAttribute('data-idle', 'true')
  const globeMs = Math.round(performance.now() - switched), frames = await globe.getAttribute('data-render-count')
  await page.waitForTimeout(600); expect(await globe.getAttribute('data-render-count')).toBe(frames)
  expect(await page.evaluate(() => localStorage.getItem('flamescion.applications.v1'))).toBe(archive)
  expect(errors).toEqual([])
  const chunks = await Promise.all(loaded.filter(path => path.endsWith('.js')).map(async path => { const bytes = await readFile(`dist${path}`); return { path, bytes: bytes.length, gzip: gzipSync(bytes).length } }))
  const result = { note: 'One cold loopback dist run, CPU 4x, no network throttle, no production API. Includes browser automation overhead; not a public-network SLA.', overviewMs, optionalGlobeMs: globeMs, overviewScripts: chunks, overviewGzipBytes: chunks.reduce((sum, row) => sum + row.gzip, 0), idleAdditionalFrames600ms: 0, errors }
  await writeFile('test-results/260-sailing-measurement.json', JSON.stringify(result, null, 2)); console.log(JSON.stringify(result, null, 2))
} finally { await browser?.close(); server.kill() }
