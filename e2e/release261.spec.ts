import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { APP_VERSION } from '../src/data/currentRelease'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { openStage, reloadAdmin, setViewerPassword, visitAdmin } from './helpers'
import type { AppData } from '../src/types'

const load = async (page: Page): Promise<AppData> => JSON.parse((await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY))!)
async function start(page: Page, data: AppData) {
  await page.addInitScript(({ data, key }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { data, key: STORAGE_KEY })
  await visitAdmin(page)
}

test('first visit uses browser language, English fallback, and a saved override survives reload', { tag: '@release' }, async ({ browser, baseURL }) => {
  for (const [system, actual] of [['ja-JP', 'ja'], ['zh-HK', 'zh-TW'], ['fr-FR', 'en']]) {
    const context = await browser.newContext({ baseURL, locale: system, storageState: { cookies: [], origins: [] }, viewport: { width: 320, height: 800 } })
    try {
      await context.addInitScript(value => localStorage.setItem('flamescion.release.seen.v1', value), APP_VERSION)
      const page = await context.newPage()
      await page.goto('/')
      expect(await page.evaluate(() => ({ language: navigator.language, preferred: localStorage.getItem('flamescion.language.v1') }))).toEqual({ language: system, preferred: null })
      await expect(page.getByLabel('Language / 语言')).toHaveValue(actual)
      await expect(page.locator('html')).toHaveAttribute('lang', actual)
      if (system === 'fr-FR') {
        await page.getByLabel('Language / 语言').selectOption('de')
        await expect(page.locator('html')).toHaveAttribute('lang', 'de')
        await page.reload()
        await expect(page.getByLabel('Language / 语言')).toHaveValue('de')
      }
    } finally { await context.close() }
  }
})

test('interview follow-ups keep the main status, light up the calendar and waiting cards without losing the crest, and refresh without saving', { tag: '@release' }, async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-20T12:00:00'))
  const data = extended(createInitialData())
  data.programs = data.programs.slice(0, 2)
  const [a, b] = data.programs
  a.waiting = { source: 'application', color: 'sky' }
  a.stages.application.date = '2026-11-10'
  a.stages.admission.status = '等待中'
  b.stages.admission = { ...b.stages.admission, status: 'WL', admissionEvents: [{ id: 'untracked-interview', kind: '面试', date: '2026-12-03' }] }
  await start(page, data)
  const card = page.getByTestId(`waiting-${a.id}`), calendar = page.locator('.calendar-panel')
  await expect(card).toContainText('已等待 10 天')
  await expect(page.getByTestId(`interview-${b.id}`)).toContainText('时间待定')
  await openStage(page, a.id, /^录取状态/)
  const editor = page.getByRole('dialog', { name: '事件 · 录取状态' })
  await expect(editor.locator('.status-option')).toHaveCount(4)
  await expect(editor.getByRole('button', { name: '等待中', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await editor.getByRole('button', { name: '添加跟进事项' }).click()
  await editor.getByLabel('跟进类型 1', { exact: true }).selectOption('补充材料')
  await editor.getByLabel('事项日期 1', { exact: true }).fill('2026-11-24')
  await editor.getByRole('button', { name: '添加跟进事项' }).click()
  await editor.getByLabel('跟进类型 2', { exact: true }).selectOption('面试')
  await editor.getByLabel('事项日期 2', { exact: true }).fill('2026-11-28')
  await editor.getByLabel('面试时间 2', { exact: true }).fill('14:30')
  await editor.getByRole('button', { name: '保存', exact: true }).click()
  await expect(editor).toHaveCount(0)
  const saved = await load(page)
  expect(saved.programs[0].stages.admission).toMatchObject({ status: '等待中', admissionEvents: [{ kind: '补充材料', date: '2026-11-24' }, { kind: '面试', date: '2026-11-28', time: '14:30' }] })
  await expect(card).toHaveClass(/is-interview/)
  await expect(card).not.toHaveClass(/is-offer/)
  await expect(card).not.toContainText('已等待')
  await expect(card.locator('.waiting-school-mark')).toBeVisible()
  await expect(card.locator('.waiting-interview-time')).toContainText('14:30')
  await page.setViewportSize({ width: 320, height: 860 })
  await page.locator('.waiting-entry-button').click()
  const mobileWaiting = page.getByRole('dialog', { name: '美好即将抵达......', exact: true })
  await expect(mobileWaiting.getByTestId(`waiting-${a.id}`).locator('.waiting-interview-time')).toContainText('14:30')
  const time = (await card.locator('.waiting-interview-time').boundingBox())!, crest = (await card.locator('.waiting-school-mark').boundingBox())!
  expect(time.x + time.width).toBeLessThanOrEqual(crest.x)
  expect(await mobileWaiting.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await mobileWaiting.screenshot({ path: 'test-results/261-interview-320.png' })
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 1440, height: 1080 })
  await expect(card).toBeVisible()
  const day = page.getByTestId('day-2026-11-28')
  await expect(day).toHaveClass(/has-interview/)
  await expect(day).toHaveAccessibleName(/含 1 场面试/)
  await calendar.getByRole('button', { name: /最近的面试/ }).click()
  const tasks = page.getByRole('dialog', { name: /2026-11-28/ })
  await expect(tasks.locator('.day-task-interview')).toContainText('14:30')
  await tasks.getByRole('button', { name: '关闭', exact: true }).click()
  const toolbar = page.locator('.waiting-toolbar')
  await expect(toolbar.getByLabel('等待排列方式')).toBeVisible()
  const editOrder = await toolbar.getByRole('button', { name: '编辑项目顺序' }).boundingBox()
  const sort = await toolbar.getByLabel('等待排列方式').boundingBox()
  expect(Math.abs(editOrder!.y - sort!.y)).toBeLessThan(2)
  expect(await toolbar.getByRole('button', { name: '庆祝', exact: true }).evaluate(el => el.nextElementSibling?.textContent)).toBe('刷新状态')
  const newest = structuredClone(saved)
  newest.programs[0].stages.admission.status = 'Offer'
  newest.programs[0].stages.admission.offerDate = '2026-11-20'
  // Simulate an updated local archive without a polling or cross-tab event.
  await page.evaluate(({ key, value }) => localStorage.setItem(key, JSON.stringify(value)), { key: STORAGE_KEY, value: newest })
  await expect(card).toHaveClass(/is-interview/)
  await toolbar.getByRole('button', { name: '刷新状态', exact: true }).click()
  await expect(page.locator('.waiting-panel')).toContainText('等待状态已刷新')
  await expect(card).toHaveClass(/is-offer/)
  await expect(day).not.toHaveClass(/has-interview/)
  expect(await load(page)).toEqual(newest)

  await setViewerPassword(page)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('button', { name: '返回主页', exact: true }).click()
  await page.getByRole('button', { name: /^详细模式/ }).click()
  await expect(page.getByRole('button', { name: '查看敏感信息' })).toBeVisible()
  await expect(page.locator('.calendar-interview-banner, .waiting-card.is-interview')).toHaveCount(0)
  await expect(page.locator('.app-shell')).not.toContainText('14:30')
})

test('mobile tag shortcuts, all-submitted congratulations and configurable settlement preserve payment data', { tag: '@release' }, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 860 })
  const data = extended(createInitialData())
  data.programs = data.programs.slice(0, 2)
  const [p, q] = data.programs
  Object.assign(p.stages.recommendation, { status: '全部提交', recommenders: [{ name: 'Isolated recommender', communicated: true, submitted: false }] })
  q.stages.recommendation.status = '部分提交'
  p.stages.fee.status = q.stages.fee.status = '已缴费'
  Object.assign(p.stages.fee.money!, { actual: 25, actualCurrency: 'EUR' })
  q.stages.fee.money!.actual = 156
  await start(page, data)
  const card = page.getByTestId(`mobile-${p.id}`)
  for (const [kind, tag, radio] of [['难度', 'A0', 'A0彩票'], ['优先度', 'E', 'E']]) {
    await card.getByRole('button', { name: `更换${kind}：1`, exact: true }).click()
    const dialog = page.getByRole('dialog', { name: `更换${kind}`, exact: true })
    const label = kind === '难度' ? data.customization!.difficulty.find(t => t.id === tag)!.label : radio
    await dialog.getByRole('radio', { name: label, exact: true }).check()
    await dialog.getByRole('button', { name: '保存', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(card).toContainText(label)
  }
  expect((await load(page)).programs[0]).toMatchObject({ priority: 'E', difficultyCode: 'A0', stages: p.stages })
  const board = page.locator('.recommendation-board')
  await expect(board).toContainText('Isolated recommender')
  await expect(board.locator('.recommendation-complete')).toHaveCount(0)
  await openStage(page, q.id, /^网推进度/)
  const editor = page.getByRole('dialog', { name: '事件 · 网推进度' })
  await editor.getByRole('button', { name: '全部提交', exact: true }).click()
  await editor.getByRole('button', { name: '保存', exact: true }).click()
  await expect(board).toContainText('你已经完成了所有推荐信的提交工作，祝你offer雨下不停！')
  const before = await load(page)
  await page.getByRole('button', { name: '管理院校、标签与档位', exact: true }).click()
  const config = page.getByRole('dialog', { name: '管理院校、标签与档位' })
  await config.getByRole('button', { name: '网推多选项', exact: true }).click()
  const currency = config.getByLabel('结算币种', { exact: true })
  await expect(currency.getByRole('option')).toHaveCount(20)
  await expect(currency).toHaveValue('CNY')
  await currency.selectOption('EUR')
  await config.getByLabel('手动结算汇率', { exact: true }).fill('7.8')
  expect(await config.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await config.getByRole('button', { name: '保存配置', exact: true }).click()
  await expect(config).toHaveCount(0)
  await expect(page.locator('.expense-totals')).toContainText('45 EUR')
  expect(await load(page)).toEqual({ ...before, expenseSettlement: { currency: 'EUR', cnyPerUnit: 7.8 } })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await reloadAdmin(page)
  await expect(page.locator('.expense-totals')).toContainText('45 EUR')
  await page.getByRole('button', { name: '管理员使用说明', exact: true }).click()
  await expect(page.getByRole('dialog').locator('#guide-progress')).toContainText('手动')
  await expect(page.getByRole('dialog').locator('#guide-progress')).toContainText('实际费用结算')
})
