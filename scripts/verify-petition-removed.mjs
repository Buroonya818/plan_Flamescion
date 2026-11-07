import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { returningVisitor } from './returning-visitor.mjs'

// Anonymous GET-only verification; never reads the old petition store or signs in.
const origin = 'https://kiana-planflamescion-applymaster.netlify.app'
const sha = value => createHash('sha256').update(value).digest('hex')
async function get(path) {
  for (let attempt = 0; ; attempt++) {
    try { const response = await fetch(origin + path, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(120000) }); return { response, bytes: Buffer.from(await response.arrayBuffer()) } }
    catch (error) { if (attempt === 2) throw new Error('Transport failure: ' + path, { cause: error }) }
  }
}
const csp = (await readFile('netlify.toml', 'utf8')).match(/Content-Security-Policy\s*=\s*"([^"]+)"/)[1]
for (const path of ['/10043', '/10043/', '/api/temp-10043', '/api/temp-10043?action=admin', '/.netlify/functions/temp-10043']) {
  const { response } = await get(path)
  assert.ok([404, 410].includes(response.status), `${path} must be offline, not ${response.status}`)
}
const root = await get('/')
assert.equal(root.response.status, 200)
assert.equal(root.response.headers.get('content-security-policy'), csp)
const assets = (await readdir('dist/assets')).filter(name => /\.(js|mjs|css)$/.test(name))
assert.ok(assets.length > 0)
assert.ok(!assets.some(name => /pdf\.worker|exportPdf|^Page-/.test(name)))
for (const name of assets) {
  const { response, bytes } = await get('/assets/' + name)
  assert.equal(response.status, 200, name)
  assert.equal(sha(bytes), sha(await readFile('dist/assets/' + name)), name)
}
const account = await get('/api/cloud?action=account-status'), status = JSON.parse(account.bytes)
assert.equal(account.response.status, 200)
assert.equal(status.enabled, true); assert.equal(status.initialized, true); assert.equal(status.account, null)
for (const action of ['data', 'operator-users', 'operator-feedback', 'operator-news', 'operator-announcements']) assert.equal((await get('/api/cloud?action=' + action)).response.status, 401)
for (const file of ['上书.pdf', '上书.docx', '学院与专业大全.docx']) assert.equal((await get('/' + encodeURIComponent(file))).response.status, 404)
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
const errors = [], writes = [], external = []
try {
  const context = await browser.newContext({ viewport: { width: 320, height: 900 } })
  await returningVisitor(context)
  const page = await context.newPage()
  await page.addInitScript(() => { window.__removalCsp = []; document.addEventListener('securitypolicyviolation', event => window.__removalCsp.push(event.violatedDirective)) })
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => { if (!['GET', 'HEAD'].includes(request.method())) writes.push(request.method()); if (/^https?:/.test(request.url()) && !request.url().startsWith(origin)) external.push(request.url()) })
  await page.goto(origin, { waitUntil: 'networkidle', timeout: 120000 })
  await page.getByRole('button', { name: '登录账号', exact: true }).waitFor()
  assert.equal(await page.locator('a[href*="10043"]').count(), 0)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  assert.deepEqual(await page.evaluate(() => window.__removalCsp), [])
  await mkdir('test-results/petition-removal', { recursive: true })
  await page.screenshot({ path: 'test-results/petition-removal/live-320.png', fullPage: true })
} finally { await browser.close() }
assert.deepEqual(errors, []); assert.deepEqual(writes, []); assert.deepEqual(external, [])
const result = { offlineRoutesAndApi: true, matchedCodeAssets: assets.length, originalCspAndAccountProtection: true, pageErrors: 0, cspViolations: 0, externalRequests: 0, productionWrites: 0, oldCloudDataReadOrDeleted: false }
await writeFile('test-results/petition-removal/result.json', JSON.stringify(result, null, 2))
console.log(JSON.stringify(result))
