import { expect, test } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { enterAdmin, openStage, setViewerPassword, visitAdmin } from './helpers'

test('recommender flags are inline and mutually exclusive without confirmation, board dates persist per program and respect notes privacy', async ({ page }) => {
  const data = createInitialData(), [a, b] = data.programs
  a.stages.recommendation = { ...a.stages.recommendation, status: '计划推荐人中', recommenders: [{ name: 'WM', communicated: false, submitted: false }] }
  b.stages.recommendation = { ...b.stages.recommendation, status: '全部提交', recommenders: [{ name: 'WM', communicated: true, submitted: false, pending: true, emailDate: '2026-11-01' }] }
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page)
  const board = page.locator('.recommendation-board')
  await expect(board.locator('.recommendation-group')).toHaveCount(1)
  await expect(board.locator('li')).toHaveCount(2)
  await expect(board).toContainText('暂未联系'); await expect(board).toContainText('暂未提交')
  await board.getByRole('button', { name: '设置邮件日期', exact: true }).first().click()
  const dateDialog = page.getByRole('dialog', { name: '设置邮件日期', exact: true })
  await dateDialog.getByLabel('邮件日期', { exact: true }).fill('2026-11-02')
  await dateDialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(dateDialog).toHaveCount(0)
  let saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
  expect(saved.programs[0].stages.recommendation.recommenders[0]).toEqual({ name: 'WM', communicated: false, submitted: false, emailDate: '2026-11-02' })
  expect(saved.programs[1]).toEqual(b)
  await board.getByRole('button', { name: '设置邮件日期', exact: true }).first().click()
  await dateDialog.getByLabel('邮件日期', { exact: true }).fill('2026-11-03')
  await dateDialog.getByRole('button', { name: '取消', exact: true }).click()
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)).toEqual(saved)
  let confirms = 0
  page.on('dialog', async dialog => { confirms++; await dialog.dismiss() })
  await openStage(page, a.id, /^网推进度/)
  const dialog = page.getByRole('dialog', { name: '事件 · 网推进度', exact: true }), row = dialog.locator('.recommender-row').filter({ has: page.getByText('WM', { exact: true }) })
  await row.getByRole('checkbox', { name: '已沟通递交', exact: true }).check()
  await row.getByRole('checkbox', { name: '已提交', exact: true }).check()
  await row.getByRole('checkbox', { name: '暂未提交', exact: true }).check()
  await expect(row.getByRole('checkbox', { name: '已提交', exact: true })).not.toBeChecked()
  await expect(row.getByRole('checkbox', { name: '已沟通递交', exact: true })).toBeChecked()
  const nameBox = await row.locator('label').first().boundingBox(), statesBox = await row.locator('.recommender-statuses').boundingBox()
  expect(Math.abs(nameBox!.y - statesBox!.y)).toBeLessThan(10)
  await row.getByRole('checkbox', { name: '已提交', exact: true }).check()
  await expect(row.getByRole('checkbox', { name: '暂未提交', exact: true })).not.toBeChecked()
  expect(confirms).toBe(0)
  await dialog.getByRole('button', { name: '保存', exact: true }).click(); await expect(dialog).toHaveCount(0)
  await expect(board.locator('li')).toHaveCount(1)
  saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
  expect(saved.programs[0].stages.recommendation.recommenders[0]).toEqual({ name: 'WM', communicated: true, submitted: true, pending: false, emailDate: '2026-11-02' })
  await page.reload(); await enterAdmin(page); await expect(board.locator('li')).toHaveCount(1)
  await setViewerPassword(page)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('button', { name: '返回主页', exact: true }).click()
  await page.getByRole('button', { name: /^详细模式 / }).click()
  await expect(board).toContainText('推荐人信息已隐藏')
  await expect(board.locator('.recommendation-group')).toHaveCount(0)
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)).toEqual(saved)
})

test('partial application is below not started and persists; supporting panels stack in five languages at 320px without clipped controls', async ({ page }) => {
  const data = createInitialData(); data.programs[0].stages.recommendation.recommenders = [{ name: 'Professor 自填', communicated: false, submitted: false }]
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page)
  await openStage(page, data.programs[0].id, /^网申进度/)
  const dialog = page.getByRole('dialog')
  expect(await dialog.locator('.status-option').allTextContents()).toEqual(['未开始', '部分填表', '填表完成', '已递交'])
  await dialog.getByRole('button', { name: '部分填表', exact: true }).click()
  await dialog.getByLabel('计划日期', { exact: true }).fill('2026-11-02')
  await dialog.getByRole('button', { name: '保存', exact: true }).click(); await expect(dialog).toHaveCount(0)
  await expect(page.getByTestId('row-program-001').locator('.progress-cell').nth(1)).toContainText('部分填表')
  await page.reload(); await enterAdmin(page)
  const desktopBoard = await page.locator('.recommendation-board').boundingBox(), desktopExpenses = await page.locator('.expense-panel').boundingBox()
  expect(desktopExpenses!.x).toBeGreaterThan(desktopBoard!.x + desktopBoard!.width - 1)
  await page.setViewportSize({ width: 320, height: 740 })
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de']) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    const board = page.locator('.recommendation-board'), expenses = page.locator('.expense-panel')
    await expect(board).toContainText('Professor 自填')
    if (['en', 'ja', 'de'].includes(locale)) {
      expect(await board.locator('h2').textContent()).not.toMatch(/推荐人看板/)
      expect(await page.locator('.live-progress').first().textContent()).not.toContain('部分填表')
    }
    const box = await board.boundingBox(), expBox = await expenses.boundingBox()
    expect(expBox!.y).toBeGreaterThanOrEqual(box!.y + box!.height)
    expect(await board.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await page.locator('.app-shell').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    await board.getByRole('button').last().click()
    const modal = page.getByRole('dialog')
    for (const control of await modal.locator('input, button').all()) {
      const c = await control.boundingBox(), d = await modal.boundingBox()
      expect(c!.x).toBeGreaterThanOrEqual(d!.x - 1); expect(c!.x + c!.width).toBeLessThanOrEqual(d!.x + d!.width + 1)
    }
    if (locale === 'de') await modal.screenshot({ path: 'test-results/phase28-email-de-320.png' })
    await modal.locator('.modal-footer .button').first().click()
    if (locale === 'de') await board.screenshot({ path: 'test-results/phase28-board-de-320.png' })
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('departure map is local and offline news never starts cloud requests or changes an archive', async ({ page }) => {
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY), requests: string[] = []
  page.on('request', request => { if (request.url().includes('/api/')) requests.push(request.url()) })
  await page.getByRole('button', { name: '启航地图', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('启航地图')
  await expect(page.getByRole('dialog').locator('.sailing-countries input')).toHaveCount(13)
  await page.getByRole('dialog').locator('.modal-heading .icon-button').click()
  await page.getByRole('button', { name: '最新动向', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('离线副本不联网')
  await expect(page.getByRole('dialog').getByRole('textbox')).toHaveCount(0)
  await page.getByRole('dialog').locator('.modal-heading .icon-button').click()
  expect(requests).toEqual([]); expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})
