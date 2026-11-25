import { expect, test } from '@playwright/test'
import { APP_VERSION, RELEASE_NOTES } from '../src/data/information'
import { STORAGE_KEY } from '../src/lib/domain'

const key = 'flamescion.release.seen.v1'
test.use({ storageState: { cookies: [], origins: [] }, locale: 'zh-CN' })

test('fresh visits receive only the current release, acknowledge locally once, and retain full historical notes separately', { tag: '@release' }, async ({ page }) => {
  await page.goto('/')
  const notice = page.getByRole('dialog', { name: '本次版本更新', exact: true })
  await expect(notice).toBeVisible()
  await expect(notice.locator('.release-note')).toHaveCount(1)
  await expect(notice.getByRole('heading', { name: `v${APP_VERSION}`, exact: true })).toBeVisible()
  await expect(notice).not.toContainText(`v${RELEASE_NOTES[1].version}`)
  await expect(notice).not.toContainText('v1.0.0')
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await notice.getByRole('button', { name: '我知道了', exact: true }).click(); await expect(notice).toHaveCount(0)
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(APP_VERSION)
  await page.reload()
  await page.getByRole('button', { name: '版本更新说明', exact: true }).click()
  const history = page.getByRole('dialog', { name: '版本更新说明', exact: true })
  await expect(history.locator('.release-note')).toHaveCount(RELEASE_NOTES.length)
  await expect(history.getByRole('heading', { name: `v${RELEASE_NOTES[1].version}`, exact: true })).toBeVisible()
  await expect(history.getByRole('heading', { name: 'v2.6.1', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.clock.install(); await page.clock.fastForward(5000)
  await expect(notice).toHaveCount(0)
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('a previous version acknowledgement is replaced, and notification waits for an editor without discarding its draft', async ({ page }) => {
  await page.addInitScript(key => { if (!localStorage.getItem(key)) localStorage.setItem(key, '1.0.0') }, key)
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: /^管理员模式/ }).click()
  const editor = page.locator('.login-form')
  await editor.getByLabel('管理员密码', { exact: true }).fill('unsaved-local-draft')
  await page.clock.fastForward(5000)
  await expect(page.getByTestId('latest-release-notice')).toHaveCount(0)
  await expect(editor.getByLabel('管理员密码', { exact: true })).toHaveValue('unsaved-local-draft')
  await editor.getByRole('button', { name: '返回模式选择', exact: true }).click()
  await page.clock.fastForward(1100)
  const notice = page.getByRole('dialog', { name: '本次版本更新', exact: true })
  await expect(notice.locator('.release-note')).toHaveCount(1)
  await expect(notice).toContainText(APP_VERSION)
  await page.keyboard.press('Escape')
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(APP_VERSION)
})
