import { expect, test } from '@playwright/test'
import { extended } from '../src/lib/customization'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { localDate } from '../src/lib/dates'
import { DETAIL_ACCESS_KEY } from '../src/lib/auth'
import { openStage, setViewerPassword, TEST_PASSWORD, VIEW_PASSWORD, visitAdmin } from './helpers'

const pageErrors = new WeakMap<object, string[]>()
test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  pageErrors.set(page, errors)
})
test.afterEach(async ({ page }) => { expect(pageErrors.get(page)).toEqual([]) })

test('advanced editing from the last row expands below that row and focuses without returning to the top', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await visitAdmin(page)
  await page.getByRole('button', { name: '管理院校、标签与档位', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '编辑专业 22', exact: true }).click()
  await expect(dialog.getByLabel('所属院校', { exact: true })).toBeFocused()
  await expect(dialog.getByLabel('所属院校', { exact: true })).toBeInViewport()
  const item = dialog.locator('.advanced-program-item').filter({ has: page.getByRole('button', { name: '编辑专业 22', exact: true }) })
  await expect(item.locator('.advanced-program-form')).toHaveCount(1)
  expect(await item.locator('.advanced-program-form').evaluate(el => el.previousElementSibling?.className)).toBe('advanced-program-row')
  expect(await dialog.locator('.advanced-body').evaluate(el => el.scrollTop)).toBeGreaterThan(0)
  await dialog.getByRole('button', { name: '取消专业编辑', exact: true }).click()
  await dialog.evaluate(el => { el.scrollTop = el.scrollHeight })
  await dialog.getByRole('button', { name: '新增院校', exact: true }).click()
  await expect(dialog.getByLabel('院校名称', { exact: true })).toBeFocused()
  await expect(dialog.getByLabel('院校名称', { exact: true })).toBeInViewport()
})

test('success and error feedback pop up in the viewport without scrolling or losing modal drafts', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await visitAdmin(page)
  await openStage(page, 'program-022', /^网申进度/)
  let dialog = page.getByRole('dialog')
  await dialog.getByLabel('备注', { exact: false }).fill('popup-saved-marker')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  const success = page.locator('.popup-notice:popover-open').filter({ hasText: '已保存' })
  await expect(success).toBeInViewport()
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(200)
  await success.getByRole('button', { name: '关闭提示', exact: true }).click()
  await page.getByRole('button', { name: '管理院校、标签与档位', exact: true }).click()
  dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '编辑专业 22', exact: true }).click()
  await dialog.getByLabel('专业名称', { exact: true }).fill('')
  await dialog.getByRole('button', { name: '保留到配置草稿', exact: true }).click()
  await expect(dialog.locator('.popup-notice:popover-open')).toBeInViewport()
  await expect(dialog.getByRole('alert')).toContainText('专业基础信息无效')
  await expect(dialog.getByLabel('专业名称', { exact: true })).toHaveValue('')
  await dialog.getByRole('button', { name: '关闭提示', exact: true }).click()
  await expect(dialog.getByLabel('专业名称', { exact: true })).toHaveValue('')
})

const fields = [['school', '院校'], ['program', '专业'], ['difficulty', '难度'], ['priority', '优先度']] as const
for (const [field, label] of fields) test(`public detail independently hides ${field}, then a viewing password restores full read-only content`, async ({ page }) => {
  const data = extended(createInitialData())
  data.programs = data.programs.slice(0, 1)
  const p = data.programs[0]
  p.id = 'secret-school-program-id'; p.school = 'secret-school-name'; p.schoolCode = 'secret-school-code'
  p.nameZh = 'secret-program-name'; p.nameEn = 'secret-program-english'; p.url = 'https://secret-school.example/program'
  data.customization!.difficulty.find(t => t.id === p.difficultyCode)!.label = 'secret-difficulty'
  data.customization!.priority.find(t => t.id === p.priority)!.label = 'secret-priority'
  p.stages.application.date = localDate(); p.stages.application.note = 'public-note-marker'; p.waiting = { source: 'application' }
  await page.addInitScript(({ data, key }) => localStorage.setItem(key, JSON.stringify(data)), { data, key: STORAGE_KEY })
  await visitAdmin(page); await setViewerPassword(page)
  await page.getByRole('button', { name: '设置查看密码', exact: true }).click()
  let dialog = page.getByRole('dialog')
  await expect(dialog.locator('.sensitive-options input[type=checkbox]')).toHaveCount(7)
  await dialog.getByLabel('费用金额', { exact: true }).uncheck()
  await dialog.getByLabel('备注', { exact: true }).uncheck()
  await dialog.getByLabel('前期材料与考试成绩', { exact: true }).uncheck()
  for (const [, option] of fields) await dialog.getByLabel(option, { exact: true }).setChecked(option === label)
  await dialog.getByLabel('管理员密码', { exact: true }).fill(TEST_PASSWORD)
  await dialog.getByRole('button', { name: '保存设置', exact: true }).click()
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '返回主页', exact: true }).click()
  await page.getByRole('button', { name: '详细模式', exact: false }).click()
  await expect(page.getByLabel('查看密码', { exact: true })).toHaveCount(0)
  const row = page.getByTestId('row-visible-1')
  await expect(row).toBeVisible()
  for (const [key] of fields) {
    const value = `secret-${key === 'school' ? 'school-name' : key === 'program' ? 'program-name' : key}`
    if (key === field) await expect(page.locator('.app-shell')).not.toContainText(value)
    else await expect(row).toContainText(value)
  }
  await expect(page.getByTestId('waiting-visible-1')).toContainText(field === 'school' ? 'secret-program-name' : 'secret-school-name')
  await expect(row).toContainText('public-note-marker')
  await expect(page.getByRole('button', { name: '导出备份', exact: true })).toHaveCount(0)
  await page.getByTestId(`day-${localDate()}`).click()
  await expect(page.getByRole('dialog')).not.toContainText(field === 'school' ? p.school : field === 'program' ? p.nameZh : `secret-${field}`)
  await page.getByRole('dialog').getByRole('button', { name: '关闭', exact: true }).click()
  await row.getByRole('button', { name: /^查看专业详情/ }).click()
  if (field === 'school' || field === 'program') await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '查看敏感信息', exact: true }).click()
  dialog = page.getByRole('dialog')
  await dialog.getByLabel('查看密码', { exact: true }).fill('wrong-viewing-password')
  await dialog.getByRole('button', { name: '登录', exact: true }).click()
  await expect(dialog.getByRole('alert')).toBeInViewport()
  await dialog.getByLabel('查看密码', { exact: true }).fill(VIEW_PASSWORD)
  await dialog.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.getByTestId('row-secret-school-program-id')).toContainText('secret-school-name')
  await expect(page.getByTestId('row-secret-school-program-id')).toContainText('secret-program-name')
  await expect(page.getByRole('button', { name: '导出备份', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '导入备份', exact: true })).toHaveCount(0)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  await page.getByRole('button', { name: '关闭敏感信息', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '取消', exact: true }).click()
  await expect(page.getByTestId('row-secret-school-program-id')).toBeVisible()
  await page.getByRole('button', { name: '关闭敏感信息', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '确认关闭', exact: true }).click()
  await expect(page.getByTestId('row-visible-1')).toBeVisible()
  await expect(page.getByRole('button', { name: '导出备份', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: '查看敏感信息', exact: true }).click()
  await expect(page.getByLabel('查看密码', { exact: true })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: '取消', exact: true }).click()
  await page.reload(); await page.getByRole('button', { name: '详细模式', exact: false }).click()
  await expect(page.getByTestId('row-visible-1')).toBeVisible()
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).hiddenFields, DETAIL_ACCESS_KEY)).toEqual([field])
})

test('new controls and both manuals are translated in all five languages at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 }); await visitAdmin(page)
  for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de']) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.locator('.backup-actions button').filter({ hasText: /设置查看密码|設置查看密碼|Set viewer password|閲覧パスワード設定|Lesepasswort festlegen/ }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('.sensitive-options input')).toHaveCount(7)
    if (locale === 'en' || locale === 'de') expect(await dialog.innerText()).not.toMatch(/[\u3400-\u9fff]/)
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (locale === 'de') await page.screenshot({ path: 'test-results/sensitive-options-de-320.png' })
    await page.keyboard.press('Escape')
    for (const selector of ['.user-manual-button', '.advanced-toolbar button:first-child']) {
      await page.locator(selector).click()
      await expect(dialog.locator('.guide-section')).toHaveCount(selector === '.user-manual-button' ? 13 : 14)
      if (locale === 'en' || locale === 'de') expect(await dialog.evaluate(el => { const copy = el.cloneNode(true) as HTMLElement; copy.querySelectorAll('[data-verbatim]').forEach(n => n.remove()); return copy.textContent })).not.toMatch(/[\u3400-\u9fff]/)
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      if (locale === 'zh-CN') await expect(dialog).toContainText(selector === '.user-manual-button' ? '受限详细模式不提供完整备份' : '详细模式查看敏感信息需要密码')
      await page.keyboard.press('Escape')
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
})
