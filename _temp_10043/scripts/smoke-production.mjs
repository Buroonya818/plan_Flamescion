import { build } from 'esbuild'
import { chromium } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'
import { createServer } from 'node:http'
import { mkdir, mkdtemp, readFile, symlink, writeFile } from 'node:fs/promises'
import { join, resolve, extname } from 'node:path'
import { pathToFileURL } from 'node:url'

// Actual dist + actual CSP + separate file-backed fixture stores; never contacts Netlify.
const temporaryRoot = join(process.env.LOCALAPPDATA, 'Temp', 'opencode')
const directory = await mkdtemp(join(temporaryRoot, 'flamescion-temp-10043-smoke-'))
await symlink(resolve('node_modules'), join(directory, 'node_modules'), 'junction')
const modulePath = join(directory, 'runtime.mjs')
await build({ entryPoints: ['_temp_10043/server/production-testing.ts'], outfile: modulePath, bundle: true, platform: 'node', target: 'node24', format: 'esm', packages: 'external', logLevel: 'silent' })
const { isolatedRuntime } = await import(pathToFileURL(modulePath).href)
const origin = 'http://127.0.0.1:5185', dist = resolve('dist'), output = 'test-results/temp-10043-production'
await mkdir(output, { recursive: true })
const config = await readFile('netlify.toml', 'utf8'), csp = config.match(/Content-Security-Policy\s*=\s*"([^"]+)"/)?.[1]
if (!csp || !config.includes('from = "/10043"') || !config.includes('from = "/10043/"')) throw new Error('Missing production CSP or exact temporary routes')
let runtime, server, browser
async function start() {
  runtime = await isolatedRuntime(directory, origin, 1000)
  server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, origin)
      if (url.pathname === '/api/cloud' || url.pathname === '/api/temp-10043') {
        const chunks = []; for await (const chunk of req) chunks.push(Buffer.from(chunk))
        const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) })
        const response = await runtime.request(request)
        res.statusCode = response.status
        for (const [name, value] of response.headers) if (name !== 'set-cookie') res.setHeader(name, value)
        if (response.headers.getSetCookie().length) res.setHeader('set-cookie', response.headers.getSetCookie().map(cookie => cookie.replace(/;\s*Secure\b/gi, '')))
        res.end(Buffer.from(await response.arrayBuffer())); return
      }
      const relative = ['/', '/10043', '/10043/'].includes(url.pathname) ? '/index.html' : decodeURIComponent(url.pathname)
      const file = resolve(dist, '.' + relative)
      if (!file.startsWith(dist + '\\') && !file.startsWith(dist + '/')) { res.statusCode = 403; res.end(); return }
      const bytes = await readFile(file), type = { '.html': 'text/html;charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' }[extname(file)] || 'application/octet-stream'
      res.setHeader('Content-Type', type); res.setHeader('Content-Security-Policy', csp); res.setHeader('X-Content-Type-Options', 'nosniff'); res.end(bytes)
    } catch { res.statusCode = 404; res.end('Not found') }
  })
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(5185, '127.0.0.1', resolve) })
}
async function stop() { if (browser) { await browser.close(); browser = undefined }; if (server) { await new Promise(resolve => server.close(resolve)); server = undefined } }
async function login(page) { const response = await page.request.post(origin + '/api/cloud?action=account-login', { headers: { origin }, data: { username: 'admin', password: 'isolated-temp-platform-password' } }); if (response.status() !== 200) throw new Error('Isolated admin login failed') }
const metrics = []
try {
  await start()
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1080 } }), page = await context.newPage(), errors = [], external = [], cspViolations = []
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', event => { window.__petitionCsp ??= []; window.__petitionCsp.push({ directive: event.violatedDirective, blocked: event.blockedURI }) }))
  page.on('pageerror', error => errors.push(error.message)); page.on('request', request => { if (/^https?:/.test(request.url()) && !request.url().startsWith(origin)) external.push(request.url()) })
  await page.goto(origin + '/10043/'); await page.getByRole('button', { name: '我已阅读并同意，查看上书 / Agree & read', exact: true }).click()
  await page.getByRole('button', { name: '仅同意本版本 / Blue', exact: true }).waitFor({ state: 'visible' })
  await page.waitForFunction(() => !document.querySelector('.t10043-blue')?.disabled, { timeout: 30000 })
  if (await page.locator('.t10043-reader canvas').count() !== 3) throw new Error('Actual production PDF rendering failed')
  cspViolations.push(...await page.evaluate(() => window.__petitionCsp ?? []))
  await login(page); await page.goto(origin + '/10043?admin=1')
  await page.getByRole('button', { name: '生成有效签名快照 / Snapshot', exact: true }).click()
  await page.getByRole('button', { name: '下载本卷签名PDF / Download volume', exact: true }).waitFor({ state: 'visible' })
  if (await page.locator('.t10043-export select option').count() !== 4) throw new Error('1000 signatures must produce four 250-person volumes')
  for (let volume = 0; volume < 4; volume++) {
    await page.locator('.t10043-export select').selectOption(String(volume))
    const started = performance.now(), downloading = page.waitForEvent('download', { timeout: 60000 })
    await page.getByRole('button', { name: '下载本卷签名PDF / Download volume', exact: true }).click()
    const file = await downloading, path = join(output, `volume-${volume + 1}.pdf`); await file.saveAs(path)
    const bytes = await readFile(path), doc = await PDFDocument.load(bytes)
    if (doc.getPageCount() !== 35) throw new Error('Each 250-person volume must have original 3 + signature 32 pages')
    metrics.push({ volume: volume + 1, signatures: 250, pages: doc.getPageCount(), bytes: bytes.length, milliseconds: Math.round(performance.now() - started) })
    await page.waitForFunction(() => ![...document.querySelectorAll('button')].find(button => button.textContent.includes('Download volume'))?.disabled)
  }
  await page.screenshot({ path: join(output, 'admin-1000.png'), fullPage: true })
  cspViolations.push(...await page.evaluate(() => window.__petitionCsp ?? []))
  if (errors.length || external.length || cspViolations.length) throw new Error(JSON.stringify({ errors, external, cspViolations }))
  const before = await readFile(join(directory, 'petition.json'), 'utf8')
  if (before.includes('Audit Person') || before.includes('data:image/png')) throw new Error('Plaintext identity or signature persisted in fixture storage')
  await stop(); await start()
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
  const returning = await browser.newPage(); await login(returning)
  const persisted = await returning.request.get(origin + '/api/temp-10043?action=export-manifest')
  if ((await persisted.json()).keys.length !== 1000) throw new Error('Records did not survive service AND browser restart')
  const after = await readFile(join(directory, 'petition.json'), 'utf8')
  if (before !== after) throw new Error('Read after restart mutated the encrypted petition store')
  await writeFile(join(output, 'metrics.json'), JSON.stringify({ signatures: 1000, volumes: metrics, realProductionCspViolations: 0, pageErrors: 0, externalRequests: 0, serviceAndBrowserRestart: true, encryptedBytesUnchangedOnRead: true }, null, 2))
  console.log(JSON.stringify({ signatures: 1000, volumes: metrics, realProductionCspViolations: 0, pageErrors: 0, externalRequests: 0, serviceAndBrowserRestart: true, encryptedBytesUnchangedOnRead: true }))
} finally { await stop() }
