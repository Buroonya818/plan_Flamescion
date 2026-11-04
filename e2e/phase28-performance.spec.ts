import { expect, test } from '@playwright/test'
import { STORAGE_KEY } from '../src/lib/domain'
import { visitAdmin } from './helpers'

test('knowledge modules load on demand with immediate feedback, and small flags need no separate requests', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => requests.push(request.url()))
  let release!: () => void
  const gate = new Promise<void>(r => { release = r })
  await page.route('**/src/components/UniversityKnowledge.tsx*', async route => { await gate; await route.continue() })
  await visitAdmin(page)
  expect(requests.filter(url => /UniversityKnowledge\.tsx|universities\.json/.test(url))).toEqual([])
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '院校知识库', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('存档已保存，加载中...')
  release()
  const dialog = page.getByRole('dialog', { name: '院校知识库', exact: true })
  await expect(dialog.locator('.university-card').first()).toBeVisible()
  await dialog.locator('.destination-trigger').click()
  const flags = dialog.locator('.destination-options img')
  await expect(flags).toHaveCount(26)
  expect(await flags.evaluateAll(images => images.filter(img => (img as HTMLImageElement).src.startsWith('data:image/svg+xml;base64,')).length)).toBe(25)
  expect(requests.filter(url => /\/flags\/.*\.svg/.test(url))).toHaveLength(1)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('only a selected language dictionary loads, confirmed dictionaries are reused and business text remains unchanged', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => { if (request.url().includes('ui-locale-')) requests.push(request.url()) })
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  expect(requests).toEqual([])
  await page.getByLabel('Language / 语言').selectOption('en')
  await expect(page.getByRole('button', { name: 'University knowledge base', exact: true })).toBeVisible()
  expect(requests.filter(url => url.includes('ui-locale-en'))).toHaveLength(1)
  expect(requests.filter(url => /ui-locale-(ja|de|zh-TW)/.test(url))).toHaveLength(0)
  await page.getByLabel('Language / 语言').selectOption('ja')
  await expect(page.getByLabel('Language / 语言')).toBeEnabled()
  await page.getByLabel('Language / 语言').selectOption('en')
  await expect(page.getByRole('button', { name: 'University knowledge base', exact: true })).toBeVisible()
  expect(requests.filter(url => url.includes('ui-locale-en'))).toHaveLength(1)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('a failed feature import preserves the workspace and archive, and reload requires explicit confirmation', async ({ page }) => {
  await page.route('**/src/components/UniversityKnowledge.tsx*', route => route.abort())
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '院校知识库', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: '院校知识库', exact: true })
  await expect(dialog.getByRole('alert')).toContainText('存档未改变')
  page.once('dialog', confirmation => confirmation.dismiss())
  await dialog.getByRole('button', { name: '重新载入页面', exact: true }).click()
  await expect(dialog).toBeVisible()
  await dialog.locator('.modal-heading .icon-button').click()
  await expect(page.getByRole('button', { name: '管理员登出', exact: true })).toBeVisible()
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})
