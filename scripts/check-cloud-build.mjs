import { build } from 'esbuild'
import { mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import assert from 'node:assert/strict'

const root = process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : tmpdir()
await mkdir(root, { recursive: true })
const temporary = await mkdtemp(join(root, 'flamescion-cloud-build-'))
try {
  await build({ entryPoints: ['netlify/functions/planner.ts'], outfile: join(temporary, 'planner.mjs'), bundle: true, platform: 'node', target: 'node24', format: 'esm', packages: 'external', logLevel: 'warning' })
  const server = await readFile(join(temporary, 'planner.mjs'), 'utf8')
  assert.match(server, /onlyIfMatch/)
  assert.match(server, /onlyIfNew/)
  assert.match(server, /CLOUD_SETUP_TOKEN/)
  assert.doesNotMatch(server, /MemoryRepository|isolated-test-setup/)
  await build({ entryPoints: ['netlify/functions/cpt-refresh.ts'], outfile: join(temporary, 'cpt-refresh.mjs'), bundle: true, platform: 'node', target: 'node24', format: 'esm', packages: 'external', logLevel: 'warning' })
  const scheduled = await readFile(join(temporary, 'cpt-refresh.mjs'), 'utf8')
  assert.match(scheduled, /0 0 \* \* \*/)
  assert.match(scheduled, /context\.deploy\.context !== "production"/)
  assert.match(scheduled, /onlyIfMatch/)
  assert.doesNotMatch(scheduled, /MemoryRepository|isolated-test-setup/)
  const assets = await readdir('dist/assets')
  const client = (await Promise.all(assets.filter(file => file.endsWith('.js')).map(file => readFile(join('dist/assets', file), 'utf8')))).join('\n')
  assert.doesNotMatch(client, /isolated-test-setup-token|test-only-password|pbkdf2Sync|node:crypto|flamescion-cloud-v1|SUPABASE_KEY|mzbnareewrxmvmdcwkbl/)
  assert.doesNotMatch(client, /isolated-account-owner-token|isolated-platform-test-password|Kiana-private-original/)
  assert.equal((await readdir('dist')).some(file => file.endsWith('.json') || file.startsWith('.env')), false)
  console.log('PASS: Netlify function compiles independently, retains atomic write guards, and excludes the test repository.')
  console.log('PASS: static bundle contains no test passwords, cloud database adapter, server crypto or private backup JSON.')
} finally { await rm(temporary, { recursive: true, force: true }) }
