import { expect } from '@playwright/test'
import type { Page } from '@playwright/test'

// 仅测试使用的密码；应用本身没有默认密码，也不预置凭据。
export const TEST_PASSWORD = 'test-only-password'
export const VIEW_PASSWORD = 'test-view-only-password'
export async function openStage(page: Page, id: string, name: RegExp) {
  if (await page.locator('.program-mobile-list').count()) {
    await page.getByTestId(`mobile-${id}`).locator('.mobile-program-button').click()
    await page.getByRole('dialog').getByRole('button', { name }).click()
  } else await page.getByTestId(`row-${id}`).getByRole('button', { name }).click()
}
export async function setViewerPassword(page: Page, password = VIEW_PASSWORD) {
  await page.getByRole('button', { name: '设置查看密码', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('管理员密码', { exact: true }).fill(TEST_PASSWORD)
  await dialog.getByLabel('新查看密码', { exact: true }).fill(password)
  await dialog.getByLabel('确认查看密码', { exact: true }).fill(password)
  await dialog.getByRole('button', { name: '保存设置', exact: true }).click()
  await expect(dialog).toHaveCount(0)
}
export async function enterDetail(page: Page, password = VIEW_PASSWORD) {
  await page.getByRole('button', { name: '详细模式' }).click()
  await page.getByRole('button', { name: '查看敏感信息', exact: true }).click()
  await page.getByLabel('查看密码', { exact: true }).fill(password)
  await page.getByRole('button', { name: '登录', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(22)
}
export async function enterAdmin(page: Page) {
  await page.getByRole('button', { name: '管理员模式' }).click()
  await page.getByLabel('管理员密码', { exact: true }).fill(TEST_PASSWORD)
  const confirmation = page.getByLabel('确认密码', { exact: true })
  if (await confirmation.count()) await confirmation.fill(TEST_PASSWORD)
  await page.getByRole('button', { name: /^(设置并进入|登录)$/ }).click()
  await expect(page.getByRole('button', { name: '管理员登出', exact: true })).toBeVisible()
}
export async function visitAdmin(page: Page) { await page.goto('/'); await enterAdmin(page) }
export async function reloadAdmin(page: Page) { await page.reload(); await enterAdmin(page) }
