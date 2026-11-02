import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium, expect } from '@playwright/test'
import { returningVisitor } from './returning-visitor.mjs'

const root = process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : process.env.TMPDIR
if (!root) throw new Error('Set TMPDIR to an approved temporary directory.')
await mkdir(root, { recursive: true })
const profile = await mkdtemp(join(root, 'flamescion-pet-preview-'))
const origin = 'http://127.0.0.1:4191', key = 'flamescion.pet.v1'
let server, context
async function start() {
  const child = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4191', '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'] })
  server = child
  await new Promise((resolve, reject) => {
    let text = ''
    const timeout = setTimeout(() => reject(new Error(`Pet preview startup timeout: ${text}`)), 20000)
    const read = chunk => { text += chunk; if (text.replace(/\u001b\[[0-9;]*m/g, '').includes(origin)) { clearTimeout(timeout); resolve() } }
    child.stdout.on('data', read); child.stderr.on('data', read)
    child.once('error', error => { clearTimeout(timeout); reject(error) })
    child.once('exit', code => { clearTimeout(timeout); reject(new Error(`Pet preview exit ${code}`)) })
  })
}
async function stop() {
  if (!server || server.exitCode !== null) return
  const child = server
  await new Promise(resolve => { child.once('exit', resolve); child.kill() })
}
const errors = [], assets = [], network = []
async function openBrowser() {
  context = await chromium.launchPersistentContext(profile, { channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true, viewport: { width: 1000, height: 900 } })
  await returningVisitor(context)
  const page = context.pages()[0]
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(origin)) network.push(request.url())
    if (/\.pmx|Diffuse-.*\.png/.test(request.url())) assets.push(request.url())
  })
  const config = await readFile('netlify.toml', 'utf8')
  const csp = config.match(/Content-Security-Policy = "([^"]+)"/)[1]
  await page.route(`${origin}/`, async route => {
    const response = await route.fetch()
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } })
  })
  await page.goto(origin)
  return page
}
try {
  const builtAssets = await readdir('dist/assets')
  expect(builtAssets.filter(file => file.endsWith('.pmx'))).toHaveLength(1)
  expect(builtAssets.filter(file => /琪亚娜|薪炎|皮肤|q版|blue\.tga|blush/i.test(file))).toEqual([])
  const kianaAssets = await readdir('dist/pet-assets/qkiana')
  expect(kianaAssets.sort()).toEqual(['blue.tga', 'blush.tga', 'body.png', 'eyes.jpg', 'model.pmx', 'skin.jpg'])
  await start()
  let page = await openBrowser()
  await expect(page.getByRole('heading', { name: '选择查看模式', exact: true })).toBeVisible()
  expect(assets).toEqual([])
  await page.getByRole('button', { name: '打开小小舞台', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-motion', 'animated', { timeout: 20000 })
  expect(assets.filter(url => url.endsWith('.pmx'))).toHaveLength(1)
  expect(assets.filter(url => url.endsWith('.png'))).toHaveLength(3)
  await page.getByLabel('偶尔自动互动', { exact: true }).uncheck()
  await page.getByRole('button', { name: '跳支舞', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'dance')
  await page.getByRole('button', { name: '休息一下', exact: true }).click()
  await page.locator('.pet-grip').focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowUp')
  await expect.poll(async () => JSON.parse(await page.evaluate(key => localStorage.getItem(key), key)).open).toBe(true)
  const position = await page.locator('.pet-companion').boundingBox()
  await expect.poll(async () => JSON.parse(await page.evaluate(key => localStorage.getItem(key), key)).position.x).toBeCloseTo(position.x, 0)
  await context.close(); context = null; await stop(); await start()
  page = await openBrowser()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-motion', 'animated', { timeout: 20000 })
  expect((await page.locator('.pet-companion').boundingBox()).x).toBeCloseTo(position.x, 0)
  await page.getByRole('button', { name: '下午茶', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'cake')
  await page.locator('.pet-companion').screenshot({ path: 'test-results/pet-dist.png' })
  await page.getByLabel('选择宠物', { exact: true }).selectOption('qkiana')
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-pet', 'qkiana', { timeout: 20000 })
  await page.getByRole('button', { name: 'HI', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'hi')
  await expect.poll(async () => JSON.parse(await page.evaluate(key => localStorage.getItem(key), key)).id).toBe('qkiana')
  await context.close(); context = null; await stop(); await start()
  page = await openBrowser()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-pet', 'qkiana', { timeout: 20000 })
  await expect(page.getByLabel('偶尔自动互动', { exact: true })).not.toBeChecked()
  for (const action of ['开心', '超开心']) {
    await page.getByRole('button', { name: action, exact: true }).click()
    await expect(page.locator('.pet-canvas')).toHaveAttribute('data-eye-smile', '1.000')
    await expect(page.locator('.pet-canvas')).toHaveAttribute('data-blink', '0.000')
    await expect(page.locator('.pet-canvas')).toHaveAttribute('data-soft-smile', '0.000')
  }
  await page.getByRole('button', { name: '坐下', exact: true }).click()
  await expect.poll(() => page.locator('.pet-canvas').getAttribute('data-lift').then(Number)).toBeLessThan(-.25)
  await page.locator('.pet-companion').screenshot({ path: 'test-results/kiana-dist-sit.png' })
  await page.getByRole('button', { name: '站起来', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'idle')
  await page.getByRole('button', { name: '收起小小舞台', exact: true }).click()
  await page.locator('.pet-opener').focus(); await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown')
  await expect.poll(async () => JSON.parse(await page.evaluate(key => localStorage.getItem(key), key)).dockY).toBe(28)
  await expect.poll(async () => JSON.parse(await page.evaluate(key => localStorage.getItem(key), key)).open).toBe(false)
  await page.reload(); await expect(page.locator('.pet-companion')).toHaveCount(0)
  expect((await page.locator('.pet-opener').boundingBox()).y).toBeCloseTo(28, 0)
  await context.close(); context = null; await stop(); await start(); page = await openBrowser()
  await expect(page.locator('.pet-companion')).toHaveCount(0)
  expect((await page.locator('.pet-opener').boundingBox()).y).toBeCloseTo(28, 0)
  expect(errors).toEqual([]); expect(network).toEqual([])
  console.log('PASS: final dist/CSP, lazy Focalors, bundled Kiana with six assets, and open/position/selection/auto/dock preferences across server/browser restarts. No production requests.')
} finally {
  await context?.close(); await stop(); await rm(profile, { recursive: true, force: true })
}
