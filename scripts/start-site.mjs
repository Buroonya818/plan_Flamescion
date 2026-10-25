import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { connect } from 'node:net'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

export const SITE_URL = 'http://127.0.0.1:5173'
export const PROJECT_ROOT = fileURLToPath(new URL('../', import.meta.url))

export function checkNodeVersion(version = process.versions.node) {
  const [major, minor] = version.split('.').map(Number)
  if (major < 22 || major === 22 && minor < 12) throw new Error(`当前 Node.js 为 ${version}，需要 22.12 或更高版本，推荐安装 Node.js 24 LTS。`)
}

export function isApplicationHtml(html) {
  return /<title>\s*Flamescion\s*·\s*留学申请规划\s*<\/title>/i.test(html) && /id=["']root["']/.test(html)
}

async function portIsOpen(url) {
  const target = new URL(url)
  return new Promise(resolve => {
    const socket = connect({ host: target.hostname, port: Number(target.port || 80) })
    const finish = value => { socket.destroy(); resolve(value) }
    socket.setTimeout(1000)
    socket.once('connect', () => finish(true))
    socket.once('error', () => finish(false))
    socket.once('timeout', () => finish(true))
  })
}

export async function probeSite(url = SITE_URL) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000), redirect: 'manual', cache: 'no-store' })
    return response.ok && isApplicationHtml(await response.text()) ? 'ready' : 'busy'
  } catch {
    return await portIsOpen(url) ? 'busy' : 'offline'
  }
}

function runCommand(command, args, options) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, options)
    child.once('error', reject)
    child.once('exit', code => code === 0 ? resolve() : reject(new Error(`命令执行失败（退出码 ${code}）。`)))
  })
}

export async function ensureDependencies(root = PROJECT_ROOT, log = console.log) {
  if (!existsSync(join(root, 'package.json')) || !existsSync(join(root, 'index.html'))) throw new Error('项目文件不完整。请保留启动脚本与 scripts 文件夹在原项目中，不要只移动单个脚本。')
  const required = ['vite/bin/vite.js', 'react/package.json', 'react-dom/package.json', '@vitejs/plugin-react/package.json', '@netlify/blobs/package.json', '@netlify/functions/package.json']
  if (required.every(file => existsSync(join(root, 'node_modules', file)))) return
  log('首次启动需要安装项目依赖，请保持联网并等待 npm install 完成…')
  try {
    if (process.platform === 'win32') {
      await runCommand(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm install'], { cwd: root, stdio: 'inherit' })
    } else {
      await runCommand('npm', ['install'], { cwd: root, stdio: 'inherit' })
    }
  } catch (error) { throw new Error(`项目依赖安装失败，请检查 Node.js/npm 与网络后重试。${error.message}`) }
  if (!required.every(file => existsSync(join(root, 'node_modules', file)))) throw new Error('安装后仍缺少开发依赖，请在项目目录执行 npm install --include=dev 后重试。')
}

export function startServer(root = PROJECT_ROOT) {
  // 直接启动本项目 Vite，不经过常驻 npm/cmd 中间进程，便于停止自己创建的服务。
  return spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--host', '127.0.0.1', '--port', '5173', '--strictPort'], { cwd: root, stdio: 'inherit' })
}

export async function openDefaultBrowser(url = SITE_URL) {
  if (process.platform === 'win32') {
    await runCommand(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `start "" "${url}"`], { stdio: 'ignore', windowsHide: true, windowsVerbatimArguments: true })
  } else {
    await runCommand(process.platform === 'darwin' ? 'open' : 'xdg-open', [url], { stdio: 'ignore' })
  }
}

export async function waitForSite({ probe, server, timeoutMs = 30000, intervalMs = 250 }) {
  let startupError
  const onError = error => { startupError = error }
  server.on('error', onError)
  try {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      if (await probe() === 'ready') return
      if (startupError) throw startupError
      if (server.exitCode !== null || server.signalCode) throw new Error(`服务提前退出（${server.exitCode ?? server.signalCode}），请查看窗口中的错误日志。`)
      await delay(intervalMs)
    }
    throw new Error('等待网站启动超时，请检查窗口日志和 5173 端口占用后重试。')
  } finally { server.off('error', onError) }
}

export async function launchSite({
  root = PROJECT_ROOT, url = SITE_URL, probe = () => probeSite(url),
  ensure = () => ensureDependencies(root), start = () => startServer(root),
  open = openDefaultBrowser, log = console.log, timeoutMs = 30000,
} = {}) {
  checkNodeVersion()
  const status = await probe()
  if (status === 'busy') throw new Error('5173 端口被其他服务占用，无法确认是本应用。请自行检查原服务；本脚本不会结束其他进程、改用其他端口或打开无关网站。')
  let server = null
  if (status !== 'ready') {
    await ensure()
    log('正在启动留学申请网站，请稍候…')
    server = start()
    try { await waitForSite({ probe, server, timeoutMs }) }
    catch (error) { if (server.exitCode === null && !server.killed) server.kill(); throw error }
  } else { log('检测到网站已在运行，直接复用，不重复启动服务。') }
  log(`网站已就绪：${url}`)
  try { await open(url) }
  catch { log(`无法自动打开默认浏览器，请手动访问 ${url}。网站服务保持运行。`) }
  return { server, reused: status === 'ready' }
}

async function main() {
  const noBrowser = process.argv.includes('--no-browser')
  const { server } = await launchSite({ open: noBrowser ? async () => {} : openDefaultBrowser })
  if (!server) return
  if (server.exitCode !== null && server.exitCode !== 0) throw new Error(`服务已退出（退出码 ${server.exitCode}），请查看上方日志。`)
  console.log('请保持此窗口打开。按 Ctrl+C 或关闭本窗口可停止此次启动的服务；关闭网页不会清除已保存的进度。')
  const stop = () => { if (server.exitCode === null && !server.killed) server.kill() }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)
  try {
    if (server.exitCode === null && !server.signalCode) await new Promise((resolve, reject) => {
      server.once('exit', (code, signal) => code === 0 || server.killed || signal ? resolve() : reject(new Error(`服务已退出（退出码 ${code}），请查看上方日志。`)))
      server.once('error', reject)
    })
  } finally { process.off('SIGINT', stop); process.off('SIGTERM', stop) }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(`\n启动失败：${error.message}`); process.exitCode = 1 })
}
