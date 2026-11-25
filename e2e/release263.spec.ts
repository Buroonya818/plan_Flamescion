import { expect, test } from '@playwright/test'
import { UNIVERSITIES } from '../src/data/universities'
import { STORAGE_KEY } from '../src/lib/domain'
import { visitAdmin } from './helpers'

test.use({ hasTouch: true, reducedMotion: 'reduce' })

test('compare five universities across region filters, searches and pages without borrowing ranks or writing data', { tag: '@release' }, async ({ page }) => {
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  const unexpected: string[] = []
  page.on('pageerror', e => unexpected.push(e.message))
  page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method()) || /^https?:/.test(r.url()) && new URL(r.url()).origin !== 'http://127.0.0.1:5173') unexpected.push(r.url()) })
  const open = page.getByRole('button', { name: '院校知识库', exact: true })
  await open.click()
  const kb = page.getByRole('dialog', { name: '院校知识库' }), search = kb.getByRole('searchbox'), regions = kb.locator('.destination-trigger')
  const option = (code: string) => kb.getByRole('option', { name: new RegExp(`^${code}`) })
  const checkbox = (id: string) => kb.locator(`[data-university-id="${id}"]`).getByRole('checkbox')
  const add = async (query: string, id: string) => { await search.fill(query); await checkbox(id).check() }
  const compare = kb.getByRole('button', { name: /^大学对比/ }), dialog = page.getByRole('dialog', { name: '大学对比', exact: true })
  await regions.press('ArrowDown')
  await expect(kb.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true')
  await page.keyboard.type('are'); await expect(option('ARE')).toBeFocused(); await page.keyboard.press('Space')
  await option('THA').click(); await expect(option('ARE')).toHaveAttribute('aria-selected', 'true'); await expect(option('THA')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Escape'); await expect(regions).toBeFocused()
  await expect(kb.locator('.university-card')).toHaveCount(UNIVERSITIES.filter(u => ['ARE', 'THA'].includes(u.country)).length)
  await add('NYUAD', 'nyu-abudhabi'); await add('Chulalongkorn', 'chulalongkorn')
  await regions.click(); await kb.getByRole('option', { name: '全部目的地', exact: true }).click()
  await option('USA').click(); await option('HKG').click(); await page.keyboard.press('Tab')
  await expect(kb.getByLabel('院校浏览顺序', { exact: true })).toBeFocused()
  await expect(kb.locator('.university-card')).toHaveCount(0); await expect(compare).toContainText('2/5')
  await search.fill(''); await kb.getByLabel('院校浏览顺序', { exact: true }).selectOption('qs')
  await kb.getByRole('button', { name: '下一页', exact: true }).click(); await expect(kb.locator('.university-count')).toContainText('第 2 /')
  await add('HKU', 'hkg-universityofhongkong'); await expect(kb.locator('.university-count')).toContainText('第 1 /')
  await add('Harvard', 'usa-harvarduniversity'); await add('UMass System', 'usa-universityofmassachusetts')
  await search.fill('University of Massachusetts Amherst')
  const sixth = checkbox('usa-universityofmassachusettsamherst')
  await expect(sixth).toBeDisabled(); await expect(compare).toContainText('5/5'); await compare.click()
  const table = dialog.getByRole('table', { name: '本校排名对照表' })
  await expect(table.getByRole('rowheader')).toHaveText(['QS 2027', 'THE 2027', 'U.S. News Global 2026–2027', 'ARWU 2026', 'CSRankings 2016–2026', 'U.S. News National Universities 2027'])
  expect(await table.locator('th[data-university-id]').evaluateAll(headers => headers.map(h => h.getAttribute('data-university-id')))).toEqual(['nyu-abudhabi', 'chulalongkorn', 'hkg-universityofhongkong', 'usa-harvarduniversity', 'usa-universityofmassachusetts'])
  for (const [i, ranks] of [
    ['NA', '212', '11', '5', 'NA'], ['NA', '501–550', '33', '6', '=143'], ['NA', '=491', '40', '1', 'NA'],
    ['NA', '601–700', '62', '1', 'NA'], ['214', '615', '65', '63', 'NA'], ['不适用', '不适用', '不适用', '3', 'NA'],
  ].entries()) await expect(table.locator('tbody tr').nth(i).getByRole('cell')).toHaveText(ranks)
  await dialog.screenshot({ path: 'test-results/263-comparison-desktop.png' })
  await table.locator('[data-university-id="usa-harvarduniversity"] button').click()
  await expect(table.locator('[data-university-id="usa-universityofmassachusetts"] button')).toBeFocused()
  await page.keyboard.press('Escape'); await expect(compare).toBeFocused(); await expect(sixth).toBeEnabled()
  await sixth.check(); await compare.click(); await expect(table.locator('tbody tr').last().getByRole('cell').last()).toHaveText('=59')
  await dialog.getByRole('button', { name: '清空对比' }).click(); await expect(dialog).toContainText('还没有选校'); await expect(table).toHaveCount(0)
  await dialog.getByRole('button', { name: '继续选校' }).click(); await expect(sixth).not.toBeChecked(); await expect(compare).toContainText('0/5')
  await sixth.check(); await kb.getByRole('button', { name: '关闭', exact: true }).click(); await open.click()
  await expect(compare).toContainText('0/5'); await expect(regions).toContainText('全部目的地')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  expect(unexpected).toEqual([])
})

for (const [locale, title] of [['zh-CN', '大学对比'], ['zh-TW', '大學對比'], ['en', 'Compare universities'], ['ja', '大学を比較'], ['de', 'Hochschulvergleich']] as const) {
  test(`320px ${locale} comparison supports touch, localized names and table-only scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 820 }); await visitAdmin(page)
    const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
    await page.getByLabel('Language / 语言').selectOption(locale); await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await page.locator('.advanced-toolbar > .button').nth(2).tap()
    const kb = page.locator('.university-modal'), filters = kb.locator('.university-filter-toggle')
    await filters.tap(); await kb.locator('.destination-trigger').tap()
    for (const code of ['THA', 'HKG']) await kb.getByRole('option', { name: new RegExp(`^${code}`) }).tap()
    await kb.locator('.destination-trigger').tap(); await filters.tap()
    for (const id of ['chulalongkorn', 'hkg-universityofhongkong']) await kb.locator(`[data-university-id="${id}"] .compare-choice`).tap()
    await kb.getByRole('button', { name: new RegExp(title) }).tap()
    const comparison = page.getByRole('dialog', { name: title, exact: true }), scroll = comparison.getByRole('region')
    const lastColumn = comparison.locator('[data-university-id="hkg-universityofhongkong"]')
    await expect(lastColumn).toContainText(UNIVERSITIES.find(u => u.id === 'hkg-universityofhongkong')!.names[locale])
    expect(await comparison.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await scroll.evaluate(el => { el.scrollLeft = el.scrollWidth }); expect(await scroll.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
    if (locale === 'en' || locale === 'de') expect(await comparison.innerText()).not.toMatch(/[\u3400-\u9fff]/)
    if (locale === 'de') await comparison.screenshot({ path: 'test-results/263-comparison-de-320.png' })
    await lastColumn.getByRole('button').tap(); await comparison.locator('.modal-footer .primary').tap()
    await expect(kb.locator('[data-university-id="chulalongkorn"] input')).toBeChecked(); await expect(kb.locator('[data-university-id="hkg-universityofhongkong"] input')).not.toBeChecked()
    expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  })
}
