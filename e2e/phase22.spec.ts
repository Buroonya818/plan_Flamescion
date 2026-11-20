import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { setViewerPassword, VIEW_PASSWORD, visitAdmin } from './helpers'

async function seed(page: Page) {
  const data = extended(createInitialData())
  data.programs = data.programs.slice(0, 4)
  data.programs.forEach((p, i) => {
    p.school = i < 2 ? 'A大学' : 'B大学'; p.schoolCode = i < 2 ? 'A' : 'B'; p.priority = i % 2 ? 'B' : 'A'
    const tag = data.customization!.difficulty[i % 2]; p.difficultyCode = tag.id; p.difficulty = tag.label
    p.waiting = { source: 'application' }; p.stages.application.date = '2026-10-01'; p.stages.application.status = '计划递交'
  })
  const p = data.programs
  p[0].stages.fee.status = '已缴费'; p[0].stages.fee.date = '2026-10-01'; p[0].stages.fee.money!.actual = 100; p[0].stages.fee.money!.planned = 9999
  p[0].stages.deposit.status = '已缴纳'; p[0].stages.deposit.date = '2026-10-02'; Object.assign(p[0].stages.deposit.money!, { actual: 200, actualCurrency: 'HKD', exchangeRate: .91 })
  p[0].stages.admission.status = 'Offer'; p[0].stages.admission.offerDate = '2026-10-02'
  p[1].stages.fee.status = '已缴费'; p[1].stages.fee.money!.actual = 50
  p[2].stages.recommendation.status = '部分提交'
  p[3].stages.deposit.status = '已缴纳'; p[3].stages.deposit.date = '2026-10-02'; Object.assign(p[3].stages.deposit.money!, { actual: 100, actualCurrency: 'GBP' })
  await page.addInitScript(({ data, key }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { data, key: STORAGE_KEY })
  await visitAdmin(page)
  return data
}

test('actual costs sit below planning, use planned-date ranges, omit missing rates and are protected across all readonly money surfaces', async ({ page }) => {
  await seed(page)
  const summary = page.locator('.expense-panel'), totals = summary.locator('.expense-totals')
  await expect(totals).toContainText('150 CNY'); await expect(totals).toContainText('182 CNY'); await expect(totals).toContainText('332 CNY')
  await expect(summary).toContainText('1 条已付款记录缺少')
  expect(await summary.evaluate(el => !!el.parentElement?.classList.contains('supporting-grid') && !!el.parentElement.previousElementSibling?.classList.contains('table-panel') && !!el.previousElementSibling?.classList.contains('recommendation-board'))).toBe(true)
  await summary.getByLabel('起始计划日期', { exact: true }).fill('2026-10-02')
  await summary.getByLabel('结束计划日期', { exact: true }).fill('2026-10-02')
  await expect(totals).toContainText('182 CNY'); await expect(totals).not.toContainText('332 CNY')
  await expect(summary).toContainText('另有 1 条已付款记录未设计划日期')
  await summary.getByRole('button', { name: '全部日期', exact: true }).click()
  await summary.locator('summary').click(); await expect(summary.locator('.expense-day').last()).toContainText('日期未设置')
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await setViewerPassword(page)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '返回主页', exact: true }).click()
  await page.getByRole('button', { name: '详细模式', exact: false }).click()
  await expect(page.locator('.expense-panel')).toContainText('费用金额已隐藏')
  await expect(page.locator('.expense-totals')).toHaveCount(0)
  await expect(page.locator('.app-shell')).not.toContainText('9,999')
  await expect(page.getByRole('button', { name: '导出备份', exact: true })).toHaveCount(0)
  await page.getByTestId('row-visible-1').getByRole('button', { name: /^报名进度/ }).click()
  await expect(page.getByRole('dialog').locator('.money-fields')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toContainText('费用金额已隐藏')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '查看敏感信息', exact: true }).click()
  await page.getByLabel('查看密码', { exact: true }).fill(VIEW_PASSWORD)
  await page.getByRole('dialog').getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.locator('.expense-totals')).toContainText('332 CNY')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('school, priority and difficulty drop-downs combine without changing totals or the archive', { tag: '@release' }, async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-10-15T12:00:00'))
  const data = await seed(page), before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  const school = page.getByLabel('筛选大学', { exact: true }), priority = page.getByLabel('筛选优先度', { exact: true }), difficulty = page.getByLabel('筛选难度', { exact: true })
  const sort = page.getByLabel('查看顺序', { exact: true })
  const group = (name: string) => page.getByRole('group', { name, exact: true })
  const rows = page.locator('tbody tr'), first = page.getByTestId('row-program-001')
  const day = page.getByTestId('day-2026-10-01')
  const taskCount = await day.getAttribute('aria-label')
  const overview = page.locator('.overview-hero .hero-number')
  const total = await overview.innerText()
  for (const [kind, name] of [['难度', '更换难度：1'], ['优先度', '更换优先度：1']]) {
    const edit = first.getByRole('button', { name, exact: true })
    await expect(edit.locator('svg')).toHaveCount(0)
    await edit.locator('.indicator').click()
    await expect(page.getByRole('dialog', { name: `更换${kind}`, exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
  }
  const [easy, other] = data.customization!.difficulty
  expect((await school.boundingBox())!.x).toBeLessThan((await sort.boundingBox())!.x)
  await school.press('Enter')
  await expect(school).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const a = group('大学').getByRole('checkbox', { name: 'A大学', exact: true })
  await page.keyboard.press('Tab'); await expect(a).toBeFocused()
  await page.keyboard.press('Space'); await expect(rows).toHaveCount(2)
  await page.keyboard.press('Escape')
  await expect(school).toBeFocused()
  await expect(school).toHaveAttribute('aria-expanded', 'false')
  await expect(school).toHaveAccessibleDescription('已选 1 项')

  await priority.click(); await group('优先度').getByRole('checkbox', { name: 'A', exact: true }).check(); await expect(rows).toHaveCount(1)
  await school.click(); await expect(priority).toHaveAttribute('aria-expanded', 'false')
  await group('大学').getByRole('checkbox', { name: 'B大学', exact: true }).check(); await expect(rows).toHaveCount(2)
  await priority.click(); await group('优先度').getByRole('checkbox', { name: 'B', exact: true }).check(); await expect(rows).toHaveCount(4)
  await difficulty.click()
  const levels = group('难度')
  await levels.getByRole('checkbox', { name: easy.label, exact: true }).check(); await expect(rows).toHaveCount(2)
  await expect(first).toBeVisible()
  await levels.getByRole('checkbox', { name: other.label, exact: true }).check(); await expect(rows).toHaveCount(4)
  await levels.getByRole('button', { name: '重置此筛选', exact: true }).click()
  await expect(difficulty).toHaveAccessibleDescription('全部')
  await expect(school).toHaveAccessibleDescription('已选 2 项')
  await page.locator('#programs-heading').click()
  await expect(difficulty).toHaveAttribute('aria-expanded', 'false')

  expect(await day.getAttribute('aria-label')).toBe(taskCount)
  await expect(overview).toHaveText(total)
  await expect(page.locator('.expense-totals')).toContainText('332 CNY')
  await page.getByRole('button', { name: '清除筛选', exact: true }).click()
  await school.click(); await a.check(); await expect(rows).toHaveCount(2)
  await day.click()
  const tasks = page.getByRole('dialog', { name: /^2026-10-01/ })
  await tasks.getByRole('button', { name: /B大学/ }).first().click()
  await expect(page.getByRole('dialog', { name: '事件 · 网申进度', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(rows).toHaveCount(4)
  await expect(school).toHaveAccessibleDescription('全部大学')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  await expect(first.getByRole('button', { name: /^网申进度/ })).toContainText('填表完成')
})

test('320px mobile waiting entry and compact program buttons open full stage details and preserve access', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 }); await seed(page)
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message))
  await expect(page.locator('tbody')).toHaveCount(0)
  await expect(page.locator('.program-mobile-card')).toHaveCount(4)
  await expect(page.getByTestId('mobile-program-003')).toContainText('当前实时进度：网推进度-部分提交')
  await expect(page.locator('.waiting-grid')).toHaveCount(0)
  await page.locator('.waiting-entry-button').click()
  await expect(page.getByRole('dialog').locator('.waiting-card')).toHaveCount(4)
  await expect(page.getByTestId('waiting-program-001')).toHaveClass(/is-offer/)
  await page.keyboard.press('Escape')
  await page.getByTestId('mobile-program-003').locator('.mobile-program-button').click()
  await expect(page.getByRole('dialog').locator('.program-stage-button')).toHaveCount(7)
  await page.getByRole('dialog').getByRole('button', { name: /^网申进度/ }).click()
  await expect(page.getByRole('dialog').getByRole('button', { name: '填表完成', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('dialog').getByRole('button', { name: '已递交', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.locator('.author-footer')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/phase22-mobile-cards.png' })
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '返回主页', exact: true }).click()
  await expect(page.locator('.author-footer')).toHaveCount(0)
  await page.getByRole('button', { name: '录取模式', exact: false }).click()
  await expect(page.locator('.author-footer')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the held waiting card follows the pointer while its placeholder stays in the grid and neighbors animate', async ({ page }) => {
  await seed(page)
  await page.getByRole('button', { name: '编辑项目顺序', exact: true }).click()
  const handle = page.getByTestId('waiting-program-002').locator('.waiting-drag')
  await handle.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const box = (await handle.boundingBox())!
  await page.mouse.move(box.x + 12, box.y + 12); await page.mouse.down()
  const ghost = page.locator('.waiting-floating')
  await expect(ghost).toBeVisible(); await expect(page.getByTestId('waiting-program-002')).toHaveClass(/is-placeholder/)
  const start = (await ghost.boundingBox())!
  await page.mouse.move(box.x + 82, box.y + 42)
  const moved = (await ghost.boundingBox())!
  expect(moved.x - start.x).toBeCloseTo(70, 0); expect(moved.y - start.y).toBeCloseTo(30, 0)
  const target = (await page.getByTestId('waiting-program-004').boundingBox())!
  await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2)
  expect(await page.locator('.waiting-grid').evaluate(el => [...el.querySelectorAll('.waiting-card')].some(card => card.getAnimations().some(a => (a.effect as KeyframeEffect).getKeyframes().some(f => 'translate' in f))))).toBe(true)
  await page.mouse.up(); await expect(ghost).toHaveCount(0)
  await page.getByRole('button', { name: '取消排序', exact: true }).click()
  await expect(page.locator('.waiting-grid .waiting-card').nth(1)).toHaveAttribute('data-waiting-id', 'program-002')
})

test('five-language mobile cost controls, filters, stage details and waiting entry fit 320px without rewriting user text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 }); await seed(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de']) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await expect(page.getByLabel('Language / 语言')).toBeEnabled() // The selected dictionary must finish before synchronous text inspection.
    if (locale === 'en' || locale === 'de') {
      expect(await page.locator('.expense-panel').innerText()).not.toMatch(/[\u3400-\u9fff]/)
      expect(await page.locator('.live-progress').first().innerText()).not.toMatch(/[\u3400-\u9fff]/)
    }
    await page.getByTestId('mobile-program-001').locator('.mobile-program-button').click()
    const detail = page.getByRole('dialog')
    await expect(detail.locator('.program-stage-button')).toHaveCount(7)
    if (locale === 'en' || locale === 'de') expect((await detail.locator('.program-stage-button strong').allTextContents()).join('')).not.toMatch(/[\u3400-\u9fff]/)
    expect(await detail.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    await page.keyboard.press('Escape')
    await page.locator('.waiting-entry-button').click()
    await expect(page.getByTestId('waiting-program-001')).toContainText('A大学')
    expect(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (locale === 'de') await page.screenshot({ path: 'test-results/phase22-waiting-de-320.png' })
    await page.keyboard.press('Escape')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (locale === 'de') await page.screenshot({ path: 'test-results/phase22-workspace-de-320.png' })
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})
