import { expect, test } from '@playwright/test'
import type { BrowserContext, Page } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { AUTH_KEY } from '../src/lib/auth'
import { enterAdmin, enterDetail, setViewerPassword, TEST_PASSWORD, VIEW_PASSWORD, visitAdmin } from '../e2e/helpers'

const TOKEN = 'isolated-test-setup-token-not-production-0001'
test.beforeEach(async ({ context }, info) => { await context.setExtraHTTPHeaders({ 'x-flamescion-test-id': info.testId }) })
const row = (page: Page, serial = 1) => page.getByTestId(`row-program-${String(serial).padStart(3, '0')}`)
async function cloudEntry(page: Page) {
  await page.goto('/')
  if (await page.getByRole('button', { name: '使用云端共享存档', exact: true }).count()) await page.getByRole('button', { name: '使用云端共享存档', exact: true }).click()
  await expect(page.locator('.mode-intro')).toContainText('云端共享存档')
  await expect(page.getByRole('button', { name: '管理员模式' })).toBeEnabled()
}
async function cloudLogin(page: Page, password = TEST_PASSWORD) {
  await page.getByRole('button', { name: '管理员模式' }).click()
  await page.getByLabel('管理员密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.getByRole('button', { name: '管理员登出', exact: true })).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(22)
}
async function bootstrap(page: Page) {
  await cloudEntry(page)
  await page.getByRole('button', { name: '管理员模式' }).click()
  await page.getByLabel('站点初始化令牌').fill(TOKEN)
  await page.getByLabel('管理员密码', { exact: true }).fill(TEST_PASSWORD)
  await page.getByLabel('确认密码', { exact: true }).fill(TEST_PASSWORD)
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: '初始化空白云端', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(22)
}
async function device(context: BrowserContext, id: string) {
  await context.setExtraHTTPHeaders({ 'x-flamescion-test-id': id })
  const page = await context.newPage()
  await cloudEntry(page)
  return page
}

test('高级配置云端跨设备共享，冲突保留配置草稿，动态 Offer 安全公开', async ({ page, browser }, info) => {
  await bootstrap(page)
  const otherContext = await browser.newContext()
  try {
    const other = await device(otherContext, info.testId)
    await cloudLogin(other)
    other.once('dialog', d => d.accept())
    await other.getByRole('button', { name: '高级管理员模式', exact: true }).click()
    const draft = other.getByRole('dialog')
    await draft.getByRole('button', { name: '编辑专业 1', exact: true }).click()
    await draft.getByLabel('专业名称', { exact: true }).fill('另一设备尚未保存的配置')
    await draft.getByRole('button', { name: '保留到配置草稿', exact: true }).click()

    page.once('dialog', d => d.accept())
    await page.getByRole('button', { name: '高级管理员模式', exact: true }).click()
    const editor = page.getByRole('dialog')
    await editor.getByRole('button', { name: '新增院校 / 专业', exact: true }).click()
    await editor.getByLabel('院校名称', { exact: true }).fill('云端新大学')
    await editor.getByLabel('院校简称', { exact: true }).fill('CLOUD')
    await editor.getByLabel('专业名称', { exact: true }).fill('云端新专业')
    await editor.getByRole('button', { name: '保留到配置草稿', exact: true }).click()
    await editor.getByRole('button', { name: '保存配置', exact: true }).click()
    await expect(page.locator('tbody tr')).toHaveCount(23)
    await draft.getByRole('button', { name: '保存配置', exact: true }).click()
    await expect(draft.getByRole('alert')).toContainText('草稿已保留')
    await expect(draft).toContainText('另一设备尚未保存的配置')
    await draft.getByRole('button', { name: '取消', exact: true }).click()
    other.once('dialog', d => d.accept())
    await other.getByRole('button', { name: '载入云端最新数据', exact: true }).click()
    await expect(other.locator('tbody tr')).toHaveCount(23)
    await expect(other.locator('.program-name').last()).toHaveText('云端新专业')
    const newest = page.locator('tbody tr').last()
    await newest.getByRole('button', { name: /^录取状态/ }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Offer', exact: true }).click()
    await page.getByRole('dialog').getByLabel('录取日期', { exact: false }).fill('2026-10-25')
    await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
    const safe = await (await page.request.get('/api/cloud?action=offers')).json()
    expect(safe.data.programs).toHaveLength(1)
    expect(safe.data.programs[0].school).toBe('云端新大学')
    expect(safe.data.programs[0].stages.admission.offerDate).toBe('2026-10-25')
    expect(JSON.stringify(safe)).not.toContain('另一设备尚未保存的配置')
  } finally { await otherContext.close() }
})

test('首次迁移完整本地存档及原密码，不改原文；新设备同密码和同数据', async ({ page, browser }, info) => {
  const data = createInitialData('custom')
  data.pinnedIds = ['program-022', 'program-006']
  data.programs[21].stages.admission.status = 'Offer'
  data.programs[0].stages.fee.money = { planned: 200, plannedCurrency: 'SGD', actual: 100, actualCurrency: 'GBP', exchangeRate: 9.2 }
  data.programs[0].stages.recommendation.status = '部分提交'
  data.programs[0].stages.recommendation.missing = ['WM', '校内']
  data.programs[0].stages.ps.note = '从原本地无损迁移的备注'
  data.globals.visa = true
  await page.addInitScript(({ key, raw }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, raw) }, { key: STORAGE_KEY, raw: JSON.stringify(data) })
  await visitAdmin(page)
  await setViewerPassword(page)
  const credential = await page.evaluate(key => localStorage.getItem(key), AUTH_KEY)
  await page.getByRole('button', { name: '迁移到云端', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('站点初始化令牌').fill(TOKEN)
  await dialog.getByRole('checkbox').check()
  await dialog.getByRole('button', { name: '上传现有数据和密码', exact: true }).click()
  await expect(page.locator('.mode-intro')).toContainText('云端共享存档')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(JSON.stringify(data))
  expect(await page.evaluate(key => localStorage.getItem(key), AUTH_KEY)).toBe(credential)
  await cloudLogin(page)
  await expect(page.locator('tbody tr').first()).toHaveAttribute('data-testid', 'row-program-022')
  await expect(row(page).getByRole('button', { name: /^PS进度/ })).toContainText('从原本地无损迁移的备注')
  const otherContext = await browser.newContext()
  try {
    const other = await device(otherContext, info.testId)
    expect(await other.evaluate(key => localStorage.getItem(key), AUTH_KEY)).toBeNull()
    await cloudLogin(other)
    await expect(other.getByRole('button', { name: '签证进度：已完成', exact: true })).toBeVisible()
    await expect(row(other, 22).getByRole('button', { name: /^录取状态/ })).toContainText('Offer')
    const cloud = await (await other.request.get('/api/cloud?action=data')).json()
    expect(cloud.data).toEqual(data)
    expect(JSON.stringify(cloud)).not.toContain(JSON.parse(credential!).hash)
    await other.getByRole('button', { name: '管理员登出', exact: true }).click()
    await enterDetail(other)
  } finally { await otherContext.close() }
})

test('详细 API 拒绝匿名，查看密码不能管理，重置后旧查看页面隐藏敏感内容', async ({ page, browser }, info) => {
  await bootstrap(page)
  const otherContext = await browser.newContext()
  try {
    const other = await device(otherContext, info.testId)
    expect((await other.request.get('/api/cloud?action=data')).status()).toBe(401)
    await other.getByRole('button', { name: '详细模式' }).click()
    await expect(other.getByRole('alert')).toContainText('尚未设置查看密码')
    await setViewerPassword(page)
    await other.getByRole('button', { name: '重新连接', exact: true }).click()
    await enterDetail(other)
    await expect(other.getByRole('button', { name: '设置查看密码', exact: true })).toHaveCount(0)
    const denied = await other.request.post('/api/cloud?action=detail-password', { headers: { origin: 'http://127.0.0.1:5174' }, data: { adminPassword: TEST_PASSWORD, newPassword: 'forged-view-password' } })
    expect(denied.status()).toBe(401)
    await setViewerPassword(page, 'new-cloud-view-password')
    await other.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(other.getByRole('alert')).toContainText('独立查看密码')
    await expect(other.locator('tbody tr')).toHaveCount(0)
    await expect(other.getByRole('button', { name: '导出备份', exact: true })).toHaveCount(0)
    await other.getByRole('button', { name: '返回模式选择', exact: true }).click()
    await other.getByRole('button', { name: '详细模式' }).click()
    await other.getByLabel('查看密码', { exact: true }).fill(VIEW_PASSWORD)
    await other.getByRole('button', { name: '登录', exact: true }).click()
    await expect(other.getByRole('alert')).toContainText('密码不正确')
    await other.getByLabel('查看密码', { exact: true }).fill('new-cloud-view-password')
    await other.getByRole('button', { name: '登录', exact: true }).click()
    await expect(other.locator('tbody tr')).toHaveCount(22)
    await other.getByRole('button', { name: '返回模式选择', exact: true }).click()
    expect((await other.request.get('/api/cloud?action=data')).status()).toBe(401)
  } finally { await otherContext.close() }
})

test('云端保存后跨设备读取；只读刷新和导出恢复不泄露密码', async ({ page, browser }, info) => {
  await bootstrap(page)
  await setViewerPassword(page)
  await row(page).getByRole('button', { name: /^PS进度/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'PS完成', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await expect(row(page).getByRole('button', { name: /^PS进度/ })).toContainText('PS完成')
  const otherContext = await browser.newContext()
  try {
    const other = await device(otherContext, info.testId)
    await enterDetail(other)
    await expect(row(other).getByRole('button', { name: /^PS进度/ })).toContainText('PS完成')
    await expect(other.getByRole('button', { name: '宿舍进度：未完成', exact: true })).toBeDisabled()
    await page.getByRole('button', { name: '宿舍进度：未完成', exact: true }).click()
    await other.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(other.getByRole('button', { name: '宿舍进度：已完成', exact: true })).toBeVisible()
    const unauth = await other.request.put('/api/cloud?action=save', { data: { data: createInitialData(), revision: 'forged' }, headers: { origin: 'http://127.0.0.1:5174' } })
    expect(unauth.status()).toBe(401)
  } finally { await otherContext.close() }
  await page.reload()
  await expect(page.getByRole('heading', { name: '选择查看模式' })).toBeVisible()
  await cloudLogin(page)
  await expect(row(page).getByRole('button', { name: /^PS进度/ })).toContainText('PS完成')
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出备份', exact: true }).click()
  const stream = await (await pending).createReadStream()
  let text = ''
  for await (const chunk of stream!) text += chunk.toString()
  expect(JSON.parse(text).programs).toHaveLength(22)
  expect(text).not.toContain('credential'); expect(text).not.toContain('session'); expect(text).not.toContain(TEST_PASSWORD)
})

test('两设备冲突保留草稿，导入清空也无法绕过版本保护', async ({ page, browser }, info) => {
  await bootstrap(page)
  const otherContext = await browser.newContext()
  try {
    const other = await device(otherContext, info.testId)
    await cloudLogin(other)
    await row(other).getByRole('button', { name: /^PS进度/ }).click()
    const dialog = other.getByRole('dialog')
    await dialog.getByLabel('备注').fill('冲突中必须保留的草稿')
    await page.getByRole('button', { name: '宿舍进度：未完成', exact: true }).click()
    await dialog.getByRole('button', { name: '保存', exact: true }).click()
    await expect(dialog.getByRole('alert')).toContainText('未能保存')
    await expect(dialog.getByLabel('备注')).toHaveValue('冲突中必须保留的草稿')
    await expect(other.locator('.storage-error')).toContainText('另一设备')
    await dialog.getByRole('button', { name: '取消', exact: true }).click()
    other.once('dialog', d => d.accept())
    await other.getByRole('button', { name: '清空进度', exact: true }).click()
    await expect(other.locator('.storage-error')).toContainText('另一设备')
    const cloud = await (await page.request.get('/api/cloud?action=data')).json()
    expect(cloud.data.globals.housing).toBe(true)
    other.once('dialog', d => d.accept())
    await other.getByRole('button', { name: '载入云端最新数据', exact: true }).click()
    await expect(other.getByRole('button', { name: '宿舍进度：已完成', exact: true })).toBeVisible()
  } finally { await otherContext.close() }
})

test('网络失败不显示假保存，不覆盖离线存档；请求处理中禁止重复提交', async ({ page }) => {
  await bootstrap(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.route('**/api/cloud?action=save', route => route.abort('failed'))
  await row(page).getByRole('button', { name: /^PS进度/ }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('备注').fill('网络失败时保留')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText('未能保存')
  await expect(dialog.getByLabel('备注')).toHaveValue('网络失败时保留')
  await expect(page.locator('.storage-error')).toContainText('不会改为离线保存')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  await page.unroute('**/api/cloud?action=save')
  await page.route('**/api/cloud?action=save', async route => { await new Promise(resolve => setTimeout(resolve, 500)); await route.continue() })
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dialog.getByRole('button', { name: '正在保存…', exact: true })).toBeDisabled()
  await expect(dialog.getByLabel('备注')).toBeDisabled()
  await expect(dialog).toHaveCount(0)
})

test('云端密码修改全站生效，旧会话失效，登出使旧 Cookie 失效', async ({ page, browser }, info) => {
  await bootstrap(page)
  const otherContext = await browser.newContext()
  try {
    const other = await device(otherContext, info.testId)
    await cloudLogin(other)
    await page.getByRole('button', { name: '修改云端密码', exact: true }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('原密码', { exact: true }).fill(TEST_PASSWORD)
    await dialog.getByLabel('新密码', { exact: true }).fill('new-cloud-password')
    await dialog.getByLabel('确认新密码', { exact: true }).fill('new-cloud-password')
    await dialog.getByRole('button', { name: '确认修改密码', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await other.getByRole('button', { name: '宿舍进度：未完成', exact: true }).click()
    await expect(other.locator('.storage-error')).toContainText('会话已失效')
    await page.getByRole('button', { name: '管理员登出', exact: true }).click()
    await expect(page.getByRole('heading', { name: '选择查看模式' })).toBeVisible()
    await page.getByRole('button', { name: '管理员模式' }).click()
    await page.getByLabel('管理员密码', { exact: true }).fill(TEST_PASSWORD)
    await page.getByRole('button', { name: '登录', exact: true }).click()
    await expect(page.getByRole('alert')).toContainText('密码不正确')
    await page.getByLabel('管理员密码', { exact: true }).fill('new-cloud-password')
    await page.getByRole('button', { name: '登录', exact: true }).click()
    await expect(page.locator('tbody tr')).toHaveCount(22)
  } finally { await otherContext.close() }
})

test('服务不可用不展示空白假数据库，只有本机可明确返回离线副本', async ({ page }) => {
  await page.route('**/api/cloud?**', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: '测试：云端尚未配置' }) }))
  await cloudEntry(page)
  await expect(page.getByRole('alert')).toContainText('云端尚未配置')
  await expect(page.getByRole('button', { name: '详细模式' })).toBeDisabled()
  await expect(page.locator('tbody tr')).toHaveCount(0)
  await page.getByRole('button', { name: '返回离线本地存档', exact: true }).click()
  await enterAdmin(page)
  await expect(page.locator('tbody tr')).toHaveCount(22)
})

test('窄手机云端初始化不横溢，大字请求仅取 Offer 安全投影', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await cloudEntry(page)
  await page.getByRole('button', { name: '管理员模式' }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('button', { name: '返回模式选择', exact: true }).click()
  await bootstrap(page)
  const data = createInitialData()
  data.programs[21].stages.admission.status = 'Offer'
  data.programs[21].stages.admission.offerDate = '2026-10-21'
  data.programs[21].stages.admission.note = '大字接口不能收到的备注'
  data.programs[21].stages.fee.money!.actual = 12345
  page.once('dialog', dialog => dialog.accept())
  await page.locator('input[type=file]').setInputFiles({ name: 'offers.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(data)) })
  await expect(row(page, 22).getByRole('button', { name: /^录取状态/ })).toContainText('Offer')
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await expect(page.getByRole('button', { name: '大字模式' })).toBeEnabled()
  const result = page.waitForResponse(response => response.url().endsWith('/api/cloud?action=offers'))
  await page.getByRole('button', { name: '大字模式' }).click()
  const safe = await (await result).text()
  expect(safe).not.toContain('大字接口不能收到的备注')
  expect(safe).not.toContain('12345')
  await expect(page.getByTestId('offer-program-022')).toContainText('爱丁堡大学')
  await expect(page.getByTestId('offer-program-022').locator('.offer-date')).toHaveText('录取日期：2026-10-21')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'cloud-test-results/offer-cloud-mobile.png', fullPage: true })
})
