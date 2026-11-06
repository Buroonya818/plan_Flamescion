import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir, mkdir } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'
import { returningVisitor } from '../../scripts/returning-visitor.mjs'

// Read-only production check: no real login, no write API and no private signer records.
const origin = 'https://kiana-planflamescion-applymaster.netlify.app'
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
async function get(path) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(origin + path, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(120000) })
      const bytes = Buffer.from(await response.arrayBuffer())
      return { status: response.status, headers: response.headers, bytes, json: () => JSON.parse(bytes.toString()), text: () => bytes.toString() }
    } catch (error) { if (attempt === 2) throw new Error(`Read-only transport failed: ${path}`, { cause: error }) }
  }
}
const config = await readFile('netlify.toml', 'utf8'), csp = config.match(/Content-Security-Policy\s*=\s*"([^"]+)"/)[1]
for (const path of ['/', '/10043', '/10043/']) {
  const result = await get(path)
  assert.equal(result.status, 200); assert.equal(result.headers.get('content-security-policy'), csp)
  assert.equal(result.headers.get('x-content-type-options'), 'nosniff'); assert.equal(result.headers.get('x-frame-options'), 'DENY')
  assert.equal(result.headers.get('referrer-policy'), 'no-referrer')
  assert(result.text().includes('id="root"'))
}
const assets = (await readdir('dist/assets')).filter(file => /\.(?:js|mjs|css)$/.test(file))
for (const file of assets) {
  const response = await get('/assets/' + file); assert.equal(response.status, 200)
  assert.equal(sha(response.bytes), sha(await readFile('dist/assets/' + file)), `Static asset mismatch: ${file}`)
}
const status = await get('/api/temp-10043?action=status')
assert.equal(status.status, 200); assert.equal(status.json().enabled, true)
assert.deepEqual(Object.keys(status.json()).sort(), ['enabled', 'publication'])
assert.match(status.headers.get('cache-control'), /no-store/)
for (const action of ['admin', 'list-signatures', 'list-suggestions', 'export-manifest']) {
  const response = await get('/api/temp-10043?action=' + action)
  assert.equal(response.status, 401); assert.deepEqual(Object.keys(response.json()), ['error'])
  assert.match(response.headers.get('cache-control'), /no-store/)
}
const account = await get('/api/cloud?action=account-status')
assert.equal(account.status, 200); assert.equal(account.json().enabled, true); assert.equal(account.json().initialized, true); assert.equal(account.json().account, null)
for (const action of ['data', 'operator-users', 'operator-feedback', 'operator-news', 'operator-announcements']) assert.equal((await get('/api/cloud?action=' + action)).status, 401)
for (const file of ['上书.pdf', '上书.docx', '学院与专业大全.docx']) assert.equal((await get('/_temp_10043/' + encodeURIComponent(file))).status, 404)

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
const errors = [], writes = [], external = [], violations = []
try {
  const context = await browser.newContext({ viewport: { width: 320, height: 900 } })
  await returningVisitor(context)
  await context.addInitScript(() => document.addEventListener('securitypolicyviolation', event => { window.__petitionCsp ??= []; window.__petitionCsp.push(event.violatedDirective) }))
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const request = route.request()
    if (!['GET', 'HEAD'].includes(request.method())) { writes.push(request.method()); return route.abort() }
    if (/^https?:/.test(request.url()) && new URL(request.url()).origin !== origin) { external.push(request.url()); return route.abort() }
    return route.continue()
  })
  await page.goto(origin + '/10043/', { timeout: 120000 })
  await expect(page.getByRole('heading', { name: '参与声明与个人资料说明 / Participation and privacy notice' })).toBeVisible()
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await mkdir('test-results/temp-10043-live', { recursive: true })
  await page.screenshot({ path: 'test-results/temp-10043-live/notice-320.png', fullPage: true })
  violations.push(...await page.evaluate(() => window.__petitionCsp ?? []))
  await page.goto(origin + '/10043?admin=1', { timeout: 120000 })
  await expect(page.getByRole('heading', { name: '需要平台admin登录 / Platform admin required' })).toBeVisible()
  await page.goto(origin, { timeout: 120000 })
  await expect(page.getByRole('heading', { name: '账号登录', exact: true })).toBeVisible()
  const link = page.getByRole('link', { name: '联名上书 / Joint petition', exact: true })
  await expect(link).toBeVisible(); assert.equal(await link.getAttribute('href'), '/10043')
  violations.push(...await page.evaluate(() => window.__petitionCsp ?? []))
  assert.deepEqual(errors, []); assert.deepEqual(writes, []); assert.deepEqual(external, []); assert.deepEqual(violations, [])
  console.log(JSON.stringify({ production: origin, staticAssetsMatchDist: assets.length, currentCspUnchanged: true, temporaryCollectionEnabled: true, publicationPresent: !!status.json().publication, anonymousAdminDenied: true, originalAccountSystemPreserved: true, originalDocumentsPubliclyAccessible: false, narrowNoticeAndLoginEntry: true, pageErrors: 0, writes: 0, externalRequests: 0, cspViolations: 0 }))
} finally { await browser.close() }
