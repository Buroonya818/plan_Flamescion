import { expect, test } from '@playwright/test'
import { extended } from '../src/lib/customization'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { visitAdmin } from './helpers'

test.use({ hasTouch: true, reducedMotion: 'reduce' })

test('the overview and calendar align on desktop, collapse independently and stack above usable 320px touch filters', { tag: '@release' }, async ({ page }) => {
  const data = extended(createInitialData())
  data.programs = data.programs.slice(0, 1)
  const [program] = data.programs
  program.stages.admission = { ...program.stages.admission, status: '等待中', admissionEvents: [{ id: 'scheduled-interview', kind: '面试', date: '2026-11-24', time: '15:00' }] }
  await page.clock.setFixedTime(new Date('2026-11-20T12:00:00'))
  await page.addInitScript(({ data, key }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { data, key: STORAGE_KEY })
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  const overview = page.getByRole('region', { name: '申请总览', exact: true }), calendar = page.getByRole('region', { name: '任务日历', exact: true })
  await expect(calendar.getByRole('button', { name: /最近的面试/ })).toContainText('15:00')
  const size = async () => [(await overview.boundingBox())!, (await calendar.boundingBox())!] as const
  const aligned = async () => {
    const [a, b] = await size()
    expect(Math.abs(a.y - b.y)).toBeLessThan(1)
    expect(Math.abs(a.height - b.height)).toBeLessThan(1)
    expect(a.x + a.width).toBeLessThan(b.x)
  }
  await aligned()
  await page.locator('.top-grid').screenshot({ path: 'test-results/262-dashboard-desktop.png' })
  for (const [panel, title] of [[overview, '申请总览'], [calendar, '任务日历']] as const) {
    await panel.getByRole('button', { name: `折叠${title}`, exact: true }).click()
    await expect(panel.locator('.panel-collapse-body')).toHaveAttribute('inert', '')
    const [a, b] = await size()
    expect(panel === overview ? a.height : b.height).toBeLessThan(panel === overview ? b.height : a.height)
    await panel.getByRole('button', { name: `展开${title}`, exact: true }).click()
    await aligned()
  }
  await page.setViewportSize({ width: 901, height: 860 })
  await aligned()
  await page.setViewportSize({ width: 320, height: 860 })
  const [a, b] = await size()
  expect(a.y + a.height).toBeLessThan(b.y)
  expect(a.x).toBe(b.x)
  expect(a.height).not.toBe(b.height)

  const priority = page.getByRole('button', { name: '筛选优先度', exact: true })
  const filters = page.locator('.program-controls'), group = page.getByRole('group', { name: '优先度', exact: true })
  await priority.tap()
  await expect(group).toBeVisible()
  const menu = (await group.boundingBox())!, trigger = (await priority.boundingBox())!, bounds = (await filters.boundingBox())!
  expect(menu.y - (trigger.y + trigger.height)).toBeLessThan(8)
  expect(menu.y).toBeGreaterThan(trigger.y + trigger.height)
  expect(menu.x).toBeGreaterThanOrEqual(bounds.x - 1)
  expect(menu.x + menu.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1)
  const other = data.customization!.priority.find(tag => tag.id !== program.priority)!
  await group.getByRole('checkbox', { name: other.label, exact: true }).tap()
  await expect(page.locator('.program-mobile-card')).toHaveCount(0)
  await group.getByRole('checkbox', { name: program.priority, exact: true }).tap()
  await expect(page.getByTestId(`mobile-${program.id}`)).toBeVisible()
  await expect(priority).toHaveAccessibleDescription('已选 2 项')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await group.screenshot({ path: 'test-results/262-dropdown-320.png' })
  await page.locator('#programs-heading').tap()
  await expect(priority).toHaveAttribute('aria-expanded', 'false')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})
