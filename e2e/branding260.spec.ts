import { expect, test } from '@playwright/test'
import { visitAdmin } from './helpers'
import { createInitialData, parseBackup, STORAGE_KEY } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { UNIVERSITIES } from '../src/data/universities'
import { SAILING_ORIGIN_KEY } from '../src/lib/sailing'
import review from '../scripts/data/university-branding260-review.json' with { type: 'json' }

test('six newly reviewed identities use their own local artwork in tasks, waiting, directory and selected globe routes', async ({ page }) => {
  const ids = Object.keys(review.accepted), data = extended(createInitialData()), base = data.programs[0]
  data.programs = ids.map((id, index) => {
    const school = UNIVERSITIES.find(row => row.id === id)!, program = structuredClone(base)
    Object.assign(program, { id: `branding260-${index}`, serial: index + 1, school: school.names['zh-CN'], schoolCode: `B${index}`, nameZh: '隔离校标测试', nameEn: 'Isolated mark check', url: '' })
    program.stages.application.date = '2026-11-01'; program.waiting = { source: 'application', color: 'university' }
    return program
  })
  data.schools = data.programs.map((p, index) => ({ name: p.school, code: p.schoolCode, knowledgeId: ids[index] }))
  expect(parseBackup(data)).toEqual(data)
  const external: string[] = [], errors: string[] = []
  page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:5173') && !r.url().startsWith('data:')) external.push(r.url()) })
  page.on('pageerror', e => errors.push(e.message)); await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(({ key, data, origin }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)); localStorage.setItem(origin, JSON.stringify({ version: 1, cityId: '1816670' })) }, { key: STORAGE_KEY, data, origin: SAILING_ORIGIN_KEY })
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const [index, id] of ids.entries()) for (const [testId, selector] of [[`row-branding260-${index}`, '.task-school-mark'], [`waiting-branding260-${index}`, '.waiting-school-mark']]) {
    const mark = page.getByTestId(testId).locator(selector); await mark.scrollIntoViewIfNeeded()
    await expect(mark).toHaveAttribute('src', `/university-logos/${id}.png`)
    await expect.poll(() => mark.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  await page.setViewportSize({ width: 320, height: 960 }); await page.getByRole('button', { name: '院校知识库', exact: true }).click()
  const knowledge = page.locator('.university-modal'); await knowledge.locator('.university-filter-toggle').click()
  for (const id of ids) {
    await knowledge.locator('input[type="search"]').fill(UNIVERSITIES.find(row => row.id === id)!.nameEn)
    const mark = knowledge.locator(`[data-university-id="${id}"] .university-mark`)
    await expect(mark).toHaveAttribute('src', `/university-logos/${id}.png`); await expect(mark).toBeVisible()
    await expect.poll(() => mark.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  expect(await knowledge.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await knowledge.screenshot({ path: 'test-results/260-rutgers-320.png' })
  await knowledge.locator('.modal-footer .button').click(); await expect(knowledge).toHaveCount(0)
  await page.setViewportSize({ width: 1440, height: 1080 }); await page.getByRole('button', { name: '启航地图', exact: true }).click()
  const map = page.locator('.sailing-modal'); await map.getByRole('radio', { name: '全部计划', exact: true }).check()
  await expect(map.locator('.sailing-overview')).toHaveAttribute('data-route-count', '6')
  await map.locator('[data-view="globe"]').click(); await expect(map.locator('.sailing-globe canvas')).toBeVisible()
  for (const id of ids) {
    const path = `/university-logos/${id}.png`; await map.locator(`.sailing-route-focus:has(img[src="${path}"])`).click()
    await expect(map.locator(`.sailing-map-mark img[src="${path}"]`)).toBeVisible()
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  expect(errors).toEqual([]); expect(external).toEqual([])
})
