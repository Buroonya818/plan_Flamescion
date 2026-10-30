import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { DEFAULT_MATERIAL_ITEMS, extended } from '../src/lib/customization'
import type { AppData } from '../src/types'
import { enterAdmin, reloadAdmin } from './helpers'

async function seed(page: Page, data = createInitialData()) {
  await page.addInitScript(({ key, value }) => {
    if (!sessionStorage.getItem('materials-seeded')) { localStorage.setItem(key, value); sessionStorage.setItem('materials-seeded', 'yes') }
  }, { key: STORAGE_KEY, value: JSON.stringify(data) })
  await page.goto('/'); await enterAdmin(page)
}
async function progress(page: Page) {
  await page.getByTestId('row-program-001').getByRole('button', { name: /^材料进度：/ }).click()
  return page.getByRole('dialog')
}
async function advanced(page: Page) {
  if (await page.locator('.advanced-toolbar .button.primary').count()) await page.locator('.advanced-toolbar .button.primary').click()
  else {
    page.once('dialog', d => d.accept())
    await page.getByRole('button', { name: '高级管理员模式', exact: true }).click()
  }
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: '材料多选项', exact: true }).click()
  return dialog
}
const stored = (page: Page) => page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as AppData, STORAGE_KEY)

test('old PS progress becomes materials; missing selections persist, cancel is safe and detailed view stays read-only', async ({ page }) => {
  const data = createInitialData()
  data.programs[0].stages.ps = { ...data.programs[0].stages.ps, status: 'PS待修改', note: '旧PS原文', date: '2026-11-01' }
  data.updatedAt = data.programs[0].updatedAt = '2026-10-20T00:00:00.000Z'
  await seed(page, data)
  await expect(page.getByRole('columnheader', { name: '材料进度', exact: true })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: 'PS进度', exact: true })).toHaveCount(0)
  expect((await stored(page)).programs[0].updatedAt).toBe(data.updatedAt)
  let dialog = await progress(page)
  await expect(dialog.getByRole('button', { name: '材料欠缺', exact: true })).toHaveAttribute('aria-pressed', 'true')
  for (const value of DEFAULT_MATERIAL_ITEMS) await expect(dialog.getByLabel(value, { exact: true })).not.toBeChecked()
  await dialog.getByLabel('CV', { exact: true }).check()
  await dialog.getByLabel('身份证/护照扫描件', { exact: true }).check()
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.getByTestId('row-program-001')).toContainText('缺：CV、身份证/护照扫描件')
  await reloadAdmin(page)
  dialog = await progress(page)
  await expect(dialog.getByLabel('CV', { exact: true })).toBeChecked()
  await expect(dialog.getByLabel('备注', { exact: false })).toHaveValue('旧PS原文')
  await expect(dialog.getByLabel('计划日期', { exact: false })).toHaveValue('2026-11-01')
  await dialog.getByLabel('CV', { exact: true }).uncheck()
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  expect((await stored(page)).programs[0].stages.ps.missing).toEqual(['CV', '身份证/护照扫描件'])
  await page.getByRole('button', { name: '管理员登出', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: '进入详细模式', exact: true }).click()
  dialog = await progress(page)
  await expect(dialog.getByLabel('CV', { exact: true })).toBeChecked()
  await expect(dialog.getByLabel('CV', { exact: true })).toBeDisabled()
  await expect(dialog.getByRole('button', { name: '保存', exact: true })).toHaveCount(0)
})

test('material catalog shares advanced draft save/cancel, migrates references and keeps recommendation edits independent', async ({ page }) => {
  const data = createInitialData()
  for (const p of data.programs.slice(0, 2)) { p.stages.ps.status = '材料欠缺'; p.stages.ps.missing = ['CV', 'PS']; p.stages.recommendation.missing = ['WM'] }
  await seed(page, data)
  const original = await stored(page)
  let dialog = await advanced(page)
  await dialog.getByLabel('选项名称 1', { exact: true }).fill('取消材料')
  await dialog.getByRole('button', { name: '网推多选项', exact: true }).click()
  await dialog.getByLabel('选项名称 1', { exact: true }).fill('取消网推')
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  expect(await stored(page)).toEqual(original)
  dialog = await advanced(page)
  await dialog.getByLabel('选项名称 1', { exact: true }).fill('履历原文')
  await dialog.getByRole('button', { name: '添加材料选项', exact: true }).click()
  await dialog.getByLabel('选项名称 7', { exact: true }).fill('作品集')
  page.once('dialog', async d => { expect(d.message()).toContain('2 个专业'); await d.dismiss() })
  await dialog.getByRole('button', { name: '删除选项 2', exact: true }).click()
  await expect(dialog.getByLabel('选项名称 2', { exact: true })).toHaveValue('PS')
  page.once('dialog', async d => { expect(d.message()).toContain('2 个专业'); await d.accept() })
  await dialog.getByRole('button', { name: '删除选项 2', exact: true }).click()
  await dialog.getByRole('button', { name: '网推多选项', exact: true }).click()
  await dialog.getByLabel('选项名称 1', { exact: true }).fill('独立网推')
  await dialog.getByRole('button', { name: '材料多选项', exact: true }).click()
  await expect(dialog.getByLabel('选项名称 1', { exact: true })).toHaveValue('履历原文')
  await dialog.getByRole('button', { name: '保存配置', exact: true }).click()
  await expect(dialog).toHaveCount(0)
  const saved = await stored(page)
  for (const p of saved.programs.slice(0, 2)) {
    expect(p.stages.ps.missing).toEqual(['履历原文'])
    expect(p.stages.recommendation.missing).toEqual(['独立网推'])
  }
  expect(saved.customization!.materialItems).toContain('作品集')
  await reloadAdmin(page)
  dialog = await progress(page)
  await expect(dialog.getByLabel('履历原文', { exact: true })).toBeChecked()
  await expect(dialog.getByLabel('PS', { exact: true })).toHaveCount(0)
  await dialog.getByLabel('作品集', { exact: true }).check()
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  const beforeInvalid = await stored(page)
  dialog = await advanced(page)
  await dialog.getByLabel('选项名称 1', { exact: true }).fill('作品集')
  await dialog.getByRole('button', { name: '保存配置', exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText('材料选项需唯一')
  expect(await stored(page)).toEqual(beforeInvalid)
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
})

test('materials round-trip a backup and invalid material references cannot replace current data', async ({ page }) => {
  const data = extended(createInitialData())
  data.customization!.materialItems = ['私人材料原文']
  data.programs[0].stages.ps.status = '材料欠缺'; data.programs[0].stages.ps.missing = ['私人材料原文']
  await seed(page, data)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出备份', exact: true }).click()
  const stream = await (await download).createReadStream()
  let text = ''; for await (const chunk of stream!) text += chunk.toString()
  const backup = JSON.parse(text) as AppData
  expect(backup.customization!.materialItems).toEqual(['私人材料原文'])
  page.once('dialog', d => d.accept())
  await page.locator('input[type=file]').setInputFiles({ name: 'materials.json', mimeType: 'application/json', buffer: Buffer.from(text) })
  await expect(page.getByTestId('row-program-001')).toContainText('缺：私人材料原文')
  const before = await stored(page)
  backup.customization!.materialItems = []
  await page.locator('input[type=file]').setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) })
  await expect(page.getByRole('alert')).toContainText('材料缺少项目无效')
  expect(await stored(page)).toEqual(before)
})

test('material editor and advanced tab localize in five languages at 320px without translating custom text', async ({ page }) => {
  const data = extended(createInitialData())
  data.programs[0].stages.ps.status = '材料欠缺'
  data.customization!.materialItems = [...DEFAULT_MATERIAL_ITEMS, '私人材料原文']
  await seed(page, data)
  await advanced(page); await page.keyboard.press('Escape')
  await page.setViewportSize({ width: 320, height: 1000 })
  for (const [locale, stage, legend, tab] of [
    ['zh-CN', '材料进度', '材料缺少', '材料多选项'],
    ['zh-TW', '材料進度', '材料缺少', '材料多選項'],
    ['en', 'Material progress', 'Missing materials', 'Material items'],
    ['ja', '書類の準備状況', '不足書類', '書類の複数選択項目'],
    ['de', 'Unterlagenfortschritt', 'Fehlende Unterlagen', 'Unterlagenelemente'],
  ]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    const program = page.getByTestId('mobile-program-001').locator('.mobile-program-button')
    await program.focus(); await program.press('Enter')
    const cell = page.getByRole('dialog').getByRole('button', { name: new RegExp(`^${stage}：`) })
    await cell.focus(); await cell.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('group', { name: legend, exact: true })).toBeVisible()
    await expect(dialog.getByLabel('私人材料原文', { exact: true })).toBeVisible()
    await expect(dialog.getByRole('checkbox')).toHaveCount(7)
    if (locale === 'en' || locale === 'de') {
      const text = await dialog.evaluate(el => { const copy = el.cloneNode(true) as HTMLElement; copy.querySelectorAll('[data-verbatim]').forEach(n => n.remove()); return copy.textContent })
      expect(text).not.toMatch(/[\u3400-\u9fff]/)
    }
    expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    if (locale === 'de') await dialog.screenshot({ path: 'test-results/materials-editor-de-mobile.png' })
    await page.keyboard.press('Escape')
    await page.locator('.advanced-toolbar .button.primary').click()
    await page.getByRole('dialog').getByRole('button', { name: tab, exact: true }).click()
    if (locale === 'en' || locale === 'de') expect(await page.getByRole('dialog').innerText()).not.toMatch(/[\u3400-\u9fff]/)
    await expect(page.getByRole('dialog').locator('input').last()).toHaveValue('私人材料原文')
    expect(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if (locale === 'de') await page.getByRole('dialog').screenshot({ path: 'test-results/materials-config-de-mobile.png' })
    await page.keyboard.press('Escape')
  }
})
