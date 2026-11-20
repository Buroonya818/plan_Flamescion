import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import type { AppData } from '../src/types'
import { enterAdmin, reloadAdmin } from './helpers'

async function seed(page: Page, data = createInitialData()) {
  await page.addInitScript(({ key, value }) => {
    if (!sessionStorage.getItem('phase15-seeded')) { localStorage.setItem(key, value); sessionStorage.setItem('phase15-seeded', 'yes') }
  }, { key: STORAGE_KEY, value: JSON.stringify(data) })
  await page.goto('/'); await enterAdmin(page)
}
async function progress(page: Page, stage: string, serial = 1) {
  await page.getByTestId(`row-program-${String(serial).padStart(3, '0')}`).getByRole('button', { name: new RegExp(`^${stage}：`) }).click()
  return page.getByRole('dialog')
}
async function recommendations(page: Page) {
  await expect(page.getByRole('button', { name: '编辑网推选项', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: '管理院校、标签与档位', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '网推多选项与交易货币设置', exact: true }).click()
  await expect(dialog.getByRole('button', { name: '保存选项', exact: true })).toHaveCount(0)
  return dialog
}

test('waiting choices persist, Offer freezes a snapshot, admission view shows duration, rejection retains frozen tracking', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-10-26T12:00:00') })
  const data = createInitialData(); data.programs[0].stages.application.date = '2026-09-01'; data.programs[0].stages.fee.date = '2026-09-05'
  await seed(page, data)
  await page.getByRole('button', { name: '新建等待记录表', exact: true }).click()
  let dialog = page.getByRole('dialog')
  await dialog.getByLabel('计时起点', { exact: true }).selectOption('application')
  await dialog.getByRole('button', { name: '保存等待设置', exact: true }).click()
  await expect(page.getByTestId('waiting-program-001')).toContainText('已等待 55 天')
  dialog = await progress(page, '录取状态')
  await dialog.getByRole('button', { name: 'Offer', exact: true }).click()
  await dialog.getByLabel('录取日期', { exact: false }).fill('2026-09-30')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByTestId('waiting-program-001')).toContainText('Offer 用时 29 天')
  await page.locator('.waiting-panel').screenshot({ path: 'test-results/phase15-waiting-offer.png' })
  dialog = await progress(page, '网申进度')
  await dialog.getByLabel('计划日期', { exact: false }).fill('2026-09-20')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByTestId('waiting-program-001')).toContainText('Offer 用时 29 天')
  await reloadAdmin(page)
  await expect(page.getByTestId('waiting-program-001')).toContainText('Offer 用时 29 天')
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '返回主页', exact: true }).click()
  await page.getByRole('button', { name: '录取模式', exact: false }).click()
  await expect(page.locator('.offer-card')).toContainText('Offer 用时 29 天')
  await page.getByRole('button', { name: '返回模式选择', exact: true }).click(); await enterAdmin(page)
  dialog = await progress(page, '录取状态')
  await dialog.getByRole('button', { name: '拒信', exact: true }).click()
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByTestId('waiting-program-001')).toHaveClass(/is-rejected/)
  await expect(page.getByTestId('waiting-program-001')).toContainText('再接再厉')
  expect((JSON.parse((await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY))!) as AppData).programs[0].waiting?.frozen).toBeDefined()
})

test('calendar urgency grades red to green only for pending dates and completed tasks disappear', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-10-16T12:00:00') })
  const data = createInitialData()
  const dates = ['2026-10-15', '2026-10-16', '2026-10-19', '2026-10-23', '2026-10-30']
  dates.forEach((date, n) => { data.programs[n].stages.ps.date = date })
  await seed(page, data)
  const colors = await Promise.all(dates.map(date => page.getByTestId(`day-${date}`).locator('.task-count').evaluate(el => getComputedStyle(el).backgroundColor)))
  expect(colors[0]).toBe(colors[1]); expect(new Set(colors).size).toBe(4)
  const countStyle = await page.getByTestId('day-2026-10-15').locator('.task-count').evaluate(el => { const s = getComputedStyle(el); return { border: s.borderTopColor, background: s.backgroundColor, text: s.color } })
  expect(countStyle.border).toBe(countStyle.background); expect(countStyle.text).toBe('rgb(255, 255, 255)')
  await expect(page.getByTestId('day-2026-10-15')).toHaveAttribute('title', '逾期待办')
  await expect(page.getByTestId('day-2026-10-16')).toHaveAttribute('title', '今日待办')
  await expect(page.getByTestId('day-2026-10-30')).toHaveAttribute('title', '时间较充裕')
  await expect(page.getByTestId('day-2026-10-17')).not.toHaveAttribute('style', /background-color/)
  await page.getByTestId('day-2026-10-16').click()
  await page.getByRole('dialog').locator('.day-task').click()
  await page.getByRole('dialog').getByRole('button', { name: '材料已备全', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByTestId('day-2026-10-16').locator('.task-count')).toHaveCount(0)
  await page.locator('.calendar-panel').screenshot({ path: 'test-results/phase15-calendar-desktop.png' })
})

test('recommendation options can be renamed, added, removed and canceled without losing unrelated selections', async ({ page }) => {
  const data = createInitialData()
  for (const p of data.programs.slice(0, 2)) { p.stages.recommendation.status = '部分提交'; p.stages.recommendation.missing = ['WM', '校内'] }
  await seed(page, data)
  let dialog = await recommendations(page)
  await dialog.getByLabel('选项名称 1', { exact: true }).fill('导师推荐')
  await dialog.getByRole('button', { name: '添加网推选项', exact: true }).click()
  await dialog.getByLabel('选项名称 4', { exact: true }).fill('第二封推荐')
  page.once('dialog', async confirmation => { expect(confirmation.message()).toContain('2 个专业'); await confirmation.accept() })
  await dialog.getByRole('button', { name: '删除选项 3', exact: true }).click()
  await dialog.getByRole('button', { name: '难度 / 优先度标签', exact: true }).click()
  await dialog.getByLabel('priority标签名称 1', { exact: true }).fill('联合草稿标签')
  await dialog.getByRole('button', { name: '网推多选项与交易货币设置', exact: true }).click()
  await expect(dialog.getByLabel('选项名称 1', { exact: true })).toHaveValue('导师推荐')
  await dialog.getByRole('button', { name: '保存配置', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  for (const serial of ['001', '002']) await expect(page.getByTestId(`row-program-${serial}`)).toContainText('缺：导师推荐')
  dialog = await progress(page, '网推进度')
  await expect(dialog.getByLabel('导师推荐', { exact: true })).toBeChecked()
  await expect(dialog.getByLabel('校内', { exact: true })).toHaveCount(0)
  await dialog.getByLabel('第二封推荐', { exact: true }).check()
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  const saved = JSON.parse((await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY))!) as AppData
  expect(saved.customization!.priority[0].label).toBe('联合草稿标签')
  dialog = await recommendations(page); await dialog.getByLabel('选项名称 1', { exact: true }).fill('取消草稿')
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  await reloadAdmin(page)
  await expect(page.getByTestId('row-program-001')).toContainText('导师推荐 · 暂未联系')
  await expect(page.getByTestId('row-program-001')).toContainText('第二封推荐 · 暂未联系')
  await expect(page.locator('tbody')).not.toContainText('取消草稿')
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '进入详细模式', exact: true }).click()
  await expect(page.getByRole('button', { name: '编辑网推选项', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '新建等待记录表', exact: true })).toHaveCount(0)
})

test('new waiting and recommendation dialogs localize in five languages and fit a 320px phone', async ({ page }) => {
  await seed(page)
  await recommendations(page)
  await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 320, height: 950 })
  for (const [locale, waiting, recommendationTab] of [
    ['zh-CN', '新建等待记录表', '网推多选项与交易货币设置'],
    ['zh-TW', '新建等待記錄表', '網推多選項與交易貨幣設置'],
    ['en', 'New waiting record', 'Recommendation options and currency settings'],
    ['ja', '待機記録を新規作成', '推薦状の選択肢と取引通貨設定'],
    ['de', 'Neuen Warteeintrag anlegen', 'Empfehlungsoptionen und Währungseinstellungen'],
  ]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.locator('.waiting-entry-button').click()
    await page.getByRole('button', { name: waiting, exact: true }).click()
    if (locale === 'en' || locale === 'de') {
      const uiText = await page.getByRole('dialog').last().evaluate(el => { const copy = el.cloneNode(true) as HTMLElement; copy.querySelectorAll('[data-verbatim]').forEach(node => node.remove()); return copy.textContent })
      expect(uiText).not.toMatch(/[\u3400-\u9fff]/)
      await expect(page.getByRole('dialog').last().locator('option[data-verbatim]').first()).toContainText(locale === 'en' ? 'National University of Singapore' : '新加坡国立大学')
    }
    expect(await page.getByRole('dialog').last().evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (locale === 'de') await page.getByRole('dialog').last().screenshot({ path: 'test-results/phase15-waiting-dialog-de-mobile.png' })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.locator('.advanced-toolbar .button.primary').click()
    await page.getByRole('dialog').getByRole('button', { name: recommendationTab, exact: true }).click()
    if (locale === 'en' || locale === 'de') expect(await page.getByRole('dialog').innerText()).not.toMatch(/[\u3400-\u9fff]/)
    expect(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await page.getByRole('dialog').locator('.advanced-body').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (locale === 'de') await page.getByRole('dialog').screenshot({ path: 'test-results/phase156-advanced-recommendations-de.png' })
    await page.keyboard.press('Escape')
  }
  await page.screenshot({ path: 'test-results/phase15-waiting-de-mobile.png' })
})
