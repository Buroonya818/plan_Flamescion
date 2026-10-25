import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createServer } from 'node:net'
import { chromium, expect } from '@playwright/test'

const root = process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : tmpdir()
await mkdir(root, { recursive: true })
const directory = await mkdtemp(join(root, 'flamescion-accounts-smoke-'))
async function freePort() {
  // Chromium rejects ports such as 5060 as unsafe; use a normal high range and retry on conflicts.
  for (let attempt = 0; attempt < 20; attempt++) {
    const port = 20_000 + Math.floor(Math.random() * 10_000)
    const server = createServer()
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject)
        server.listen(port, '127.0.0.1', resolve)
      })
      return port
    } catch { /* try another port */ }
    finally { await new Promise(resolve => server.close(resolve)) }
  }
  throw new Error('Could not obtain a browser-safe isolated port')
}
const port = await freePort()
let processHandle, browser
async function start() {
  processHandle = spawn(process.execPath, ['scripts/accounts-dev.mjs'], { env: { ...process.env, FLAMESCION_ACCOUNTS_DEV_DIR: directory, FLAMESCION_ACCOUNTS_DEV_PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] })
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Isolated account service startup timed out')), 20000)
    processHandle.stdout.on('data', data => { if (data.toString().includes('隔离多账号预览')) { clearTimeout(timer); resolve() } })
    processHandle.stderr.on('data', () => {})
    processHandle.once('error', error => { clearTimeout(timer); reject(error) })
    processHandle.once('exit', code => { clearTimeout(timer); reject(new Error('Isolated account service exited: ' + code)) })
  })
}
async function stop() {
  if (!processHandle || processHandle.exitCode !== null) return
  const stopped = new Promise(resolve => processHandle.once('exit', resolve)); processHandle.kill(); await stopped; processHandle = null
}
async function open() {
  browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${port}`)
  await page.getByRole('button', { name: '使用云端共享存档', exact: true }).click()
  return page
}
const password = 'isolated-persistence-test-password'
async function login(page, username) {
  await page.getByLabel('用户名', { exact: true }).fill(username)
  await page.getByLabel('登录密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录账号', exact: true }).click()
  await page.getByRole('button', { name: '管理员模式', exact: false }).click()
  await page.getByLabel('管理员密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(22)
}
try {
  await start()
  let page = await open()
  await page.getByRole('button', { name: '所有者初始化', exact: true }).click()
  await page.getByLabel('账号初始化令牌', { exact: true }).fill((await readFile(join(directory, 'owner-token.txt'), 'utf8')).trim())
  for (const label of ['原存档管理员密码', 'Kiana登录密码', 'test登录密码', '平台管理登录密码']) await page.getByLabel(label, { exact: true }).fill(password)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: '创建账号系统', exact: true }).click()
  await login(page, 'Kiana')
  await page.getByTestId('row-program-001').getByRole('button', { name: /^PS进度/ }).click()
  await page.getByRole('dialog').getByLabel('备注', { exact: false }).fill('isolated account persistence marker')
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await browser.close(); browser = null; await stop()
  await start(); page = await open(); await login(page, 'Kiana')
  await expect(page.getByTestId('row-program-001')).toContainText('isolated account persistence marker')
  await page.getByRole('button', { name: '退出账号', exact: true }).click()
  await login(page, 'test')
  await expect(page.getByTestId('row-program-001')).not.toContainText('isolated account persistence marker')
  console.log('PASS: isolated account service and browser restart preserve credentials and Kiana progress; test remains an independent original snapshot. No production API or daily browser profile used.')
} finally {
  await browser?.close(); await stop(); await rm(directory, { recursive: true, force: true })
}
