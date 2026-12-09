import { fillAnswers } from './recovery-helpers'
import { expect, test } from '@playwright/test'
import type { APIRequestContext, Page } from '@playwright/test'
import { createInitialData } from '../src/lib/domain'
import { extended } from '../src/lib/customization'

const origin = 'http://127.0.0.1:5176', password = 'isolated-260-mode-password'
const owner = 'isolated-account-owner-token-not-production-0001'
const post = (api: APIRequestContext, action: string, data: unknown) => api.post(`/api/cloud?action=${action}`, { headers: { origin }, data })
test.beforeEach(async ({ context, page }, info) => {
  await context.setExtraHTTPHeaders({ 'x-flamescion-test-id': info.testId })
  expect((await post(page.request, 'account-setup', { setupToken: owner, sourceAdminPassword: password, kianaPassword: password, testPassword: password, operatorPassword: password, copyConfirmed: true })).status()).toBe(201)
  // These existing regressions use the shared account and activation issuer after enrollment.
  for (const username of ['test','admin']) {
    expect((await post(page.request,'account-login',{username,password})).status()).toBe(200)
    expect((await post(page.request,'account-security-setup',{password,questions:[1,2,3].map(n=>({question:'Demo '+n,answer:'Fixture '+n}))})).status()).toBe(200)
  }
  expect((await post(page.request,'account-logout',{})).status()).toBe(200)
  await context.addInitScript(() => localStorage.setItem('flamescion.storage-channel.v1', 'cloud'))
  await page.goto('/')
  if (await page.getByRole('button', { name: '使用云端共享存档', exact: true }).count()) await page.getByRole('button', { name: '使用云端共享存档', exact: true }).click()
  await expect(page.getByRole('button', { name: '体验', exact: true })).toBeVisible()
})
async function direct(page: Page) {
  await page.getByRole('button', { name: '直接注册', exact: true }).click()
  await expect(page.getByLabel('激活码', { exact: true })).toHaveCount(0)
  await page.getByLabel('用户名', { exact: true }).fill('LimitedBrowser')
  await page.getByLabel('登录密码', { exact: true }).fill(password)
  await fillAnswers(page)
  await page.getByRole('button', { name: '注册并登录', exact: true }).click()
  await page.getByRole('button', { name: '稍后设置', exact: true }).click()
}

test('experience is passwordless only for the fixed test account, explains privacy and still gates management', async ({ page }) => {
  const actions = page.locator('.registration-actions > .button')
  await expect(actions).toHaveText(['直接注册', '使用激活码注册', '体验'])
  await page.setViewportSize({ width: 320, height: 740 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '体验', exact: true }).click()
  await expect(page.locator('.account-toolbar > span')).toHaveText('test')
  await expect(page.locator('.account-experience-notice')).toContainText('管理员模式仍需账号登录密码')
  await expect(page.getByRole('button', { name: '注销账号', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '修改登录密码', exact: true })).toHaveCount(0)
  expect((await (await page.request.get('/api/cloud?action=status')).json()).authenticated).toBe(false)
  await page.getByRole('button', { name: /^管理员模式/ }).click()
  await expect(page.getByLabel('管理员密码', { exact: true })).toBeVisible()
  await page.getByLabel('管理员密码', { exact: true }).fill('wrong-password')
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('密码不正确')
  await page.getByLabel('管理员密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.getByRole('button', { name: '管理院校、标签与档位', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '动态验证码', exact: true })).toHaveCount(0)
  await page.screenshot({ path: 'account-test-results/260-experience-320.png', fullPage: false })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '退出账号', exact: true }).click()
  expect((await page.request.get('/api/cloud?action=data')).status()).toBe(401)
})

test('direct registration enforces the visible draft limits, preserves data on import rejection and redeems an original activation', async ({ page, browser }, info) => {
  await direct(page)
  await expect(page.locator('.account-capacity-notice')).toContainText('5所院校、15个专业')
  expect((await post(page.request, 'login', { password })).status()).toBe(200)
  const initial = await (await page.request.get('/api/cloud?action=data')).json()
  const data = extended(createInitialData()), template = data.programs[0]
  data.schools = Array.from({ length: 5 }, (_, i) => ({ name: `School ${i}`, code: `S${i}` }))
  data.programs = Array.from({ length: 15 }, (_, i) => ({ ...structuredClone(template), id: `custom-${i + 1}`, serial: i + 1, school: `School ${i % 5}`, schoolCode: `S${i % 5}` }))
  expect((await page.request.put('/api/cloud?action=save', { headers: { origin }, data: { revision: initial.revision, data } })).status()).toBe(200)
  await page.getByRole('button', { name: /^管理员模式/ }).click()
  await page.getByLabel('管理员密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await page.getByRole('button', { name: '管理院校、标签与档位', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '管理院校、标签与档位', exact: true })
  await dialog.getByRole('button', { name: '新增院校', exact: true }).click()
  await expect(page.getByRole('alert')).toContainText('免费索取激活码扩容')
  await dialog.getByRole('button', { name: '新增专业', exact: true }).first().click()
  await expect(dialog.locator('.advanced-program-form')).toHaveCount(0)
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  const before = await (await page.request.get('/api/cloud?action=data')).json()
  await page.locator('input[type=file]').setInputFiles({ name: 'over-capacity.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(createInitialData())) })
  await expect(page.getByRole('alert')).toContainText('5所院校、15个专业')
  expect(await (await page.request.get('/api/cloud?action=data')).json()).toEqual(before)
  await page.getByRole('button', { name: '免费扩容', exact: true }).click()
  await page.getByRole('button', { name: '前往官方账号', exact: true }).click()
  await expect(page.getByRole('dialog', { name: '反馈与充电', exact: true })).toContainText('无需捐款')
  await expect(page.getByRole('img', { name: '官方QQ群二维码', exact: true })).toBeVisible()
  await page.getByRole('dialog', { name: '反馈与充电', exact: true }).getByRole('button', { name: '关闭弹窗', exact: true }).click()
  const operator = await browser.newContext({ baseURL: origin, extraHTTPHeaders: { 'x-flamescion-test-id': info.testId } })
  try {
    expect((await post(operator.request, 'account-login', { username: 'admin', password })).status()).toBe(200)
    const list = await (await operator.request.get('/api/cloud?action=operator-invites')).json()
    const result = await post(operator.request, 'operator-invite', { revision: list.revision, hours: 1, maxUses: 1 })
    expect(result.status()).toBe(201)
    const { code } = await result.json()
    await page.getByRole('button', { name: '免费扩容', exact: true }).click()
    await page.getByLabel('激活码', { exact: true }).fill(code)
    await page.getByRole('button', { name: '兑换并解除容量限制', exact: true }).click()
    await expect(page.locator('.account-capacity-notice')).toHaveCount(0)
    expect((await (await operator.request.get('/api/cloud?action=operator-invites')).json()).invitations[0].used).toBe(1)
    expect(await (await page.request.get('/api/cloud?action=data')).json()).toEqual(before)
    await page.reload()
    await expect(page.locator('.account-capacity-notice')).toHaveCount(0)
    expect((await (await page.request.get('/api/cloud?action=account-status')).json()).account.plan).toBe('unlimited')
  } finally { await operator.close() }
})

test('all five languages keep sign-in aligned with the entry buttons at 320px', { tag: '@release' }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  for (const [locale, demo, hint] of [['zh-CN', '体验', '管理员模式'], ['zh-TW', '體驗', '管理員模式'], ['en', 'Try it', 'Administrator mode'], ['ja', '体験', '管理者モード'], ['de', 'Ausprobieren', 'Administratormodus']]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await expect(page.getByRole('button', { name: demo, exact: true })).toBeVisible()
    await expect(page.locator('.login-form > .field-hint')).toContainText(hint)
    const primary = (await page.locator('.account-primary-action').boundingBox())!
    const actions = (await page.locator('.registration-actions').boundingBox())!
    const children = await Promise.all((await page.locator('.registration-actions > .button').all()).map(button => button.boundingBox()))
    const recovery = (await page.locator('.login-primary-row > button').nth(1).boundingBox())!
    expect(Math.abs(primary.x + primary.width - children[1]!.x - children[1]!.width)).toBeLessThan(1)
    expect(Math.abs(recovery.x - children[2]!.x)).toBeLessThan(1)
    expect(Math.abs(recovery.width - children[2]!.width)).toBeLessThan(1)
    expect(Math.abs(actions.x - primary.x)).toBeLessThan(1)
    expect(children.every(box => box && Math.abs(box.width - children[0]!.width) < 1)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.screenshot({ path: 'account-test-results/260-entry-de-320.png' })
})
