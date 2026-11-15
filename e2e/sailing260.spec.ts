import { expect, test, type Page } from '@playwright/test'
import { visitAdmin } from './helpers'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { SAILING_ORIGIN_KEY } from '../src/lib/sailing'

test.use({ hasTouch: true })
async function fixture(page: Page, saved = true) {
  const data = createInitialData(); data.programs[16].stages.admission.status = 'Offer'
  await page.addInitScript(({ key, data, originKey, saved }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data))
    if (saved) localStorage.setItem(originKey, JSON.stringify({ version: 1, cityId: '1816670' }))
  }, { key: STORAGE_KEY, data, originKey: SAILING_ORIGIN_KEY, saved })
  await visitAdmin(page)
}

test('overview needs no WebGL or full geography catalog, highlights searchable destinations, and preserves the archive', async ({ page }) => {
  const requests: string[] = [], errors: string[] = []
  page.on('request', r => requests.push(r.url())); page.on('pageerror', e => errors.push(e.message))
  await fixture(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '启航地图', exact: true }).click()
  const dialog = page.locator('.sailing-modal'), overview = dialog.locator('.sailing-overview')
  await expect(overview).toHaveAttribute('data-route-count', '1')
  await expect(dialog.locator('canvas')).toHaveCount(0)
  expect(requests.filter(url => /SailingGlobe|three(?:\.js|\.module|_addons)|sailingLand\.json|sailingCities\.json|data\/universities\.json/.test(url))).toEqual([])
  expect(requests.filter(url => /sailing-cities-/.test(url)).map(url => url.match(/sailing-cities-([A-Z]{2})/)?.[1])).toEqual(['CN'])
  await dialog.getByRole('radio', { name: '全部计划', exact: true }).check()
  expect(Number(await overview.getAttribute('data-route-count'))).toBeGreaterThan(1)
  await dialog.getByLabel('搜索目的院校', { exact: true }).fill('帝国')
  await expect(dialog.locator('.sailing-route-list li')).toHaveCount(1)
  await dialog.locator('.sailing-route-focus').click()
  await expect(dialog.locator('.sailing-selection')).toContainText('帝国理工')
  await expect(overview.locator('.is-selected')).toHaveCount(1)
  await dialog.getByRole('button', { name: '显示全部路线', exact: true }).click()
  await expect(overview.locator('.is-selected')).toHaveCount(0)
  await dialog.getByLabel('搜索目的院校', { exact: true }).fill('')
  await dialog.screenshot({ path: 'test-results/260-map-overview-desktop.png' })
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  expect(errors).toEqual([])
  expect(requests.filter(url => !url.startsWith('http://127.0.0.1:5173') && !url.startsWith('data:'))).toEqual([])
})

test('optional globe settles to zero redraws, plays finite animation, respects mobile zoom bounds and responds to real touch', async ({ page }) => {
  await fixture(page); await page.setViewportSize({ width: 320, height: 960 })
  await page.getByRole('button', { name: '启航地图', exact: true }).click()
  const dialog = page.locator('.sailing-modal')
  await dialog.locator('[data-view="globe"]').click()
  const globe = dialog.locator('.sailing-globe')
  await expect(globe.locator('canvas')).toBeVisible(); await globe.scrollIntoViewIfNeeded()
  await expect(globe).toHaveAttribute('data-progress', '1.000'); await expect(globe).toHaveAttribute('data-idle', 'true')
  const renders = await globe.getAttribute('data-render-count')
  await page.waitForTimeout(400) // Explicit idle draw budget, not a readiness delay.
  expect(await globe.getAttribute('data-render-count')).toBe(renders)
  await dialog.getByRole('button', { name: '开启路线动画', exact: true }).click()
  await globe.scrollIntoViewIfNeeded()
  await expect.poll(async () => Number(await globe.getAttribute('data-progress'))).toBe(1)
  await expect(globe).toHaveAttribute('data-idle', 'true')
  const completed = await globe.getAttribute('data-render-count'); await page.waitForTimeout(400)
  expect(await globe.getAttribute('data-render-count')).toBe(completed)
  for (let i = 0; i < 3; i++) { await dialog.getByRole('button', { name: '缩小地图', exact: true }).click(); await expect(globe).toHaveAttribute('data-idle', 'true') }
  expect(Number(await globe.getAttribute('data-camera-distance'))).toBeGreaterThan(6)
  expect(Number(await globe.getAttribute('data-camera-distance'))).toBeLessThanOrEqual(Number(await globe.getAttribute('data-max-distance')) + .001)
  await dialog.getByRole('button', { name: '回到出发地', exact: true }).click(); await expect(globe).toHaveAttribute('data-idle', 'true')
  expect(Number(await globe.getAttribute('data-camera-distance'))).toBeCloseTo(Number(await globe.getAttribute('data-fit-distance')), 2)
  const beforeTouch = Number(await globe.getAttribute('data-render-count')), box = (await globe.boundingBox())!, client = await page.context().newCDPSession(page)
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 50, y: y + 35 }] })
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await expect.poll(async () => Number(await globe.getAttribute('data-render-count'))).toBeGreaterThan(beforeTouch)
  await expect(globe).toHaveAttribute('data-idle', 'true')
  await globe.focus(); await page.keyboard.press('ArrowRight'); await expect(globe).toHaveAttribute('data-idle', 'true')
  await dialog.locator('[data-view="overview"]').click()
  await expect(dialog.locator('canvas')).toHaveCount(0)
  expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await dialog.screenshot({ path: 'test-results/260-map-overview-320.png' })
})

test('overview and selected routes fit 320px in five languages with no automatic 3D loading', async ({ page }) => {
  await fixture(page); await page.setViewportSize({ width: 320, height: 960 })
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de']) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await expect(page.getByLabel('Language / 语言')).toBeEnabled()
    await page.locator('.advanced-toolbar > button').nth(3).click()
    const dialog = page.locator('.sailing-modal')
    await expect(dialog.locator('.sailing-overview')).toBeVisible()
    await dialog.locator('.sailing-route-focus').first().click()
    await expect(dialog.locator('.sailing-selection')).toBeVisible()
    await expect(dialog.locator('canvas')).toHaveCount(0)
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (locale === 'en' || locale === 'de') expect(await dialog.evaluate(el => { const copy = el.cloneNode(true) as HTMLElement; copy.querySelectorAll('[data-verbatim]').forEach(n => n.remove()); return copy.textContent })).not.toMatch(/[\u3400-\u9fff]/)
    if (locale === 'de') await dialog.screenshot({ path: 'test-results/260-map-overview-de-320.png' })
    await dialog.locator('.modal-footer .button').click(); await expect(dialog).toHaveCount(0)
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('country loading failure is explicit, changing country recovers without modifying applications', async ({ page }) => {
  await page.route('**/*sailing-cities-CN*', route => route.abort())
  await fixture(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '启航地图', exact: true }).click()
  const dialog = page.locator('.sailing-modal')
  await expect(dialog).toContainText('城市数据加载失败，申请记录未改变。')
  await dialog.getByRole('button', { name: '更改出发城市', exact: true }).click()
  await dialog.getByRole('radio', { name: '新加坡', exact: true }).check()
  await dialog.getByLabel('省份／州／地区', { exact: true }).selectOption('SG.all')
  await dialog.getByLabel('选择出发城市', { exact: true }).selectOption('1880252')
  await dialog.getByRole('button', { name: '从这里启航', exact: true }).click()
  await expect(dialog.locator('.sailing-overview')).toBeVisible()
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('partial 3D initialization failure releases its canvas and safely retries without changing the archive', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    const NativeObserver = window.ResizeObserver
    let failOnce = true
    window.ResizeObserver = class extends NativeObserver {
      override observe(target: Element, options?: ResizeObserverOptions) {
        if (failOnce && target.classList.contains('sailing-globe')) { failOnce = false; throw new Error('Isolated test: failure after GPU allocation') }
        super.observe(target, options)
      }
    }
  })
  await fixture(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '启航地图', exact: true }).click()
  const dialog = page.locator('.sailing-modal'), globe = dialog.locator('.sailing-globe')
  await dialog.locator('[data-view="globe"]').click()
  await expect(dialog.locator('.sailing-globe-fallback')).toBeVisible()
  await expect(globe.locator('canvas')).toHaveCount(0)
  await expect(dialog.locator('.sailing-route-list li')).toHaveCount(1)
  await dialog.getByRole('button', { name: '重新加载地图', exact: true }).click()
  await expect(globe.locator('canvas')).toBeVisible()
  await expect(globe).toHaveAttribute('data-idle', 'true')
  for (let i = 0; i < 2; i++) {
    await dialog.locator('[data-view="overview"]').click()
    await expect(dialog.locator('canvas')).toHaveCount(0)
    await dialog.locator('[data-view="globe"]').click()
    await expect(globe.locator('canvas')).toHaveCount(1)
    await expect(globe).toHaveAttribute('data-idle', 'true')
  }
  await dialog.locator('.modal-footer .button').click()
  await expect(page.locator('.sailing-globe')).toHaveCount(0)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  expect(errors).toEqual([])
})
