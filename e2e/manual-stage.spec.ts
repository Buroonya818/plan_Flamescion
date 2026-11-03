import { expect, test } from '@playwright/test'
import { returningVisitor } from '../scripts/playwright-storage'
import type { Page } from '@playwright/test'
import { USER_MANUAL } from '../src/data/userManual'
import { STORAGE_KEY } from '../src/lib/domain'
import { PET_KEY } from '../src/pets/preferences'
import { enterAdmin } from './helpers'

async function manual(page: Page) {
  await expect(page.getByRole('button', { name: '说明书', exact: true })).toHaveCount(1)
  await page.getByRole('button', { name: '说明书', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '说明书', exact: true })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.guide-section')).toHaveCount(USER_MANUAL.length)
  await expect(dialog.locator('.guide-section').last()).toContainText('额外链接')
  await expect(dialog).not.toContainText('高级管理员')
  await expect(dialog).not.toContainText('动态验证码')
  for (const text of ['校徽特色方案（实验）', '258所', '215所', '1:50m', '中华台北奥运旗', '仅已录取', 'GeoNames', '不进入申请备份']) await expect(dialog).toContainText(text)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button', { name: '说明书', exact: true })).toBeFocused()
}

test('one public manual is readable in selection, admin, detail and admission modes without archive or network writes', async ({ page }) => {
  const writes: string[] = []
  page.on('request', r => { if (!['GET', 'HEAD'].includes(r.method())) writes.push(r.url()) })
  await page.goto('/'); await manual(page)
  await enterAdmin(page)
  const raw = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await manual(page)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '进入详细模式', exact: true }).click()
  await manual(page)
  await page.getByRole('button', { name: '返回模式选择', exact: true }).click()
  await page.getByRole('button', { name: '录取模式', exact: false }).click()
  await manual(page)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)
  expect(writes).toEqual([])
})

test('five-language manual fits 320px, navigates to terms, traps focus and never fetches a source attachment', async ({ page }) => {
  const attachments: string[] = []
  page.on('request', r => { const path = new URL(r.url()).pathname; if (/\.docx$/i.test(path) || path.startsWith('/Pets/')) attachments.push(r.url()) })
  await page.setViewportSize({ width: 320, height: 900 }); await page.goto('/')
  for (const [locale, label, terms] of [
    ['zh-CN', '说明书', '使用条款、隐私与版权'], ['zh-TW', '說明書', '使用條款、隱私與版權'],
    ['en', 'Manual', 'Terms of use, privacy and copyright'], ['ja', '説明書', '利用規約・プライバシー・著作権'], ['de', 'Handbuch', 'Nutzungsbedingungen, Datenschutz und Urheberrecht'],
  ]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.getByRole('button', { name: label, exact: true }).click()
    const dialog = page.getByRole('dialog', { name: label, exact: true })
    await dialog.getByRole('button', { name: terms, exact: true }).click()
    await expect(dialog.getByRole('heading', { name: terms, exact: true })).toBeInViewport()
    for (const platform of ['OpenAI', 'DeepSeek', 'OpenCode', 'Netlify']) await expect(dialog).toContainText(platform)
    if (locale === 'en' || locale === 'de') expect(await dialog.evaluate(el => { const copy = el.cloneNode(true) as HTMLElement; copy.querySelectorAll('[data-verbatim]').forEach(n => n.remove()); return copy.textContent })).not.toMatch(/[\u3400-\u9fff]/)
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true)
    if (locale === 'de') await dialog.screenshot({ path: 'test-results/manual-terms-de-mobile.png' })
    await page.keyboard.press('Escape')
  }
  expect(attachments).toEqual([])
})

test('closed stage drags only vertically without loading models or opening, supports keys and restores its position', async ({ page }) => {
  const assets: string[] = []
  page.on('request', r => { if (/\.pmx|\/pet-assets\//.test(r.url())) assets.push(r.url()) })
  await page.goto('/')
  const opener = page.getByRole('button', { name: '打开小小舞台', exact: true })
  await expect(opener).toContainText('小小舞台')
  const raw = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  const box = (await opener.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down()
  await page.mouse.move(box.x - 100, box.y - 120, { steps: 6 }); await page.mouse.up()
  expect((await opener.boundingBox())!.x).toBeCloseTo(box.x, 0)
  expect((await opener.boundingBox())!.y).toBeLessThan(box.y - 80)
  await expect(page.locator('.pet-companion')).toHaveCount(0)
  await opener.focus(); await page.keyboard.press('Home')
  expect((await opener.boundingBox())!.y).toBeCloseTo(8, 0)
  await page.keyboard.press('ArrowDown')
  await expect.poll(async () => JSON.parse((await page.evaluate(key => localStorage.getItem(key), PET_KEY))!)?.dockY).toBe(28)
  await page.reload()
  expect((await opener.boundingBox())!.y).toBeCloseTo(28, 0)
  expect(assets).toEqual([])
  await opener.focus(); await page.keyboard.press('End')
  await page.setViewportSize({ width: 320, height: 600 })
  await expect.poll(async () => { const b = (await opener.boundingBox())!; return b.y >= 8 && b.y + b.height <= 592 && Math.round(b.x + b.width) === 320 }).toBe(true)
  await page.keyboard.press('Enter')
  await expect(page.locator('.pet-companion')).toBeVisible()
  await page.getByRole('button', { name: '收起小小舞台', exact: true }).click()
  await expect(opener).toBeFocused()
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)
})

test('touch drag and canceled gestures never open the closed stage, while an actual tap opens it', async ({ browser }) => {
  const context = await browser.newContext({ storageState: returningVisitor('http://127.0.0.1:5173'), hasTouch: true, viewport: { width: 320, height: 900 } })
  try {
    const page = await context.newPage(); await page.goto('/')
    const tab = page.locator('.pet-opener'), first = (await tab.boundingBox())!, client = await context.newCDPSession(page)
    const x = first.x + first.width / 2, y = first.y + first.height / 2
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 90, y: y - 120 }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(page.locator('.pet-companion')).toHaveCount(0)
    const moved = (await tab.boundingBox())!
    expect(moved.x).toBeCloseTo(first.x, 0); expect(moved.y).toBeLessThan(first.y - 100)
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: moved.y + 20 }] })
    await client.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await expect(page.locator('.pet-companion')).toHaveCount(0)
    await page.touchscreen.tap(x, moved.y + 20)
    await expect(page.locator('.pet-companion')).toBeVisible()
  } finally { await context.close() }
})
