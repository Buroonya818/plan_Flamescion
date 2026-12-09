import { expect, test } from '@playwright/test'
import { APP_VERSION, ADMIN_GUIDE, RELEASE_NOTES } from '../src/data/information'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { enterAdmin, enterDetail, setViewerPassword, visitAdmin } from './helpers'

test('administrator guide covers advanced features and navigation without changing data', async ({ page }) => {
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '管理员使用说明', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: '管理员使用说明', exact: true })).toBeVisible()
  for (const section of ADMIN_GUIDE) await expect(dialog.getByRole('heading', { name: section.title, exact: true })).toBeAttached()
  await expect(dialog).toContainText('默认未完成')
  await expect(dialog).toContainText('分支本身不隔离生产数据库')
  for (const text of ['校徽特色方案（实验）', '258所', '221所', '1:50m', '省份／州／地区', '中华台北奥运旗', '仅已录取', '全部计划', 'GeoNames', '不进入申请备份', '共享test账号', '合计15个', '不要求捐款', '账号登录密码', '安保问题', '只播放一遍', '历史素材署名与权利', '神帝宇']) await expect(dialog).toContainText(text)
  await dialog.getByRole('button', { name: '标签与进度档位配置', exact: true }).click()
  await expect(dialog.getByRole('heading', { name: '标签与进度档位配置', exact: true })).toBeInViewport()
  await page.screenshot({ path: 'test-results/phase14-guide-desktop.png' })
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByRole('button', { name: '管理员使用说明', exact: true })).toBeFocused()
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
  await expect(page.getByRole('button', { name: '管理院校、标签与档位', exact: true })).toBeVisible()
  await setViewerPassword(page)
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '返回主页', exact: true }).click()
  await enterDetail(page)
  await expect(page.getByRole('button', { name: '管理员使用说明', exact: true })).toHaveCount(0)
})

test('five languages translate the guide and records, distinguishing verified release from beta', async ({ page }) => {
  await visitAdmin(page)
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  for (const [locale, guide, notes, modes] of [
    ['zh-CN', '管理员使用说明', '版本更新说明', '模式与权限'],
    ['zh-TW', '管理員使用說明', '版本更新說明', '模式與權限'],
    ['en', 'Administrator guide', 'Release notes', 'Modes and permissions'],
    ['ja', '管理者ガイド', '更新履歴', 'モードと権限'],
    ['de', 'Administratorhandbuch', 'Versionshinweise', 'Modi und Berechtigungen'],
  ]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.getByRole('button', { name: guide, exact: true }).click()
    let dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: modes, exact: true })).toBeAttached()
    if (locale === 'en' || locale === 'de') expect(await dialog.evaluate(el => { const copy = el.cloneNode(true) as HTMLElement; copy.querySelectorAll('[data-verbatim]').forEach(n => n.remove()); return copy.textContent })).not.toMatch(/[\u3400-\u9fff]/)
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: notes, exact: true }).click()
    dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { name: `v${APP_VERSION}`, exact: true })).toBeVisible()
    await expect(dialog.getByRole('heading', { name: 'v1.0.0', exact: true })).toBeVisible()
    if (locale === 'en') {
      await expect(dialog.locator('.release-note').first()).toContainText(RELEASE_NOTES.find(note => note.version === APP_VERSION)!.status === 'testing' ? 'Test release · Pending review' : 'Verified version')
      await expect(dialog.locator('.release-note').filter({ has: page.getByRole('heading', { name: 'v1.1.0-beta.1', exact: true }) })).toContainText('Test release · Pending review')
      await expect(dialog).toContainText('Account features depend on deployment settings')
      await page.screenshot({ path: 'test-results/phase14-release-notes-en.png' })
    }
    await page.keyboard.press('Escape')
  }
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('admission rename preserves public read-only Offer behavior and stored user text', async ({ page }) => {
  const data = createInitialData()
  // User-authored notes must not be renamed along with the interface.
  data.programs[0].stages.admission = { ...data.programs[0].stages.admission, status: 'Offer', offerDate: '2026-10-20', note: '大字模式' }
  data.programs[1].stages.admission.status = '拒信'
  const raw = JSON.stringify(data)
  await page.addInitScript(({ key, raw }) => localStorage.setItem(key, raw), { key: STORAGE_KEY, raw })
  await page.goto('/')
  await expect(page.getByRole('button', { name: '大字模式', exact: false })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '管理员使用说明', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: '版本更新说明', exact: true }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '录取模式', exact: false }).click()
  await expect(page.locator('.offer-header .eyebrow')).toHaveText('FLAMESCION · 录取模式')
  await expect(page.locator('.offer-card')).toHaveCount(1)
  await expect(page.locator('.offer-date')).toContainText('2026-10-20')
  await expect(page.locator('.offer-page')).not.toContainText('大字模式')
  await expect(page.getByRole('button', { name: '管理员使用说明', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: '版本更新说明', exact: true }).click()
  await expect(page.getByRole('dialog').locator('.release-note')).toHaveCount(RELEASE_NOTES.length)
  await page.keyboard.press('Escape')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(raw)
  await page.getByRole('button', { name: '返回模式选择', exact: true }).click()
  await enterAdmin(page)
  await expect(page.getByTestId('row-program-001').locator('.cell-note')).toContainText('大字模式')
})

test('empty admission view awaits good news in five languages without creating Offers or changing user data', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/')
  const before = await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)
  await page.getByRole('button', { name: '录取模式', exact: false }).click()
  for (const [locale, text] of [
    ['zh-CN', '静待佳音...'], ['zh-TW', '靜待佳音...'], ['en', 'Awaiting good news...'],
    ['ja', 'うれしい知らせを待っています...'], ['de', 'Wir warten auf gute Nachrichten...'],
  ]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await expect(page.locator('.offer-empty')).toHaveText(text)
    await expect(page.locator('.offer-card')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.screenshot({ path: 'test-results/admission-empty-de-mobile.png' })
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe(before)
})

test('guide and release dialogs fit a narrow phone and allow keyboard closing', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await visitAdmin(page)
  await page.getByLabel('Language / 语言').selectOption('de')
  for (const name of ['Administratorhandbuch', 'Versionshinweise']) {
    await page.getByRole('button', { name, exact: true }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    // The loading dialog is replaced when this on-demand manual/history resolves.
    await expect(dialog.locator('.information-body')).toBeVisible()
    const bounds = await dialog.boundingBox()
    expect(bounds!.x).toBeGreaterThanOrEqual(0)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true)
    await page.screenshot({ path: `test-results/phase14-${name}-mobile.png` })
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  }
})
