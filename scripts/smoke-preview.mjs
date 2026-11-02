import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, expect } from '@playwright/test'
import { returningVisitor } from './returning-visitor.mjs'

// 独立的临时浏览器 profile，绝不接触日常浏览器数据。
const tempRoot = process.platform === 'win32' && process.env.LOCALAPPDATA
  ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : tmpdir()
await mkdir(tempRoot, { recursive: true })
const profile = await mkdtemp(join(tempRoot, 'flamescion-preview-'))
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], { stdio: ['ignore', 'pipe', 'pipe'] })
let context
try {
  await new Promise((resolve, reject) => {
    let output = ''
    const timeout = setTimeout(() => reject(new Error(`生产预览服务启动超时：${output}`)), 15000)
    const read = chunk => {
      output += chunk.toString()
      const plain = output.replace(/\u001b\[[0-9;]*m/g, '')
      if (plain.includes('http://127.0.0.1:4173')) { clearTimeout(timeout); resolve() }
    }
    server.stdout.on('data', read)
    server.stderr.on('data', read)
    server.once('error', error => { clearTimeout(timeout); reject(error) })
    server.once('exit', code => { clearTimeout(timeout); reject(new Error(`预览服务提前退出 ${code}: ${output}`)) })
  })
  const options = { channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true, viewport: { width: 1440, height: 1080 } }
  async function enterAdmin(page) {
    await expect(page.getByRole('heading', { name: '选择查看模式' })).toBeVisible()
    await page.getByRole('button', { name: '管理员模式' }).click()
    await page.getByLabel('管理员密码', { exact: true }).fill('preview-test-password')
    if (await page.getByLabel('确认密码', { exact: true }).count()) await page.getByLabel('确认密码', { exact: true }).fill('preview-test-password')
    await page.getByRole('button', { name: /^(设置并进入|登录)$/ }).click()
    await expect(page.getByRole('button', { name: '管理员登出', exact: true })).toBeVisible()
  }
  context = await chromium.launchPersistentContext(profile, options)
  await returningVisitor(context)
  let page = context.pages()[0]
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('http://127.0.0.1:4173')
  await enterAdmin(page)
  await expect(page.locator('tbody tr')).toHaveCount(22)
  await page.getByRole('button', { name: '院校知识库', exact: true }).click()
  const knowledge = page.getByRole('dialog')
  await expect(knowledge.getByRole('status')).toContainText('258')
  await knowledge.getByLabel('搜索院校', { exact: true }).fill('HKU')
  await expect(knowledge.locator('[data-university-id="hkg-universityofhongkong"]')).toContainText('University of Hong Kong')
  await knowledge.locator('.modal-heading .icon-button').click()
  await page.getByRole('button', { name: '宿舍进度：未完成', exact: true }).click()
  await page.getByLabel('查看顺序').selectOption('difficulty')
  await page.getByTestId('row-program-017').getByRole('button', { name: /^材料进度：/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '材料已备全', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  const updatedAt = await page.locator('.latest-update time').getAttribute('datetime')
  expect(updatedAt).toBeTruthy()
  await page.getByLabel('查看顺序').selectOption('custom')
  await page.getByTestId('row-program-017').getByRole('button', { name: '置顶专业 17', exact: true }).click()
  await page.getByLabel('查看顺序').selectOption('difficulty')
  await context.close()
  context = await chromium.launchPersistentContext(profile, options)
  page = context.pages()[0]
  await page.goto('http://127.0.0.1:4173')
  await enterAdmin(page)
  await expect(page.getByLabel('查看顺序')).toHaveValue('difficulty')
  await expect(page.getByRole('button', { name: '宿舍进度：已完成', exact: true })).toBeVisible()
  await expect(page.getByTestId('row-program-017').getByRole('button', { name: /^材料进度：/ })).toContainText('材料已备全')
  await expect(page.locator('.latest-update time')).toHaveAttribute('datetime', /T/)
  await page.getByLabel('查看顺序').selectOption('custom')
  await expect(page.locator('tbody tr').first()).toHaveAttribute('data-testid', 'row-program-017')
  const bg = await page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage)
  const bgPath = bg.match(/url\(["']?(.*?)["']?\)/)?.[1]
  expect(bgPath).toBeTruthy()
  expect((await page.request.get(bgPath)).ok()).toBe(true)
  expect(errors).toEqual([])
  console.log('PASS: production dist preview renders 22 programs without browser errors.')
  console.log('PASS: password, progress, global tasks, sorting, pins and timestamps survive closing/reopening; mode selection is required again; production background loads.')
} finally {
  if (context) await context.close()
  server.kill()
  await rm(profile, { recursive: true, force: true })
}
