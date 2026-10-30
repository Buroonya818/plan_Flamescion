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
let receiptBrowser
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
async function loginAccount(page, username) {
  await page.getByLabel('用户名', { exact: true }).fill(username)
  await page.getByLabel('登录密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录账号', exact: true }).click()
}
async function login(page, username) {
  await loginAccount(page, username)
  await page.getByRole('button', { name: '管理员模式', exact: false }).click()
  await page.getByLabel('管理员密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(22)
}
async function recommendationSettings(page) {
  if (await page.getByRole('button', { name: '管理院校、标签与档位', exact: true }).count()) await page.getByRole('button', { name: '管理院校、标签与档位', exact: true }).click()
  else { page.once('dialog', dialog => dialog.accept()); await page.getByRole('button', { name: '高级管理员模式', exact: true }).click() }
  await page.getByRole('dialog').getByRole('button', { name: '网推多选项', exact: true }).click()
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
  await page.getByTestId('row-program-001').getByRole('button', { name: /^材料进度/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '材料欠缺', exact: true }).click()
  await page.getByRole('dialog').getByLabel('CV', { exact: true }).check()
  await page.getByRole('dialog').getByLabel('备注', { exact: false }).fill('isolated account persistence marker')
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByTestId('row-program-001').getByRole('button', { name: /^网申进度/ }).click()
  await page.getByRole('dialog').getByLabel('计划日期', { exact: false }).fill('2026-09-01')
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await page.getByRole('button', { name: '新建等待记录表', exact: true }).click()
  await page.getByRole('dialog').getByLabel('计时起点', { exact: true }).selectOption('application')
  await page.getByRole('dialog').getByRole('button', { name: '保存等待设置', exact: true }).click()
  await page.getByTestId('row-program-001').getByRole('button', { name: /^录取状态/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Offer', exact: true }).click()
  await page.getByRole('dialog').getByLabel('录取日期', { exact: false }).fill('2026-09-30')
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await page.getByRole('button', { name: '新建等待记录表', exact: true }).click()
  await page.getByRole('dialog').getByLabel('选择专业', { exact: true }).selectOption('program-002')
  await page.getByRole('dialog').getByLabel('计时起点', { exact: true }).selectOption('application')
  await page.getByRole('dialog').getByRole('button', { name: '保存等待设置', exact: true }).click()
  await page.getByRole('button', { name: '编辑项目顺序', exact: true }).click()
  await page.getByTestId('waiting-program-002').locator('.waiting-drag').press('Home')
  await page.getByRole('button', { name: '保存项目顺序', exact: true }).click()
  await recommendationSettings(page)
  await page.getByRole('dialog').getByRole('button', { name: '院校 / 专业', exact: true }).click()
  await page.getByRole('dialog').locator('.advanced-school-heading').first().getByRole('button', { name: '编辑院校', exact: true }).click()
  await page.getByRole('dialog').getByLabel('院校名称', { exact: true }).fill('isolated persistent school')
  await page.getByRole('dialog').getByLabel('院校简称', { exact: true }).fill('PERSIST')
  await page.getByRole('dialog').getByRole('button', { name: '保留院校到草稿', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '网推多选项', exact: true }).click()
  await page.getByRole('dialog').getByLabel('选项名称 1', { exact: true }).fill('isolated persistent option')
  await page.getByRole('dialog').getByRole('button', { name: '材料多选项', exact: true }).click()
  await page.getByRole('dialog').getByLabel('选项名称 1', { exact: true }).fill('isolated persistent material')
  await page.getByRole('dialog').getByRole('button', { name: '保存配置', exact: true }).click()
  await page.getByRole('button', { name: '设置查看密码', exact: true }).click()
  await page.getByRole('dialog').getByLabel('管理员密码', { exact: true }).fill(password)
  for (const label of ['新查看密码', '确认查看密码']) await page.getByRole('dialog').getByLabel(label, { exact: true }).fill('isolated-persistent-view-password')
  await page.getByRole('dialog').getByLabel('专业', { exact: true }).uncheck()
  await page.getByRole('dialog').getByLabel('难度', { exact: true }).uncheck()
  await page.getByRole('dialog').getByRole('button', { name: '保存设置', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: '意见反馈', exact: true }).click()
  await page.getByRole('dialog').getByLabel('反馈内容', { exact: true }).fill('isolated persistent feedback')
  await page.getByRole('dialog').getByRole('button', { name: '发送反馈', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '关闭', exact: true }).click()
  await page.getByTestId('row-program-001').getByRole('button', { name: /^报名进度/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '已缴费', exact: true }).click()
  await page.getByRole('dialog').getByLabel('计划日期', { exact: false }).fill('2026-10-01')
  await page.getByRole('dialog').getByLabel('实际金额', { exact: true }).fill('100')
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await page.getByTestId('row-program-001').getByRole('button', { name: /^押金进度/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '已缴纳', exact: true }).click()
  await page.getByRole('dialog').getByLabel('计划日期', { exact: false }).fill('2026-10-02')
  await page.getByRole('dialog').getByLabel('实际金额币种', { exact: true }).selectOption('HKD')
  await page.getByRole('dialog').getByLabel('实际金额', { exact: true }).fill('200')
  await page.getByRole('dialog').getByLabel('当日实际人民币时价', { exact: true }).fill('0.91')
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.locator('.expense-totals')).toContainText('282 CNY')
  await browser.close(); browser = null; await stop()
  await start(); page = await open(); await login(page, 'Kiana')
  expect((await (await page.request.get(`http://127.0.0.1:${port}/api/cloud?action=status`)).json()).hiddenFields).toEqual(['school', 'priority', 'money'])
  const shared = await (await page.request.get(`http://127.0.0.1:${port}/api/cloud?action=share-data&publicUser=Kiana`)).json()
  expect(shared.detailVisibility).toEqual({ restricted: true, hiddenFields: ['school', 'priority', 'money'] })
  expect(shared.data.programs[0].school).toBe('—')
  expect(shared.data.programs[0].nameZh).not.toBe('—')
  expect(shared.data.programs[0].stages.fee.money).toBeNull()
  expect(shared.data.programs[0].stages.deposit.money).toBeNull()
  await expect(page.locator('.expense-totals')).toContainText('282 CNY')
  await expect(page.getByTestId('row-program-001')).toContainText('isolated account persistence marker')
  await expect(page.getByTestId('row-program-001')).toContainText('缺：isolated persistent material')
  await expect(page.getByTestId('waiting-program-001')).toContainText('Offer 用时 29 天')
  await expect(page.locator('.waiting-card').first()).toHaveAttribute('data-waiting-id', 'program-002')
  await expect(page.getByTestId('row-program-001')).toContainText('isolated persistent school')
  await expect(page.getByTestId('row-program-002')).toContainText('isolated persistent school')
  await recommendationSettings(page)
  await expect(page.getByRole('dialog').getByLabel('选项名称 1', { exact: true })).toHaveValue('isolated persistent option')
  await page.getByRole('dialog').getByRole('button', { name: '材料多选项', exact: true }).click()
  await expect(page.getByRole('dialog').getByLabel('选项名称 1', { exact: true })).toHaveValue('isolated persistent material')
  await page.getByRole('dialog').getByRole('button', { name: '取消', exact: true }).click()
  await page.getByRole('button', { name: '退出账号', exact: true }).click()
  await login(page, 'test')
  expect((await (await page.request.get(`http://127.0.0.1:${port}/api/cloud?action=status`)).json()).hiddenFields).toEqual(['school', 'program', 'difficulty', 'priority', 'money'])
  await expect(page.getByTestId('row-program-001')).not.toContainText('isolated account persistence marker')
  await expect(page.getByTestId('row-program-001')).not.toContainText('isolated persistent material')
  await expect(page.getByTestId('waiting-program-001')).toHaveCount(0)
  await page.getByRole('button', { name: '注销账号', exact: true }).click()
  await page.getByRole('dialog').getByLabel('登录密码', { exact: true }).fill(password)
  await page.getByRole('dialog').getByRole('button', { name: '验证并继续注销', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '最终确认，永久注销', exact: true }).click()
  await expect(page.getByRole('heading', { name: '账号登录', exact: true })).toBeVisible()
  await browser.close(); browser = null; await stop()
  await start(); page = await open(); await loginAccount(page, 'admin')
  await expect(page.locator('.feedback-message')).toContainText('Kiana')
  await expect(page.locator('.feedback-message')).toContainText('isolated persistent feedback')
  await expect(page.locator('.account-user-row').filter({ hasText: /^test/ })).toHaveCount(0)
  await expect(page.locator('.account-user-row').filter({ hasText: /^Kiana/ })).toHaveCount(1)
  await page.locator('.feedback-message').getByRole('button', { name: '已解决', exact: true }).click()
  await expect(page.locator('.feedback-message .status-badge')).toHaveText('已解决')
  await browser.close(); browser = null; await stop()
  await start(); page = await open(); await loginAccount(page, 'admin')
  await expect(page.locator('.feedback-message .status-badge')).toHaveText('已解决')
  await expect(page.locator('.feedback-message').getByRole('button', { name: '已解决', exact: true })).toBeDisabled()
  page.once('dialog', dialog => dialog.accept())
  await page.locator('.feedback-message').getByRole('button', { name: '删除', exact: true }).click()
  await expect(page.locator('.feedback-message')).toHaveCount(0)
  await browser.close(); browser = null; await stop()
  await start(); page = await open(); await loginAccount(page, 'admin')
  await expect(page.locator('.feedback-inbox')).toContainText('暂无用户反馈')
  await expect(page.locator('.feedback-message')).toHaveCount(0)
  await page.getByRole('button', { name: '发送公告', exact: true }).click()
  await page.getByRole('dialog').getByLabel('公告内容', { exact: true }).fill('isolated persistent announcement')
  await page.getByRole('dialog').getByRole('button', { name: '预览并发送', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认发送', exact: true }).click()
  await expect(page.locator('.announcement-record')).toContainText('isolated persistent announcement')
  const openReceipts = async () => {
    receiptBrowser = await chromium.launchPersistentContext(join(directory, 'announcement-browser'), { channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true })
    const visitor = receiptBrowser.pages()[0] ?? await receiptBrowser.newPage()
    await visitor.goto(`http://127.0.0.1:${port}/?view=Kiana`)
    return visitor
  }
  let visitor = await openReceipts()
  await visitor.getByRole('dialog', { name: '网站公告', exact: true }).getByRole('button', { name: '我知道了', exact: true }).click()
  await receiptBrowser.close(); receiptBrowser = null
  await browser.close(); browser = null; await stop()
  await start(); page = await open()
  await page.getByRole('dialog', { name: '网站公告', exact: true }).getByRole('button', { name: '我知道了', exact: true }).click()
  await loginAccount(page, 'admin')
  await expect(page.locator('.announcement-record')).toContainText('isolated persistent announcement')
  visitor = await openReceipts()
  await expect(visitor.locator('.mode-card')).toHaveCount(2)
  await expect(visitor.getByRole('dialog', { name: '网站公告', exact: true })).toHaveCount(0)
  await page.locator('.announcement-record').getByRole('button', { name: '再次提醒', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认再次提醒', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await visitor.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(visitor.getByRole('dialog', { name: '网站公告', exact: true })).toContainText('isolated persistent announcement')
  await page.locator('.announcement-record').getByRole('button', { name: '删除公告', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认删除公告', exact: true }).click()
  await expect(page.locator('.announcement-record')).toHaveCount(0)
  await receiptBrowser.close(); receiptBrowser = null
  await browser.close(); browser = null; await stop()
  await start(); page = await open(); await loginAccount(page, 'admin')
  await expect(page.locator('.announcement-manager')).toContainText('暂无公告')
  console.log('PASS: isolated service/browser restarts preserve credentials, sensitive settings, material configuration, progress, frozen waiting, feedback/account deletion and announcement publication/deletion. Persistent browser receipts survive restart and a renewed reminder reopens them. No production API or daily profile used.')
} finally {
  await receiptBrowser?.close(); await browser?.close(); await stop(); await rm(directory, { recursive: true, force: true })
}
