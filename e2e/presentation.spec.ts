import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { selectWaiting } from '../src/lib/waiting'
import { extended } from '../src/lib/customization'
import { enterAdmin } from './helpers'

async function seedLongNames(page: Page) {
  const data = extended(createInitialData())
  data.programs[0].school = '一所名称特别特别长的大学与跨院系联合研究学院'
  data.programs[0].nameZh = '跨学科人工智能与可持续发展国际联合研究硕士专业'
  data.programs[0].nameEn = 'Master of Science in Interdisciplinary Artificial Intelligence and Sustainable International Development'
  data.programs[0].stages.application.date = '2026-09-01'
  let tracked = data
  for (const program of data.programs.slice(0, 5)) tracked = selectWaiting(tracked, program.id, 'application', '2026-10-26')
  const raw = JSON.stringify(tracked)
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), { key: STORAGE_KEY, raw })
  await page.goto('/'); await enterAdmin(page)
  return { data, raw }
}

test('local, cloud and share mode cards sit slightly above center without clipping on phones', async ({ page }) => {
  await page.route('**/api/cloud**', route => route.fulfill({ json: { enabled: false, initialized: true, detailPasswordRequired: true, detailPasswordSet: true, username: 'layout-test' } }))
  for (const mode of ['local', 'cloud', 'share']) {
    await page.goto(mode === 'share' ? '/?view=layout-test' : '/')
    if (mode === 'cloud') await page.getByRole('button', { name: '使用云端共享存档', exact: true }).click()
    await expect(page.getByRole('heading', { name: '选择查看模式', exact: true })).toBeVisible()
    const panel = await page.locator('.mode-panel').boundingBox()
    const container = await page.locator('.mode-selection-page').boundingBox()
    expect(panel!.y + panel!.height / 2).toBeCloseTo(container!.y + container!.height / 2 - 24, 0)
  }
  await page.setViewportSize({ width: 320, height: 740 })
  await page.getByLabel('Language / 语言').selectOption('de')
  expect((await page.locator('.mode-panel').boundingBox())!.y).toBeGreaterThan(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/phase161-mode-de-mobile.png' })
})

test('waiting names and compact program names move on one line, pause on focus and retain the entire original', async ({ page }) => {
  const { data, raw } = await seedLongNames(page)
  await expect(page.locator('#waiting-heading')).toHaveText('美好即将抵达......')
  await expect(page.locator('.calendar-urgency-key')).toHaveCount(0)
  await expect(page.locator('.calendar-legend')).toContainText('数字 = 当天未完成任务数')
  const name = page.getByTestId('waiting-program-001').locator('.marquee')
  await expect(name).toHaveClass(/is-overflowing/)
  await expect(name).toHaveAttribute('title', `${data.programs[0].school} · ${data.programs[0].nameZh}`)
  expect(await name.evaluate(el => el.clientHeight < 30 && getComputedStyle(el).whiteSpace === 'nowrap')).toBe(true)
  const english = page.getByTestId('row-program-001').locator('.program-english')
  await english.scrollIntoViewIfNeeded()
  await expect(english).toHaveClass(/is-overflowing/)
  expect((await english.boundingBox())!.width).toBeLessThan(230)
  await expect(english.locator('.marquee-text')).toHaveText(data.programs[0].nameEn)
  await expect(english.locator('.marquee-copy')).toHaveAttribute('aria-hidden', 'true')
  const movement = await english.locator('.marquee-track').evaluate(el => {
    const animation = el.getAnimations()[0]
    const duration = Number(animation.effect!.getTiming().duration)
    const positions = [.2, .5, .8, .99].map(fraction => { animation.currentTime = duration * fraction; return new DOMMatrix(getComputedStyle(el).transform).m41 })
    return { duration, positions, direction: getComputedStyle(el).animationDirection, easing: animation.effect!.getTiming().easing }
  })
  expect(movement.duration).toBeGreaterThan(5000)
  expect(movement.direction).toBe('normal'); expect(movement.easing).toBe('linear')
  expect(movement.positions.every((x, index) => x < (index ? movement.positions[index - 1] : 0))).toBe(true)
  await name.focus()
  expect(await name.locator('.marquee-track').evaluate(el => getComputedStyle(el).animationPlayState)).toBe('paused')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)
  await page.locator('.waiting-panel').screenshot({ path: 'test-results/phase161-waiting.png' })
})

test('five languages and 320px keep original names and single-line scrolling without page overflow', async ({ page }) => {
  const { data } = await seedLongNames(page)
  await page.setViewportSize({ width: 320, height: 950 })
  for (const [locale, title] of [['zh-CN', '美好即将抵达......'], ['zh-TW', '美好即將抵達......'], ['en', 'Good things are on their way......'], ['ja', '素敵な知らせはもうすぐ......'], ['de', 'Gute Nachrichten sind unterwegs......']]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.locator('.waiting-entry-button').click()
    await expect(page.getByRole('dialog').getByRole('heading', { name: title, exact: true })).toBeVisible()
    const name = page.getByTestId('waiting-program-001').locator('.marquee')
    await expect(name.locator('.marquee-text')).toHaveText(`${data.programs[0].school} · ${locale.startsWith('zh') ? data.programs[0].nameZh : data.programs[0].nameEn}`)
    await expect(name).toHaveClass(/is-overflowing/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.keyboard.press('Escape')
  }
  await page.getByTestId('mobile-program-001').scrollIntoViewIfNeeded()
  await page.screenshot({ path: 'test-results/phase161-table-de-mobile.png' })
})

test('reduced motion disables the marquee and keeps full names manually scrollable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await seedLongNames(page)
  const name = page.getByTestId('waiting-program-001').locator('.marquee')
  await expect(name).toHaveClass(/is-overflowing/)
  expect(await name.locator('.marquee-track').evaluate(el => getComputedStyle(el).animationName)).toBe('none')
  await expect(name.locator('.marquee-copy')).not.toBeVisible()
  await name.focus(); await page.keyboard.press('ArrowRight')
  await expect.poll(() => name.evaluate(el => el.scrollLeft)).toBeGreaterThan(0)
  await page.setViewportSize({ width: 2000, height: 1080 })
  expect(await page.getByTestId('row-program-001').locator('.program-name').evaluate(el => el.clientWidth)).toBeLessThan(230)
})
