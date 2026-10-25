import { createServer } from 'vite'
import { build } from 'esbuild'
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { randomBytes } from 'node:crypto'
import { tmpdir } from 'node:os'

// Dedicated loopback service and private persistence. Never proxies to the production site.
const root = process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : tmpdir()
const directory = process.env.FLAMESCION_ACCOUNTS_DEV_DIR || join(root, 'flamescion-accounts-dev')
const port = Number(process.env.FLAMESCION_ACCOUNTS_DEV_PORT || 5175)
await mkdir(directory, { recursive: true })
const file = join(directory, 'private-store.json'), tokenFile = join(directory, 'owner-token.txt')
let state = { counter: 0, entries: {} }
try { state = JSON.parse(await readFile(file, 'utf8')) } catch (e) { if (e.code !== 'ENOENT') throw new Error('隔离账号数据库无法读取；已停止，不会覆盖。') }
let ownerToken
try { ownerToken = (await readFile(tokenFile, 'utf8')).trim() } catch (e) {
  if (e.code !== 'ENOENT') throw e
  ownerToken = randomBytes(32).toString('hex'); await writeFile(tokenFile, ownerToken, { flag: 'wx', mode: 0o600 })
}
let queue = Promise.resolve()
const mutate = work => {
  const result = queue.then(async () => {
    const before = structuredClone(state)
    try { const result = work(); await writeFile(file + '.tmp', JSON.stringify(state), { mode: 0o600 }); await rename(file + '.tmp', file); return result }
    catch (error) { state = before; throw error }
  })
  queue = result.catch(() => {})
  return result
}
const repository = {
  read: async key => { await queue; return structuredClone(state.entries[key] ?? null) },
  write: (key, data, expected) => mutate(() => {
    const previous = state.entries[key]
    if (expected === null ? previous !== undefined : previous?.etag !== expected) return { modified: false }
    const etag = `"local-${++state.counter}"`; state.entries[key] = { data: structuredClone(data), etag }; return { modified: true, etag }
  }),
  delete: key => mutate(() => { delete state.entries[key] }),
}
const apiFile = join(directory, 'isolated-api.mjs')
await build({ entryPoints: ['server/test-plugin.ts'], outfile: apiFile, bundle: true, platform: 'node', format: 'esm', packages: 'external', logLevel: 'silent' })
const { cloudTestPlugin } = await import(pathToFileURL(apiFile).href + `?v=${Date.now()}`)
const server = await createServer({ plugins: [cloudTestPlugin(false, { enabled: true, ownerToken, repository })], server: { host: '127.0.0.1', port, strictPort: true, proxy: { '/api/cloud': { target: 'http://127.0.0.1:1' } } } })
await server.listen()
console.log(`隔离多账号预览：http://127.0.0.1:${port} （选择云端共享后操作，实际仅使用本机独立库）`)
console.log('仅本机所有者初始化令牌（不要发送到聊天／Git）：' + ownerToken)
console.log('密码在网页向导自行设置；此库不会读取／修改生产Kiana或日常浏览器存档。')
console.log('私有本机持久化目录：' + directory)
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { await queue; await server.close(); process.exit(0) })
