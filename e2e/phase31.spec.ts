import { expect, test } from '@playwright/test'
import { enterAdmin, setViewerPassword, visitAdmin } from './helpers'
import { createInitialData, parseBackup, STORAGE_KEY } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { UNIVERSITIES } from '../src/data/universities'
import themes from '../src/data/universityThemes.json' with { type: 'json' }
import { SAILING_ORIGIN_KEY } from '../src/lib/sailing'

test('shared crest files appear on Nottingham, Ningbo and Malaysia knowledge cards at desktop and 320px', async ({ page }) => {
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 960 })
    await page.locator('.advanced-toolbar > button').nth(2).click()
    const dialog = page.locator('.university-modal')
    if (width === 320) await dialog.locator('.university-filter-toggle').click()
    await dialog.locator('input[type="search"]').fill('Nottingham')
    for (const id of ['gbr-universityofnottingham', 'nottingham-ningbo', 'nottingham-malaysia']) {
      const card = dialog.locator(`[data-university-id="${id}"]`)
      await expect(card).toBeVisible()
      const mark = card.locator('.university-mark')
      await expect(mark).toHaveAttribute('src', `/university-logos/${id}.png`)
      await expect.poll(() => mark.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
      const box = (await mark.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(56); expect(box.height).toBeGreaterThanOrEqual(36)
    }
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    await dialog.locator('.modal-footer .button').click(); await expect(dialog).toHaveCount(0)
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('every explicit shared group uses its own correct crest path in the knowledge base, waiting cards and globe', async ({ page }) => {
  const ids = ['gbr-universityofnottingham', 'nottingham-ningbo', 'nottingham-malaysia', 'hkg-chineseuniversityofhongkongcuhk', 'cuhk-shenzhen', 'hkg-hongkonguniversityofscienceandtechnology', 'hkust-guangzhou', 'hkg-cityuniversityofhongkongcityuhk', 'cityu-dongguan']
  const data = extended(createInitialData()), base = data.programs[0]
  data.programs = ids.map((id, index) => {
    const university = UNIVERSITIES.find(row => row.id === id)!, program = structuredClone(base)
    Object.assign(program, { id: `crest-${index}`, serial: index + 1, school: university.names['zh-CN'], schoolCode: `school-${index}`, url: '' })
    program.stages.application.date = '2026-10-01'; program.waiting = { source: 'application', color: 'university' }
    return program
  })
  data.schools = data.programs.map((program, index) => ({ name: program.school, code: program.schoolCode, knowledgeId: ids[index] }))
  expect(parseBackup(data)).toEqual(data)
  const external: string[] = [], errors: string[] = []
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:5173') && !request.url().startsWith('data:')) external.push(request.url()) })
  page.on('pageerror', error => errors.push(error.message))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(({ key, data, origin }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)); localStorage.setItem(origin, JSON.stringify({ version: 1, cityId: '1816670' })) }, { key: STORAGE_KEY, data, origin: SAILING_ORIGIN_KEY })
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const [index, id] of ids.entries()) {
    const mark = page.getByTestId(`waiting-crest-${index}`).locator('.waiting-school-mark')
    await expect(mark).toHaveAttribute('src', `/university-logos/${id}.png`)
    await mark.scrollIntoViewIfNeeded()
    await expect.poll(() => mark.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await page.getByRole('button', { name: '院校知识库', exact: true }).click()
  const knowledge = page.locator('.university-modal')
  for (const id of ids) {
    await knowledge.locator('input[type="search"]').fill(UNIVERSITIES.find(row => row.id === id)!.nameEn)
    const mark = knowledge.locator(`[data-university-id="${id}"] .university-mark`)
    await expect(mark).toHaveAttribute('src', `/university-logos/${id}.png`)
    await expect(mark).toBeVisible()
  }
  await knowledge.locator('.modal-footer .button').click(); await expect(knowledge).toHaveCount(0)
  await page.getByRole('button', { name: '启航地图', exact: true }).click()
  const map = page.locator('.sailing-modal')
  await map.getByRole('radio', { name: '全部计划', exact: true }).check()
  await map.locator('[data-view="globe"]').click()
  await expect(map.locator('.sailing-globe canvas')).toBeVisible()
  await expect(map.locator('.sailing-globe')).toHaveAttribute('data-route-count', String(ids.length))
  for (const id of ids) {
    const path = `/university-logos/${id}.png`, route = map.locator(`.sailing-route-focus:has(img[src="${path}"])`)
    await route.click()
    await expect(map.locator(`.sailing-map-mark img[src="${path}"]`)).toBeVisible()
    await expect.poll(() => map.locator(`.sailing-map-mark img[src="${path}"]`).evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await map.screenshot({ path: 'test-results/phase31-shared-map.png' })
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  expect(external).toEqual([]); expect(errors).toEqual([])
})

test('a valid configurable school without a crest retains its own colour, explicit saving and hidden-school privacy', async ({ page }) => {
  const data = extended(createInitialData()), program = data.programs[0], id = 'usa-villanovauniversity'
  Object.assign(program, { school: '维拉诺瓦大学', schoolCode: 'Villanova', url: '' })
  program.stages.application.date = '2026-10-01'; program.waiting = { source: 'application' }
  data.programs = [program]; data.schools = [{ name: program.school, code: program.schoolCode, knowledgeId: id }]
  expect(parseBackup(data)).toEqual(data)
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY), card = page.getByTestId(`waiting-${program.id}`)
  const dialog = page.getByRole('dialog', { name: '卡片颜色', exact: true })
  await card.getByRole('button', { name: '卡片颜色 1', exact: true }).click()
  await dialog.getByRole('radio', { name: '校徽特色方案（实验）', exact: true }).check()
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  await card.getByRole('button', { name: '卡片颜色 1', exact: true }).click()
  await dialog.getByRole('radio', { name: '校徽特色方案（实验）', exact: true }).check()
  await dialog.getByRole('button', { name: '保存颜色', exact: true }).click(); await expect(dialog).toHaveCount(0)
  const theme = themes.records.find(row => row.id === id)!, background = `rgb(${theme.background.slice(1).match(/../g)!.map(value => parseInt(value, 16)).join(', ')})`
  await expect(card).toHaveClass(/is-university/); await expect(card).toHaveCSS('background-color', background)
  await expect(card.locator('.waiting-school-mark')).toHaveCount(0)
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
  expect(saved.updatedAt).toBe(data.updatedAt); expect(saved.programs[0].updatedAt).toBe(program.updatedAt)
  await page.reload(); await enterAdmin(page); await expect(card).toHaveCSS('background-color', background)
  await setViewerPassword(page)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('button', { name: '返回主页', exact: true }).click()
  await page.getByRole('button', { name: /^详细模式 / }).click()
  await expect(page.locator('.waiting-card')).not.toHaveClass(/is-university/)
  await expect(page.locator('.waiting-card')).not.toContainText(program.school)
  await expect(page.locator('.waiting-school-mark')).toHaveCount(0)
})
