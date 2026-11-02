import { expect, test } from '@playwright/test'
import { returningVisitor } from '../scripts/playwright-storage'
import type { Page } from '@playwright/test'
import { STORAGE_KEY } from '../src/lib/domain'
import { PET_KEY } from '../src/pets/preferences'
import { visitAdmin } from './helpers'

async function openPet(page: Page) {
  await page.getByRole('button', { name: '打开小小舞台', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-motion', /animated|reduced/, { timeout: 20000 })
  await expect(page.getByRole('button', { name: '跳支舞', exact: true })).toBeEnabled()
}
test('real PMX is lazy, textured and interactive; repeated pats do not reload assets or touch application data', async ({ page }) => {
  const assets: string[] = [], errors: string[] = [], remote: string[] = []
  page.on('request', request => { if (/\.pmx|Fukaluosi.*\.png/.test(decodeURI(request.url()))) assets.push(request.url()); if (!request.url().startsWith('http://127.0.0.1:5173') && !request.url().startsWith('data:')) remote.push(request.url()) })
  page.on('pageerror', error => errors.push(error.message))
  await visitAdmin(page)
  await expect(page.locator('.pet-companion')).toHaveCount(0)
  expect(assets).toEqual([])
  const raw = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await openPet(page)
  await expect(page.locator('.pet-grip')).toContainText('测试功能')
  await page.locator('.pet-credits summary').click()
  await expect(page.locator('.pet-credits p')).toHaveCount(1)
  await expect(page.locator('.pet-credits')).toContainText('HoYoverse')
  await page.locator('.pet-credits summary').click()
  const fetched = assets.length
  expect(fetched).toBeGreaterThanOrEqual(4)
  await page.locator('.pet-companion').screenshot({ path: 'test-results/pet-idle.png' })
  await page.getByRole('button', { name: '摸摸头', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'pet')
  await page.getByRole('button', { name: '摸摸头', exact: true }).click()
  await expect(page.locator('.pet-dialogue')).toContainText('温柔')
  await page.getByRole('button', { name: '下午茶', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'cake')
  await expect(page.locator('.pet-reaction')).toHaveText('🍰')
  await page.getByRole('button', { name: '跳支舞', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'dance')
  await page.locator('.pet-companion').screenshot({ path: 'test-results/pet-dance.png' })
  await page.getByRole('button', { name: '休息一下', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'idle')
  await page.getByRole('button', { name: '为你鼓掌', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'applause')
  expect(assets.length).toBe(fetched)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)
  await page.getByRole('button', { name: '收起小小舞台', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '打开小小舞台', exact: true })).toBeFocused()
  expect(errors).toEqual([]); expect(remote).toEqual([])
})

test('pointer and keyboard dragging clamp to viewport, avoid accidental pats and persist across reload', async ({ page }) => {
  await page.goto('/'); await openPet(page)
  const panel = page.locator('.pet-companion'), grip = page.locator('.pet-grip')
  const start = await grip.boundingBox()
  await page.mouse.move(start!.x + 10, start!.y + 10); await page.mouse.down()
  await page.mouse.move(140, 120, { steps: 8 }); await page.mouse.up()
  const moved = await panel.boundingBox()
  expect(moved!.x).toBeLessThan(200); expect(moved!.y).toBeLessThan(200)
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'idle')
  await grip.focus(); await page.keyboard.press('ArrowLeft')
  expect((await panel.boundingBox())!.x).toBeCloseTo(Math.max(8, moved!.x - 20), 0)
  await expect.poll(async () => JSON.parse((await page.evaluate(key => localStorage.getItem(key), PET_KEY))!).position.x).toBeCloseTo(Math.max(8, moved!.x - 20), 0)
  await page.reload()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-motion', 'animated', { timeout: 20000 })
  expect((await panel.boundingBox())!.x).toBeCloseTo(Math.max(8, moved!.x - 20), 0)
  await page.setViewportSize({ width: 320, height: 740 })
  await expect.poll(async () => { const b = (await panel.boundingBox())!; return b.x >= 8 && b.x + b.width <= 312 && b.y + b.height <= 732 }).toBe(true)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/pet-mobile.png' })
  await page.keyboard.press('Escape')
  // The dock yields to the draggable panel while open, so it cannot cover the panel's close control.
  if (await panel.count()) await page.getByRole('button', { name: '收起小小舞台', exact: true }).click()
  await expect.poll(async () => JSON.parse((await page.evaluate(key => localStorage.getItem(key), PET_KEY))!).open).toBe(false)
  await page.reload(); await expect(panel).toHaveCount(0)
})

test('five languages and reduced motion remain usable at 320px without rewriting pet or application names', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 320, height: 900 })
  await page.goto('/'); await openPet(page)
  for (const [locale, title, dance] of [['zh-CN', '小小舞台', '跳支舞'], ['zh-TW', '小小舞臺', '跳支舞'], ['en', 'A little stage', 'Dance'], ['ja', '小さな舞台', '踊って'], ['de', 'Eine kleine Bühne', 'Tanzen']]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await expect(page.locator('.pet-grip')).toContainText(title)
    await page.getByRole('button', { name: dance, exact: true }).click()
    await expect(page.locator('.pet-canvas')).toHaveAttribute('data-motion', 'reduced')
    await expect(page.locator('.pet-motion-note')).toBeVisible()
    expect(await page.locator('.pet-companion').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.locator('.pet-companion').screenshot({ path: 'test-results/pet-de-reduced.png' })
})

test('failed asset load is isolated, retries successfully, and an interrupted open can be closed safely', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*.pmx', route => route.fulfill({ status: 503, body: 'unavailable' }))
  await page.goto('/'); await page.getByRole('button', { name: '打开小小舞台', exact: true }).click()
  await expect(page.locator('.pet-error')).toBeVisible()
  await expect(page.getByRole('heading', { name: '选择查看模式', exact: true })).toBeVisible()
  await page.unroute('**/*.pmx')
  await page.getByRole('button', { name: '重新邀请', exact: true }).click()
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-motion', 'animated', { timeout: 20000 })
  await page.getByRole('button', { name: '收起小小舞台', exact: true }).click()
  await page.getByRole('button', { name: '打开小小舞台', exact: true }).click()
  await page.getByRole('button', { name: '收起小小舞台', exact: true }).click()
  await expect(page.locator('.pet-companion')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('the complete rendered waltz turns, bows and returns to idle; loss of WebGL fails safely', async ({ page }) => {
  test.setTimeout(45000)
  const shaderErrors: string[] = []
  page.on('console', message => { if (message.type() === 'error' && /shader|WebGLProgram|GL_INVALID/.test(message.text())) shaderErrors.push(message.text()) })
  await page.goto('/'); await openPet(page)
  await page.getByRole('button', { name: '跳支舞', exact: true }).click()
  await expect.poll(() => page.locator('.pet-canvas').getAttribute('data-yaw').then(Number), { timeout: 12000 }).toBeGreaterThan(6)
  await page.locator('.pet-companion').screenshot({ path: 'test-results/pet-waltz-turn.png' })
  await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'idle', { timeout: 20000 })
  expect(shaderErrors).toEqual([])
  await page.locator('.pet-canvas').evaluate(canvas => canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true })))
  await expect(page.locator('.pet-error')).toBeVisible()
  await expect(page.getByRole('heading', { name: '选择查看模式', exact: true })).toBeVisible()
})

test('touch dragging moves the character without petting; tap and keyboard still interact', async ({ browser }) => {
  const context = await browser.newContext({ storageState: returningVisitor('http://127.0.0.1:5173'), viewport: { width: 320, height: 900 }, hasTouch: true })
  try {
    const page = await context.newPage(); await page.goto('/'); await openPet(page)
    const panel = page.locator('.pet-companion'), stage = page.locator('.pet-stage'), before = (await panel.boundingBox())!, box = (await stage.boundingBox())!
    const client = await context.newCDPSession(page)
    const x = box.x + box.width / 2, y = box.y + box.height / 2
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - 110 }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(async () => (await panel.boundingBox())!.y).toBeLessThan(before.y - 80)
    await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'idle')
    const after = (await stage.boundingBox())!
    await page.touchscreen.tap(after.x + after.width / 2, after.y + after.height / 2)
    await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'pet')
    await page.getByRole('button', { name: '休息一下', exact: true }).click()
    await stage.focus(); await page.keyboard.press('Enter')
    await expect(page.locator('.pet-canvas')).toHaveAttribute('data-action', 'pet')
    await page.keyboard.press('Escape'); await expect(panel).toHaveCount(0)
  } finally { await context.close() }
})

test('missing WebGL and blocked pet storage leave mode selection fully usable', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(key => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type: string, ...args: unknown[]) {
      if (type === 'webgl2') return null
      return Reflect.apply(getContext, this, [type, ...args])
    } as typeof getContext
    const setItem = Storage.prototype.setItem
    Storage.prototype.setItem = function(k, v) { if (k === key) throw new Error('blocked pet preference'); return setItem.call(this, k, v) }
  }, PET_KEY)
  await page.goto('/'); await page.getByRole('button', { name: '打开小小舞台', exact: true }).click()
  await expect(page.locator('.pet-error')).toBeVisible()
  await page.getByRole('button', { name: '收起小小舞台', exact: true }).click()
  await expect(page.getByRole('button', { name: '管理员模式', exact: false })).toBeEnabled()
  expect(errors).toEqual([])
})
