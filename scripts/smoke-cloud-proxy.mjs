import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'
import { request as httpRequest } from 'node:http'

const root = process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : tmpdir()
await mkdir(root, { recursive: true })
const directory = await mkdtemp(join(root, 'flamescion-proxy-'))
const previous = process.env.FLAMESCION_CLOUD_URL
let remote, local
try {
  const file = join(directory, 'test-api.mjs')
  await build({ entryPoints: ['server/test-plugin.ts'], outfile: file, bundle: true, platform: 'node', format: 'esm', packages: 'external', logLevel: 'silent' })
  const { cloudTestPlugin } = await import(pathToFileURL(file).href)
  remote = await createServer({ root: directory, configFile: false, plugins: [cloudTestPlugin(true)], server: { host: '127.0.0.1', port: 0 } })
  await remote.listen()
  const remoteUrl = `http://127.0.0.1:${remote.httpServer.address().port}`
  process.env.FLAMESCION_CLOUD_URL = remoteUrl
  local = await createServer({ mode: 'test', server: { host: '127.0.0.1', port: 0 } })
  await local.listen()
  const localUrl = `http://127.0.0.1:${local.httpServer.address().port}`
  // Drain every HTTP response before shutting down the servers; avoid Node 24 undici's paused-parser shutdown assertion.
  const request = (action, body, cookie = '') => new Promise((resolve, reject) => {
    const req = httpRequest(`${localUrl}/api/cloud?action=${action}`, { method: body ? 'POST' : 'GET', headers: { origin: localUrl, 'content-type': 'application/json', cookie } }, res => {
      const chunks = []
      res.on('data', chunk => chunks.push(chunk))
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, json: async () => JSON.parse(Buffer.concat(chunks).toString()) }))
      res.on('error', reject)
    })
    req.on('error', reject)
    req.setTimeout(15000, () => req.destroy(new Error('proxy request timed out')))
    req.end(body ? JSON.stringify(body) : undefined)
  })
  assert.equal((await (await request('status')).json()).initialized, false)
  // Valid sample dataset comes from the actual frontend domain module, never a personal backup.
  const domain = await local.ssrLoadModule('/src/lib/domain.ts')
  const initialized = await request('bootstrap', { setupToken: 'isolated-test-setup-token-not-production-0001', password: 'proxy-test-password', data: domain.createInitialData(), publicReadConfirmed: true })
  assert.equal(initialized.status, 201)
  const setCookie = initialized.headers['set-cookie'][0]
  assert.match(setCookie, /HttpOnly/)
  assert.match(setCookie, /SameSite=Strict/)
  assert.doesNotMatch(setCookie, /;\s*Secure/)
  const cookie = setCookie.split(';')[0]
  assert.equal((await (await request('status', undefined, cookie)).json()).authenticated, true)
  const downgraded = await request('switch-to-detail', {}, cookie)
  assert.equal(downgraded.status, 200)
  assert.equal(downgraded.headers['set-cookie'].length, 2)
  assert.match(downgraded.headers['set-cookie'][0], /Max-Age=0/)
  const viewerCookie = downgraded.headers['set-cookie'][1].split(';')[0]
  assert.doesNotMatch(downgraded.headers['set-cookie'][1], /;\s*Secure/)
  assert.equal((await request('data', undefined, viewerCookie)).status, 200)
  assert.equal((await (await request('status', undefined, cookie)).json()).authenticated, false)
  assert.equal((await request('detail-logout', {}, viewerCookie)).status, 200)
  const restricted = await request('data', undefined, viewerCookie)
  assert.equal(restricted.status, 200)
  const publicView = await restricted.json()
  assert.equal(publicView.detailVisibility.restricted, true)
  assert.deepEqual(publicView.detailVisibility.hiddenFields, ['school', 'program', 'difficulty', 'priority', 'money', 'notes', 'preparation'])
  assert.equal(publicView.data.programs[0].school, '—')
  assert.equal(publicView.data.programs[0].nameZh, '—')
  assert.equal(publicView.data.programs[0].stages.fee.money, null)
  assert.equal(publicView.data.programs[0].stages.deposit.money, null)
  console.log('PASS: real loopback proxy rewrites Origin, carries separate downgrade cookies, revokes administrator access and returns only redacted details after viewer logout against an isolated backend.')
} finally {
  if (previous === undefined) delete process.env.FLAMESCION_CLOUD_URL
  else process.env.FLAMESCION_CLOUD_URL = previous
  if (local) await local.close()
  if (remote) await remote.close()
  await rm(directory, { recursive: true, force: true })
}
