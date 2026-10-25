import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EventEmitter } from 'node:events'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { checkNodeVersion, ensureDependencies, isApplicationHtml, launchSite, probeSite, PROJECT_ROOT, SITE_URL, waitForSite } from './start-site.mjs'

const html = '<title>Flamescion · 留学申请规划</title><div id="root"></div>'
const quiet = () => {}
class FakeServer extends EventEmitter {
  exitCode = null
  signalCode = null
  killed = false
  kill() { this.killed = true; this.exitCode = 0; return true }
}

async function serve(t, handler) {
  const server = createServer(handler)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)) })
  return `http://127.0.0.1:${server.address().port}`
}

test('只接受匹配的应用标题及 root 入口', () => {
  assert.equal(isApplicationHtml(html), true)
  assert.equal(isApplicationHtml('<title>其他网站</title><div id="root"></div>'), false)
  assert.equal(isApplicationHtml('<p>Flamescion · 留学申请规划</p>'), false)
  assert.equal(SITE_URL, 'http://127.0.0.1:5173')
})

test('Node 最低版本检查，不修改用户运行环境', () => {
  for (const value of ['22.12.0','24.21.0','26.0.0']) assert.doesNotThrow(() => checkNodeVersion(value))
  for (const value of ['20.19.0','22.11.9','18.0.0']) assert.throws(() => checkNodeVersion(value), /22.12/)
})

test('已有正确服务可识别', async t => {
  const url = await serve(t, (_req, res) => res.end(html))
  assert.equal(await probeSite(url), 'ready')
})

test('无关服务及重定向均不作为本应用，也不跟随外部重定向', async t => {
  const url = await serve(t, (_req, res) => res.end('another site'))
  assert.equal(await probeSite(url), 'busy')
  const redirect = await serve(t, (_req, res) => {res.writeHead(302, {Location:'http://example.invalid'});res.end()})
  assert.equal(await probeSite(redirect), 'busy')
})

test('已有应用直接打开原地址，不检查安装或重复启动', async () => {
  const calls = []
  const result = await launchSite({probe:async ()=>'ready',ensure:async()=>calls.push('ensure'),start:()=>calls.push('start'),open:async url=>calls.push(url),log:quiet})
  assert.deepEqual(calls, [SITE_URL])
  assert.equal(result.server, null)
  assert.equal(result.reused, true)
})

test('端口属于其他服务则停止，不开浏览器或启动新进程', async () => {
  const calls = []
  await assert.rejects(launchSite({probe:async()=>'busy',ensure:async()=>calls.push('ensure'),start:()=>calls.push('start'),open:async()=>calls.push('open'),log:quiet}), /其他服务占用/)
  assert.deepEqual(calls, [])
})

test('依赖安装失败不会启动或打开浏览器', async () => {
  const calls = []
  await assert.rejects(launchSite({probe:async()=>'offline',ensure:async()=>{throw new Error('install failed')},start:()=>calls.push('start'),open:async()=>calls.push('open'),log:quiet}), /install failed/)
  assert.deepEqual(calls, [])
})

test('冷启动先检查依赖、等待就绪，最后打开浏览器', async () => {
  const calls = []
  const statuses = ['offline','offline','ready']
  const server = new FakeServer()
  const result = await launchSite({probe:async()=>{const value=statuses.shift();calls.push(value);return value},ensure:async()=>calls.push('ensure'),start:()=>{calls.push('start');return server},open:async()=>calls.push('open'),log:quiet})
  assert.deepEqual(calls, ['offline','ensure','start','offline','ready','open'])
  assert.equal(result.server, server)
  assert.equal(result.reused, false)
})

test('就绪超时仅停止本次创建的服务，不打开浏览器', async () => {
  const server = new FakeServer()
  let opened = false
  await assert.rejects(launchSite({probe:async()=>'offline',ensure:async()=>{},start:()=>server,open:async()=>{opened=true},log:quiet,timeoutMs:1}), /超时/)
  assert.equal(server.killed, true)
  assert.equal(opened, false)
})

test('服务提前退出及创建进程失败不假报就绪', async () => {
  const exited = new FakeServer()
  exited.exitCode = 1
  await assert.rejects(waitForSite({probe:async()=>'offline',server:exited}), /提前退出/)
  const broken = new FakeServer()
  await assert.rejects(waitForSite({probe:async()=>{broken.emit('error',new Error('spawn failed'));return 'offline'},server:broken}), /spawn failed/)
})

test('无法自动打开浏览器时保留服务并提示手动地址', async () => {
  const messages = []
  const result = await launchSite({probe:async()=>'ready',open:async()=>{throw new Error('no browser')},log:value=>messages.push(value)})
  assert.equal(result.reused, true)
  assert.ok(messages.some(message=>message.includes('请手动访问') && message.includes(SITE_URL)))
})

test('已有依赖不会重复 npm install，路径含空格可正常定位项目', async () => {
  const messages = []
  await ensureDependencies(PROJECT_ROOT, value=>messages.push(value))
  assert.deepEqual(messages, [])
})

test('隔离端口真实启动 Vite 并在 HTTP 就绪后触发浏览器回调', {timeout:30000}, async t => {
  const root = process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA,'Temp','opencode') : tmpdir()
  await mkdir(root,{recursive:true})
  const cacheDir = await mkdtemp(join(root,'flamescion 启动测试-'))
  let child
  t.after(async()=>{
    if(child && child.exitCode===null && !child.signalCode){const exited=once(child,'exit');child.kill();await exited}
    await rm(cacheDir,{recursive:true,force:true})
  })
  const reservation = createServer()
  reservation.listen(0,'127.0.0.1')
  await once(reservation,'listening')
  const port = reservation.address().port
  await new Promise(resolve=>reservation.close(resolve))
  const url = `http://127.0.0.1:${port}`
  const entry = pathToFileURL(join(PROJECT_ROOT,'node_modules/vite/dist/node/index.js')).href
  const code = `import {createServer} from ${JSON.stringify(entry)}; const server=await createServer({root:${JSON.stringify(PROJECT_ROOT)},cacheDir:${JSON.stringify(cacheDir)},server:{host:'127.0.0.1',port:${port},strictPort:true}}); await server.listen();`
  let opened
  await launchSite({url,log:quiet,start:()=>{
    child=spawn(process.execPath,['--input-type=module','-e',code],{cwd:PROJECT_ROOT,stdio:'ignore'})
    return child
  },open:async value=>{assert.equal(await probeSite(value),'ready');opened=value}})
  assert.equal(opened,url)
  assert.equal(child.exitCode,null)
})
