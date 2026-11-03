import { expect, test } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { enterAdmin, setViewerPassword, visitAdmin } from './helpers'
import themes from '../src/data/universityThemes.json' with { type: 'json' }

test('recommendation states have distinct orange, purple and yellow badges and desktop supporting panels share their height', async ({ page }) => {
  const data = createInitialData()
  data.programs.slice(0, 3).forEach((program, index) => { program.stages.recommendation.recommenders = [{ name: 'Professor 自填', communicated: index > 0, submitted: false, ...(index === 2 ? { pending: true } : {}) }] })
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page)
  const board = page.locator('.recommendation-board'), expenses = page.locator('.expense-panel')
  await expect(board.locator('[data-status="uncontacted"]')).toHaveText('暂未联系')
  await expect(board.locator('[data-status="uncontacted"]')).toHaveCSS('background-color', 'rgb(255, 237, 213)')
  await expect(board.locator('[data-status="communicated"]')).toHaveText('已沟通递交')
  await expect(board.locator('[data-status="communicated"]')).toHaveCSS('background-color', 'rgb(243, 232, 255)')
  await expect(board.locator('[data-status="pending"]')).toHaveText('暂未提交')
  await expect(board.locator('[data-status="pending"]')).toHaveCSS('background-color', 'rgb(254, 243, 199)')
  const a = await board.boundingBox(), b = await expenses.boundingBox()
  expect(Math.abs(a!.height - b!.height)).toBeLessThan(1)
  expect(Math.abs(a!.y - b!.y)).toBeLessThan(1)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.setViewportSize({ width: 320, height: 900 })
  const mobileBoard = await board.boundingBox(), mobileExpenses = await expenses.boundingBox()
  expect(mobileExpenses!.y).toBeGreaterThanOrEqual(mobileBoard!.y + mobileBoard!.height)
  expect(await board.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('the optional crest theme keeps eight colors, stays below the marquee, persists without business timestamps and does not restore a hidden school', async ({ page }) => {
  const data = createInitialData(), program = data.programs[16], unsupported = data.programs[0]
  for (const p of [program, unsupported]) { p.stages.application.date = '2026-10-01'; p.waiting = { source: 'application' } }
  const logoRequests: string[] = []
  page.on('request', request => { if (/\/university-logos\/.*\.png/.test(request.url())) logoRequests.push(request.url()) })
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page)
  expect(logoRequests).toEqual([])
  const card = page.getByTestId(`waiting-${program.id}`), other = page.getByTestId(`waiting-${unsupported.id}`)
  await other.getByRole('button', { name: '卡片颜色 1', exact: true }).click()
  let dialog = page.getByRole('dialog', { name: '卡片颜色', exact: true })
  await expect(dialog.getByRole('radio')).toHaveCount(9)
  await expect(dialog.getByRole('radio', { name: '校徽特色方案（实验）', exact: true })).toBeEnabled()
  await expect(dialog).toContainText('此院校暂无可用校徽，仍可使用已核实的学校特色配色。')
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  const before = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
  await card.getByRole('button', { name: '卡片颜色 17', exact: true }).click()
  dialog = page.getByRole('dialog', { name: '卡片颜色', exact: true })
  await dialog.getByRole('radio', { name: '校徽特色方案（实验）', exact: true }).check()
  await dialog.getByRole('button', { name: '保存颜色', exact: true }).click(); await expect(dialog).toHaveCount(0)
  const mark = card.locator('.waiting-school-mark')
  await expect(mark).toHaveAttribute('src', '/university-logos/gbr-imperialcollegelondon.png')
  await expect(mark).toHaveCSS('opacity', '0.16'); await expect(mark).toHaveCSS('pointer-events', 'none')
  await expect(mark).toBeVisible()
  await expect.poll(() => mark.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  const title = await card.locator('.waiting-name').boundingBox(), image = await mark.boundingBox(), box = await card.boundingBox()
  expect(image!.y).toBeGreaterThanOrEqual(title!.y + title!.height)
  expect(image!.x).toBeGreaterThan(box!.x + box!.width / 2)
  const palette = themes.records.find(row => row.id === 'gbr-imperialcollegelondon')!
  expect(await card.evaluate(el => (el as HTMLElement).style.backgroundColor)).toBe(`rgb(${palette.background.match(/[0-9a-f]{2}/g)!.map(channel => parseInt(channel, 16)).join(', ')})`)
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
  expect(saved.updatedAt).toBe(before.updatedAt); expect(saved.programs[16].updatedAt).toBe(before.programs[16].updatedAt)
  expect(saved.programs[16].waiting.color).toBe('university')
  await card.screenshot({ path: 'test-results/phase29-crest-theme.png' })
  await page.reload(); await enterAdmin(page); await expect(mark).toBeVisible()
  await setViewerPassword(page)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('button', { name: '返回主页', exact: true }).click()
  await page.getByRole('button', { name: /^详细模式 / }).click()
  await expect(page.locator('.waiting-school-mark')).toHaveCount(0)
  await expect(page.locator('.waiting-panel')).not.toContainText('帝国理工')
  expect((await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)).programs[16].waiting.color).toBe('university')
})

test('knowledge loads reviewed local marks on demand and a failed image preserves the complete school reference', async ({ page }) => {
  await page.route('**/university-logos/usa-harvarduniversity.png', route => route.abort())
  const external: string[] = []
  page.on('request', request => { if (/wikimedia\.org|wikidata\.org/.test(request.url())) external.push(request.url()) })
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '院校知识库', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '院校知识库', exact: true })
  await dialog.getByLabel('搜索院校', { exact: true }).fill('Harvard')
  const card = dialog.locator('[data-university-id="usa-harvarduniversity"]')
  await expect(card).toContainText('Harvard University')
  await expect(card.locator('.university-mark')).toHaveCount(0)
  await expect(dialog.getByRole('link', { name: '校徽来源与许可', exact: true })).toHaveAttribute('href', '/university-logos/ATTRIBUTION.md')
  await expect(card.locator('.university-rankings')).toContainText('QS')
  expect(external).toEqual([])
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('crest preferences preserve gray future starts and festive Offers, and the nine-choice palette fits five languages at 320px', async ({ page }) => {
  const data = createInitialData(), offer = data.programs[16], future = data.programs[17], active = data.programs[0]
  offer.stages.application.date = '2026-10-01'; offer.stages.admission.status = 'Offer'; offer.stages.admission.offerDate = '2026-10-15'
  offer.waiting = { source: 'application', color: 'university', frozen: { start: '2026-10-01', end: '2026-10-15', recorded: false } }
  future.stages.application.date = '9999-01-01'; future.waiting = { source: 'application', color: 'university' }
  active.stages.application.date = '2026-10-01'; active.waiting = { source: 'application' }
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page); await page.setViewportSize({ width: 320, height: 900 })
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de']) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await expect(page.getByLabel('Language / 语言')).toBeEnabled()
    await page.locator('.waiting-entry-button').click()
    const records = page.locator('.waiting-dialog'), offerCard = records.getByTestId(`waiting-${offer.id}`), gray = records.getByTestId(`waiting-${future.id}`)
    await expect(offerCard).toHaveClass(/is-offer/)
    expect(await offerCard.evaluate(el => getComputedStyle(el).backgroundImage)).toContain('linear-gradient')
    await expect(offerCard.locator('.waiting-school-mark')).toBeVisible()
    await expect(gray).toHaveCSS('background-color', 'rgb(237, 240, 243)')
    await expect(gray.locator('.waiting-school-mark')).toHaveCount(0)
    await records.getByTestId(`waiting-${active.id}`).locator('.waiting-actions .text-button').nth(1).click()
    const palette = page.getByRole('dialog').last()
    await expect(palette.getByRole('radio')).toHaveCount(9)
    expect((await palette.locator('.waiting-palette label').last().boundingBox())!.width).toBeGreaterThan(200)
    await expect(palette.locator('.waiting-palette-sources a')).toHaveCount(2)
    if (locale === 'en' || locale === 'de') expect(await palette.innerText()).not.toMatch(/[\u3400-\u9fff]/)
    expect(await palette.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    for (const control of await palette.locator('input, button, a').all()) {
      const box = await control.boundingBox(), bounds = await palette.boundingBox()
      expect(box!.x).toBeGreaterThanOrEqual(bounds!.x - 1); expect(box!.x + box!.width).toBeLessThanOrEqual(bounds!.x + bounds!.width + 1)
    }
    if (locale === 'de') await palette.screenshot({ path: 'test-results/phase29-palette-de-320.png' })
    await palette.locator('.modal-footer .button').first().click()
    await page.keyboard.press('Escape')
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})
