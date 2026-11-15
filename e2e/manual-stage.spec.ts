import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { USER_MANUAL } from '../src/data/userManual'
import { STORAGE_KEY } from '../src/lib/domain'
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
  for (const text of ['校徽特色方案（实验）', '258所', '221所', '1:50m', '中华台北奥运旗', '仅已录取', 'GeoNames', '不进入申请备份', '共享test账号', '合计15个', '不要求捐款', '原管理密码', '只播放一遍', '历史素材署名与权利', '神帝宇']) await expect(dialog).toContainText(text)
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

test('retired stage stays absent even with a saved open preference, never loads models or changes the archive', async ({ page }) => {
  const assets: string[] = []
  page.on('request', r => { if (/\.pmx|\/pet-assets\//.test(r.url())) assets.push(r.url()) })
  await page.addInitScript(() => localStorage.setItem('flamescion.pet.v1', JSON.stringify({ enabled: true, open: true, petId: 'qkiana', x: 0, y: 0 })))
  await page.goto('/')
  await expect(page.locator('.pet-opener, .pet-companion, .pet-canvas')).toHaveCount(0)
  const raw = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.setViewportSize({ width: 320, height: 740 })
  await page.reload()
  await expect(page.locator('.pet-opener, .pet-companion, .pet-canvas')).toHaveCount(0)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)
  expect(assets).toEqual([])
})
