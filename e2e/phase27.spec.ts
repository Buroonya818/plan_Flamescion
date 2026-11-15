import { expect, test } from '@playwright/test'
import { createInitialData, parseBackup, STORAGE_KEY } from '../src/lib/domain'
import { enterAdmin, visitAdmin } from './helpers'
import { WAITING_COLORS } from '../src/lib/waiting'

test('waiting uses gray date states, eight saved pastel choices, festive Offers and cancel without changing business timestamps', async ({ page }) => {
  const data = createInitialData()
  for (let i = 0; i < 4; i++) data.programs[i].waiting = { source: 'application' }
  data.programs[1].stages.application.date = '9999-01-01'
  data.programs[2].stages.application.date = '2026-01-01'
  data.programs[3].stages.application.date = '2026-01-01'; data.programs[3].stages.admission.status = 'Offer'; data.programs[3].stages.admission.offerDate = '2026-02-01'
  data.programs[3].waiting!.frozen = { start: '2026-01-01', end: '2026-02-01', recorded: false }
  data.updatedAt = '2026-02-01T00:00:00.000Z'
  expect(parseBackup(data)).toEqual(data)
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page)
  for (const id of [1, 2]) { const card = page.getByTestId(`waiting-program-00${id}`); await expect(card).toHaveClass(/is-inactive/); await expect(card.getByRole('button', { name: /卡片颜色/ })).toHaveCount(0) }
  await expect(page.getByTestId('waiting-program-004')).toHaveClass(/is-offer/)
  const original = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
  const active = page.getByTestId('waiting-program-003')
  await active.getByRole('button', { name: '卡片颜色 3', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '卡片颜色', exact: true })
  await expect(dialog).not.toContainText('八种浅色只改变卡片外观')
  await expect(dialog.locator('input[type="radio"]:not([value="university"])')).toHaveCount(8)
  await expect(dialog.getByRole('radio', { name: '校徽特色方案（实验）', exact: true })).toBeEnabled()
  for (const color of WAITING_COLORS) {
    await dialog.getByRole('radio', { name: color.label, exact: true }).check()
    await expect(dialog.getByRole('radio', { name: color.label, exact: true })).toBeChecked()
  }
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)).toEqual(original)
  await active.getByRole('button', { name: '卡片颜色 3', exact: true }).click()
  await dialog.getByRole('radio', { name: '丁香紫', exact: true }).check()
  await dialog.getByRole('button', { name: '保存颜色', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  await expect(active).toHaveCSS('background-color', 'rgb(238, 221, 249)')
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
  expect(saved).toEqual({ ...original, programs: original.programs.map((p: any) => p.id === 'program-003' ? { ...p, waiting: { ...p.waiting, color: 'lilac' } } : p) })
  await page.reload(); await enterAdmin(page)
  await expect(active).toHaveCSS('background-color', 'rgb(238, 221, 249)')
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('button', { name: '进入详细模式', exact: true }).click()
  await expect(page.getByRole('button', { name: /卡片颜色/ })).toHaveCount(0)
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)).toEqual(saved)
})

test('celebrations are user-triggered, finite and random, while the real blue progress width never pretends to advance', async ({ page }) => {
  const data = createInitialData(); data.programs[0].stages.application.status = '已递交'
  await page.addInitScript(({ key, data }) => localStorage.setItem(key, JSON.stringify(data)), { key: STORAGE_KEY, data })
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await expect(page.getByTestId('celebration')).toHaveCount(0)
  expect(await page.getByRole('button', { name: '庆祝', exact: true }).evaluate(el => el.previousElementSibling?.textContent)).toBe('最终决策')
  expect(await page.getByRole('button', { name: '最终决策', exact: true }).evaluate(el => el.previousElementSibling?.textContent)).toBe('新建等待记录表')
  const bar = page.locator('.overview-progress .track > span'), width = await bar.evaluate(el => (el as HTMLElement).style.width)
  expect(await bar.evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('application-forward')
  await page.evaluate(() => { Math.random = () => .1 })
  await page.getByRole('button', { name: '庆祝', exact: true }).click()
  await expect(page.getByTestId('celebration')).toHaveClass(/celebration-fireworks/)
  await expect(page.getByTestId('celebration').locator('i')).toHaveCount(48)
  await expect(page.getByTestId('celebration')).toHaveCount(0, { timeout: 4000 })
  await page.evaluate(() => { Math.random = () => .9 })
  await page.getByRole('button', { name: '庆祝', exact: true }).click()
  await expect(page.getByTestId('celebration')).toHaveClass(/celebration-starlight/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('button', { name: '庆祝', exact: true }).click()
  await expect(page.getByTestId('celebration')).toHaveClass(/celebration-still/)
  await expect(page.getByTestId('celebration').locator('i')).toHaveCount(0)
  expect(await bar.evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('none')
  expect(await bar.evaluate(el => (el as HTMLElement).style.width)).toBe(width)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('mobile knowledge defaults to compact filters, keeps conditions on collapse and scrolls the whole tool area out of the way in five languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 }); await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de']) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.locator('.advanced-toolbar > .button').nth(2).click()
    const dialog = page.getByRole('dialog'), toggle = dialog.locator('.university-filter-toggle'), scroller = dialog.locator('.university-body')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(dialog.locator('.university-filters')).toBeHidden()
    expect(await scroller.evaluate(el => el.clientHeight)).toBeGreaterThan(400)
    await toggle.click(); await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await dialog.getByRole('searchbox').fill('Princeton')
    await expect(dialog.locator('.university-card')).toHaveCount(1)
    await toggle.click(); await expect(dialog.locator('.university-card')).toHaveCount(1)
    await toggle.click(); await expect(dialog.getByRole('searchbox')).toHaveValue('Princeton')
    await dialog.getByRole('searchbox').fill('')
    await scroller.evaluate(el => { el.scrollTop = 600 })
    expect((await toggle.boundingBox())!.y).toBeLessThan((await scroller.boundingBox())!.y)
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await scroller.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (locale === 'de') await dialog.screenshot({ path: 'test-results/phase27-mobile-knowledge-de-320.png' })
    await dialog.locator('.modal-heading .icon-button').click(); await expect(dialog).toHaveCount(0)
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('quick guide immediately follows the quotation, covers editing safely and links both manuals to credited external resources', async ({ page }) => {
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const selector of ['.user-manual-button', '.advanced-toolbar > .button:first-child']) {
    await page.locator(selector).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.locator('section[id$="-quick"]')).toContainText('不用再建一个')
    if (selector === '.user-manual-button') {
      expect(await dialog.locator('#manual-start').evaluate(el => el.lastElementChild?.className)).toBe('manual-quotation')
      expect(await dialog.locator('#manual-start').evaluate(el => el.nextElementSibling?.id)).toBe('manual-quick')
    }
    await expect(dialog.locator('section[id$="-quick"]')).toContainText('勾的是还缺什么')
    for (const url of ['https://cptmap.com/', 'https://www.shenmoai.com/', 'https://www.mihoyo.com/', 'https://www.hoyoverse.com/']) await expect(dialog.locator('.manual-extra-links').getByRole('link', { name: url, exact: true })).toHaveAttribute('href', url)
    await expect(dialog.locator('.historical-art-credits')).toContainText('神帝宇')
    await expect(dialog.locator('.historical-art-credits')).toContainText('给你柠檬椰果养乐多你会跟我玩吗')
    await expect(dialog.locator('.guide-section').last()).toHaveAttribute('id', /-links$/)
    await dialog.locator('.modal-heading .icon-button').click(); await expect(dialog).toHaveCount(0)
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})
