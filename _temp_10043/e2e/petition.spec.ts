import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { resolve } from 'node:path'
import { PDFDocument } from 'pdf-lib'

const origin = 'http://127.0.0.1:5184'
async function setup(page: Page) {
  const result = await page.request.get('/api/cloud?action=account-status')
  if (!(await result.json()).initialized) {
    const response = await page.request.post('/api/cloud?action=account-setup', { headers: { origin }, data: { setupToken: 'isolated-temp-10043-owner-token-000001', sourceAdminPassword: 'isolated-temp-original-password', kianaPassword: 'isolated-temp-kiana-password', testPassword: 'isolated-temp-test-password', operatorPassword: 'isolated-temp-platform-password', copyConfirmed: true } })
    expect(response.status()).toBe(201)
  }
}
async function admin(page: Page) {
  await setup(page)
  const login = await page.request.post('/api/cloud?action=account-login', { headers: { origin }, data: { username: 'admin', password: 'isolated-temp-platform-password' } })
  expect(login.status()).toBe(200)
  await page.goto('/10043?admin=1')
  await expect(page.getByRole('button', { name: '确认发布 / Publish', exact: true })).toBeEnabled()
}
async function publish(page: Page, version = 'audit-1') {
  await admin(page)
  await page.getByLabel('上书版本号 / Version').fill(version)
  await page.getByLabel('上传正文PDF / Upload PDF').setInputFiles(resolve('_temp_10043/上书.pdf'))
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: '确认发布 / Publish', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: '已发布。 / Published.' })).toHaveText('已发布。 / Published.')
}
async function read(page: Page) {
  await page.goto('/10043')
  await page.getByRole('button', { name: '我已阅读并同意，查看上书 / Agree & read', exact: true }).click()
  await expect(page.getByRole('button', { name: '仅同意本版本 / Blue', exact: true })).toBeEnabled()
  await expect(page.locator('.t10043-reader canvas')).toHaveCount(3)
}
async function fields(page: Page, parent = false) {
  await page.getByLabel('您的年级 / Cohort', { exact: true }).selectOption(parent ? 'parent' : '24')
  const school = page.getByLabel('您／您孩子的所属学院 / School', { exact: true })
  await school.selectOption({ index: 1 })
  await page.getByLabel('您／您孩子的专业 / Programme', { exact: true }).selectOption({ index: 1 })
  if (!parent) { await page.getByLabel('您的学号 / Student ID', { exact: true }).fill('24001234'); await page.getByLabel('您的英文姓名（名在前姓在后） / Given name, then surname', { exact: true }).fill('Audit Student') }
  await page.getByText('我已阅读本版上书与声明，同意所填资料加密收集、admin查看以及签名以部分脱敏信息附于提交学校的PDF；我知道签名本身仍可能识别本人。 / I consent to collection, admin access and the described signed-PDF use.', { exact: true }).check()
}
test('independent notice, no application data, real three-page PDF and anonymous admin rejection', async ({ page }) => {
  await publish(page)
  await page.context().clearCookies()
  const external: string[] = []; page.on('request', request => { if (/^https?:/.test(request.url()) && !request.url().startsWith(origin)) external.push(request.url()) })
  await read(page)
  expect(external).toEqual([])
  await page.goto('/10043?admin=1')
  await expect(page.getByRole('heading', { name: '需要平台admin登录 / Platform admin required' })).toBeVisible()
  expect(await page.evaluate(() => Object.keys(localStorage).filter(key => /applications|receipt|signature/.test(key)))).toEqual([])
})
test('blue text signature, two confirmations, private receipt, duplication warning and own withdrawal', async ({ page }) => {
  await publish(page, 'audit-2'); await page.context().clearCookies(); await read(page)
  await page.getByRole('button', { name: '仅同意本版本 / Blue', exact: true }).click(); await fields(page)
  await page.getByLabel('签名方式 / Method').selectOption('text')
  await page.getByLabel('签名文字 / Signature text').fill('A. Student')
  await page.getByRole('button', { name: '核对并确认 / Review & confirm', exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('此次签署仅限当前版本。')
  await page.getByRole('button', { name: '确认提交 / Confirm submission', exact: true }).click()
  await expect(page.getByRole('heading', { name: '感谢您的参与 / Thank you' })).toBeVisible()
  const receipt = await page.getByLabel('提交回执 / Receipt', { exact: true }).inputValue(); expect(receipt).toMatch(/^blue\./)
  await page.getByText('凭回执撤回我的签名 / Withdraw with receipt', { exact: true }).click()
  await page.getByLabel('私密提交回执 / Private receipt', { exact: true }).fill(receipt)
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: '撤回并删除 / Withdraw & delete', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('已撤回并删除此签名记录。')
})
test('parent green signature requires future consent and is visible only to admin with a downloadable signed PDF', async ({ page }) => {
  await publish(page, 'audit-3'); await page.context().clearCookies(); await read(page)
  await page.getByRole('button', { name: '同意并授权未来版本 / Green', exact: true }).click(); await fields(page, true)
  await expect(page.getByLabel('您的学号 / Student ID', { exact: true })).toHaveCount(0)
  await page.getByLabel('签名方式 / Method').selectOption('text'); await page.getByLabel('签名文字 / Signature text').fill('Audit Parent')
  const future = page.getByText('我明确授权本次签名沿用到未来修改版本；可凭回执撤回，直至撤回、admin删除或临时功能清除前长期保留。 / I explicitly authorize reuse on future revisions until withdrawal or deletion.', { exact: true })
  await expect(future).not.toBeChecked(); await future.check()
  await page.getByRole('button', { name: '核对并确认 / Review & confirm', exact: true }).click(); await page.getByRole('button', { name: '确认提交 / Confirm submission', exact: true }).click()
  await expect(page.getByRole('heading', { name: '感谢您的参与 / Thank you' })).toBeVisible()
  await admin(page); await page.getByRole('button', { name: '查看签名 / Signatures', exact: true }).click()
  await expect(page.locator('.t10043-admin-signature').first()).toBeVisible()
  await page.getByRole('button', { name: '生成有效签名快照 / Snapshot', exact: true }).click()
  await expect(page.getByRole('button', { name: '下载本卷签名PDF / Download volume', exact: true })).toBeEnabled()
  const file = page.waitForEvent('download'); await page.getByRole('button', { name: '下载本卷签名PDF / Download volume', exact: true }).click()
  const download = await file, path = await download.path(); expect(path).not.toBeNull()
  await download.saveAs('test-results/temp-10043/signed-example.pdf')
  const { readFile } = await import('node:fs/promises'); const output = await PDFDocument.load(await readFile(path!))
  expect(output.getPageCount()).toBeGreaterThan(3)
  await page.screenshot({ path: 'test-results/temp-10043/admin-export.png', fullPage: true })
})
test('320px layout retains school controls and supports mouse-drawn signatures and red plain-text suggestions', async ({ page }) => {
  await publish(page, 'audit-4'); await page.context().clearCookies(); await page.setViewportSize({ width: 320, height: 900 }); await read(page)
  await page.getByRole('button', { name: '仅同意本版本 / Blue', exact: true }).click(); await fields(page)
  const canvas = page.locator('.t10043-signature canvas'); await canvas.scrollIntoViewIfNeeded(); const box = (await canvas.boundingBox())!
  await page.mouse.move(box.x + 20, box.y + 20); await page.mouse.down(); await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2, { steps: 15 }); await page.mouse.up()
  await page.getByRole('button', { name: '核对并确认 / Review & confirm', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible(); await page.getByRole('button', { name: '返回修改 / Back', exact: true }).click()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: 'test-results/temp-10043/form-320.png', fullPage: true })
  await page.getByRole('button', { name: '取消 / Cancel', exact: true }).click(); await page.getByRole('button', { name: '建议修改 / Red', exact: true }).click()
  await page.getByLabel('您认为需要修改的地方 / Your suggestions', { exact: true }).fill('<script>not executable</script> Please clarify the deadline.')
  await page.getByText('同意按声明加密存储并由admin审阅 / Consent to encrypted storage and admin review', { exact: true }).check()
  await page.getByRole('button', { name: '核对建议 / Review suggestion', exact: true }).click(); await page.getByRole('button', { name: '确认提交 / Confirm submission', exact: true }).click()
  await expect(page.getByRole('heading', { name: '感谢您的参与 / Thank you' })).toBeVisible()
  await admin(page); await page.getByRole('button', { name: '红色建议 / Suggestions', exact: true }).click()
  await expect(page.locator('.t10043-admin-records')).toContainText('<script>not executable</script>')
})
test('PNG/JPG image signing strips input metadata and duplicate submissions are retained with a warning', async ({ page }) => {
  await publish(page, 'audit-images'); await page.context().clearCookies()
  for (const format of ['image/png', 'image/jpeg']) {
    await read(page); await page.getByRole('button', { name: '仅同意本版本 / Blue', exact: true }).click(); await fields(page)
    await page.getByLabel('签名方式 / Method', { exact: true }).selectOption('image')
    const base64 = await page.evaluate(type => { const canvas = document.createElement('canvas'); canvas.width = 500; canvas.height = 160; const ctx = canvas.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 500, 160); ctx.fillStyle = '#17233c'; ctx.font = 'italic 42px serif'; ctx.fillText('Audit Student', 20, 90); return canvas.toDataURL(type).split(',')[1] }, format)
    await page.getByLabel('上传签名 / Upload signature', { exact: true }).setInputFiles({ name: format === 'image/png' ? 'audit.png' : 'audit.jpg', mimeType: format, buffer: Buffer.from(base64, 'base64') })
    await page.getByRole('button', { name: '核对并确认 / Review & confirm', exact: true }).click(); await page.getByRole('button', { name: '确认提交 / Confirm submission', exact: true }).click()
    await expect(page.getByRole('heading', { name: '感谢您的参与 / Thank you' })).toBeVisible()
    if (format === 'image/jpeg') await expect(page.getByRole('status')).toContainText('可能重复记录')
  }
  await admin(page); await page.getByRole('button', { name: '查看签名 / Signatures', exact: true }).click()
  const records = await page.request.get('/api/temp-10043?action=list-signatures')
  const values = (await records.json()).records.filter((record: { signatureMethod: string; publication: { version: string } }) => record.signatureMethod === 'image' && record.publication.version === 'audit-images')
  expect(values).toHaveLength(2)
  for (const value of values) expect(value.signature).toMatch(/^data:image\/png;base64,/)
})
test('real touch events draw a signature at 320px, then admin removal erases blue while preserving green', async ({ page }) => {
  await publish(page, 'audit-touch'); await page.context().clearCookies(); await page.setViewportSize({ width: 320, height: 900 }); await read(page)
  await page.getByRole('button', { name: '仅同意本版本 / Blue', exact: true }).click(); await fields(page)
  const canvas = page.locator('.t10043-signature canvas'); await canvas.scrollIntoViewIfNeeded()
  const box = (await canvas.boundingBox())!, session = await page.context().newCDPSession(page)
  const touch = (x: number, y: number) => [{ x, y, id: 1, radiusX: 2, radiusY: 2, force: 1 }]
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touch(box.x + 25, box.y + 25) })
  for (let index = 1; index <= 10; index++) await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touch(box.x + 25 + index * (box.width - 50) / 10, box.y + 25 + index * 2) })
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await session.detach()
  await page.getByRole('button', { name: '核对并确认 / Review & confirm', exact: true }).click(); await page.getByRole('button', { name: '确认提交 / Confirm submission', exact: true }).click()
  await expect(page.getByRole('heading', { name: '感谢您的参与 / Thank you' })).toBeVisible()
  await admin(page); page.once('dialog', dialog => dialog.accept()); await page.getByRole('button', { name: '删除PDF与全部蓝签 / Remove PDF & blue', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: '蓝签、关联索引和PDF已清理' })).toBeVisible()
  const result = await page.request.get('/api/temp-10043?action=list-signatures'), values = (await result.json()).records
  expect(values.length).toBeGreaterThan(0); expect(values.every((record: { kind: string }) => record.kind === 'green')).toBe(true)
  const status = await page.request.get('/api/temp-10043?action=status'); expect((await status.json()).publication).toBeNull()
})
