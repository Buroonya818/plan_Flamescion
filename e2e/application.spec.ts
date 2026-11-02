import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { STAGES } from '../src/data/stages'
import { PROGRAMS } from '../src/data/programs'
import { openStage, reloadAdmin, visitAdmin } from './helpers'

const row = (page: Page, serial = 1) => page.getByTestId(`row-program-${String(serial).padStart(3, '0')}`)
async function edit(page: Page, label = '材料进度', serial = 1) {
  await openStage(page, `program-${String(serial).padStart(3, '0')}`, new RegExp(`^${label}：`))
  return page.getByRole('dialog')
}
async function load(page: Page, data = createInitialData()) {
  await page.addInitScript(({ key, value }) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(key, value); sessionStorage.setItem('seeded', 'yes') } }, { key: STORAGE_KEY, value: JSON.stringify(data) })
  await visitAdmin(page)
}

test('初始 22 个专业、11 列、154 个未设置单元格，所有操作不请求在线服务', async ({ page }) => {
  const external: string[] = []
  const errors: string[] = []
  page.on('request', request => { if (!request.url().startsWith('http://127.0.0.1:5173') && !request.url().startsWith('data:')) external.push(request.url()) })
  page.on('pageerror', error => errors.push(error.message))
  await visitAdmin(page)
  await expect(page.getByRole('heading', { name: '留学申请规划', exact: true })).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(PROGRAMS.length)
  await expect(page.locator('thead th')).toHaveCount(11)
  await expect(page.locator('.progress-cell .status-badge').filter({ hasText: /^未设置$/ })).toHaveCount(PROGRAMS.length * STAGES.length)
  await expect(page.locator('.task-count')).toHaveCount(0)
  await expect(page.locator('.global-card[aria-pressed="true"]')).toHaveCount(0)
  expect(external).toEqual([])
  expect(errors).toEqual([])
  await page.screenshot({ path: 'test-results/desktop.png', fullPage: true })
})

test('排序正确且持久化，按 ID 编辑后不串数据，取消及清除准确', async ({ page }) => {
  await visitAdmin(page)
  await page.getByLabel('查看顺序').selectOption('difficulty')
  await expect(page.locator('tbody tr').first()).toHaveAttribute('data-testid', 'row-program-017')
  let dialog = await edit(page, '材料进度', 17)
  await dialog.getByRole('button', { name: '材料已备全', exact: true }).click()
  await dialog.getByLabel('备注').fill('只属于第17个专业')
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(row(page,17).getByRole('button', { name: /^材料进度/ })).toContainText('材料已备全')
  await expect(row(page,1).getByRole('button', { name: /^材料进度/ })).toContainText('未设置')
  await reloadAdmin(page)
  await expect(page.getByLabel('查看顺序')).toHaveValue('difficulty')
  dialog = await edit(page, '材料进度', 17)
  await expect(dialog.getByLabel('备注')).toHaveValue('只属于第17个专业')
  await dialog.getByRole('button', { name: '材料欠缺', exact: true }).click()
  await dialog.getByRole('button', { name: '取消', exact: true }).click()
  await expect(row(page,17).getByRole('button', { name: /^材料进度/ })).toContainText('材料已备全')
  dialog = await edit(page, '材料进度', 17)
  page.once('dialog', d => d.accept())
  await dialog.getByRole('button', { name: '清除', exact: true }).click()
  await expect(row(page,17).getByRole('button', { name: /^材料进度/ })).toContainText('未设置')
})

test('网推多选缺少项在切换状态及刷新后保留', async ({ page }) => {
  await visitAdmin(page)
  let dialog = await edit(page, '网推进度')
  await dialog.getByRole('button', { name: '部分提交', exact: true }).click()
  await dialog.getByLabel('WM', { exact: true }).check()
  await dialog.getByLabel('校内', { exact: true }).check()
  await dialog.getByRole('button', { name: '全部提交', exact: true }).click()
  await expect(dialog.getByRole('group', { name: '推荐人信息表' })).toBeVisible()
  await dialog.getByRole('button', { name: '部分提交', exact: true }).click()
  await expect(dialog.getByLabel('WM', { exact: true })).toBeChecked()
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await reloadAdmin(page)
  await expect(row(page).getByRole('button', { name: /^网推进度/ })).toContainText('WM · 暂未联系')
  await expect(row(page).getByRole('button', { name: /^网推进度/ })).toContainText('校内 · 暂未联系')
  dialog = await edit(page, '网推进度')
  await expect(dialog.getByLabel('校内', { exact: true })).toBeChecked()
  await dialog.getByRole('button', { name: '关闭弹窗', exact: true }).click()
})

test('报名和押金使用相同金额规则，实际金额必填，汇率及币种独立回显', async ({ page }) => {
  await visitAdmin(page)
  for (const label of ['报名进度','押金进度']) {
    const dialog = await edit(page, label)
    await dialog.getByRole('button', { name: label === '报名进度' ? '已缴费' : '已缴纳', exact: true }).click()
    await dialog.getByRole('button', { name: '保存', exact: true }).click()
    await expect(dialog.getByRole('alert')).toContainText('实际金额')
    await dialog.getByLabel('计划金额', { exact: true }).fill('200')
    await dialog.getByLabel('计划金额币种', { exact: true }).selectOption('SGD')
    await dialog.getByLabel('实际金额', { exact: true }).fill('100')
    await dialog.getByLabel('实际金额币种', { exact: true }).selectOption('GBP')
    await dialog.getByLabel('当日实际人民币时价', { exact: true }).fill('9.2')
    await expect(dialog.locator('.money-reference')).toContainText('920 CNY')
    await dialog.getByRole('button', { name: '保存', exact: true }).click()
  }
  await reloadAdmin(page)
  const dialog = await edit(page, '押金进度')
  await expect(dialog.getByLabel('计划金额币种', { exact: true })).toHaveValue('SGD')
  await expect(dialog.getByLabel('实际金额币种', { exact: true })).toHaveValue('GBP')
  await expect(dialog.getByLabel('当日实际人民币时价', { exact: true })).toHaveValue('9.2')
  await dialog.getByLabel('实际金额币种', { exact: true }).selectOption('CNY')
  await expect(dialog.getByLabel('当日实际人民币时价', { exact: true })).toHaveCount(0)
  await expect(dialog.locator('.money-reference')).toContainText('100 CNY')
})

test('同日待办计数、完成减少、筛选不改变汇总，从日历正确定位隐藏目标', async ({ page }) => {
  const data = createInitialData()
  const date = new Date()
  const today = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
  data.programs[0].stages.ps.date = today
  data.programs[0].stages.ps.note = '日历定位测试'
  data.programs[1].stages.application.date = today
  data.programs[1].stages.ps.status = 'PS完成'
  await load(page, data)
  await expect(page.getByTestId(`day-${today}`)).toContainText('2')
  await page.getByRole('button', { name: '筛选材料进度：材料已备全，1 个专业', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(1)
  await expect(page.getByTestId(`day-${today}`)).toContainText('2')
  await page.getByTestId(`day-${today}`).click()
  let dialog = page.getByRole('dialog')
  await dialog.locator('.day-task').first().click()
  dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading')).toContainText('材料进度')
  await expect(dialog.getByLabel('备注')).toHaveValue('日历定位测试')
  await dialog.getByRole('button', { name: '材料已备全', exact: true }).click()
  await dialog.getByRole('button', { name: '保存', exact: true }).click()
  await expect(page.locator('tbody tr')).toHaveCount(PROGRAMS.length)
  await expect(page.getByTestId(`day-${today}`).locator('.task-count')).toHaveText('1')
  await expect(page.getByRole('button', { name: '筛选材料进度：材料已备全，2 个专业', exact: true })).toBeVisible()
})

test('进度分组、拒信放弃置底，只在进度模式生效，修改后恢复', async ({ page }) => {
  const data = createInitialData('progress')
  data.programs[0].stages.admission.status = '拒信'
  data.programs[1].stages.decision.status = '已放弃'
  data.programs[2].stages.admission.status = 'Offer'
  await load(page, data)
  await expect(page.locator('tbody tr').first()).toHaveAttribute('data-testid','row-program-003')
  await expect(page.locator('tbody tr').last()).toHaveAttribute('data-testid','row-program-001')
  await page.getByLabel('查看顺序').selectOption('serial')
  await expect(page.locator('tbody tr').first()).toHaveAttribute('data-testid','row-program-001')
  const dialog = await edit(page,'录取状态')
  await dialog.getByRole('button',{name:'Offer',exact:true}).click()
  await dialog.getByRole('button',{name:'保存',exact:true}).click()
  await page.getByLabel('查看顺序').selectOption('progress')
  await expect(page.locator('tbody tr').first()).toHaveAttribute('data-testid','row-program-001')
})

test('全局任务无 Offer 也可独立切换并刷新保留；清空确认保留基础数据', async ({ page }) => {
  await visitAdmin(page)
  await page.getByRole('button',{name:'宿舍进度：未完成',exact:true}).click()
  await reloadAdmin(page)
  await expect(page.getByRole('button',{name:'宿舍进度：已完成',exact:true})).toHaveAttribute('aria-pressed','true')
  page.once('dialog', d => d.dismiss())
  await page.getByRole('button',{name:'清空进度',exact:true}).click()
  await expect(page.getByRole('button',{name:'宿舍进度：已完成',exact:true})).toBeVisible()
  page.once('dialog', d => d.accept())
  await page.getByRole('button',{name:'清空进度',exact:true}).click()
  await expect(page.getByRole('button',{name:'宿舍进度：未完成',exact:true})).toBeVisible()
  await expect(page.locator('tbody tr')).toHaveCount(PROGRAMS.length)
  await expect(row(page).locator('.difficulty-label')).toHaveText('A2偏冲刺++')
})

test('JSON 全量导出、导入有效备份、拒绝错误文件且不覆盖', async ({ page }) => {
  await visitAdmin(page)
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button',{name:'导出备份',exact:true}).click()
  const download = await downloadPromise
  const stream = await download.createReadStream()
  let content = ''
  for await (const chunk of stream!) content += chunk.toString()
  expect(JSON.parse(content).programs).toHaveLength(PROGRAMS.length)
  const data = createInitialData('priority')
  data.programs[0].stages.ps.status = 'PS完成'
  page.once('dialog', d => d.accept())
  await page.locator('input[type=file]').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  await expect(page.getByLabel('查看顺序')).toHaveValue('priority')
  await expect(row(page).getByRole('button',{name:/^材料进度/})).toContainText('材料已备全')
  await page.locator('input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{bad')})
  await expect(page.getByRole('alert')).toContainText('不是有效的 JSON')
  await expect(row(page).getByRole('button',{name:/^材料进度/})).toContainText('材料已备全')
})

test('存档损坏时保护原文，阻止普通编辑覆盖，可确认清空恢复', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, '{bad-original'), STORAGE_KEY)
  await visitAdmin(page)
  await expect(page.getByRole('alert')).toContainText('存档无法读取')
  const dialog = await edit(page)
  await dialog.getByRole('button',{name:'材料已备全',exact:true}).click()
  await dialog.getByRole('button',{name:'保存',exact:true}).click()
  await expect(dialog.getByRole('alert')).toContainText('未能保存')
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEY)).toBe('{bad-original')
  await dialog.getByRole('button',{name:'取消',exact:true}).click()
  page.once('dialog',d=>d.accept())
  await page.getByRole('button',{name:'清空进度',exact:true}).click()
  await expect(page.locator('.storage-error')).toHaveCount(0)
})

test('桌面横向滚动时两列固定且不重叠，详情链接正确，Escape 关闭', async ({ page }) => {
  await visitAdmin(page)
  const before = await row(page).locator('.sticky-program').boundingBox()
  await page.locator('.table-scroll').evaluate(element => { element.scrollLeft = 900 })
  const after = await row(page).locator('.sticky-program').boundingBox()
  const serial = await row(page).locator('.sticky-serial').boundingBox()
  expect(Math.abs(before!.x-after!.x)).toBeLessThan(1)
  expect(after!.x).toBeGreaterThanOrEqual(serial!.x+serial!.width-1)
  await row(page).getByRole('button',{name:/^查看专业详情/}).click()
  await expect(page.getByRole('dialog').getByRole('link',{name:'访问项目官网'})).toHaveAttribute('href','https://www.comp.nus.edu.sg/programmes/pg/mis/')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('手机无页面横向溢出，专业卡片打开详情且金额输入可操作', async ({ page }) => {
  await page.setViewportSize({width:390,height:844})
  await visitAdmin(page)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const dialog = await edit(page, '押金进度')
  await dialog.getByRole('button',{name:'计划缴纳',exact:true}).click()
  await dialog.getByLabel('计划金额',{exact:true}).fill('500')
  await dialog.getByRole('button',{name:'保存',exact:true}).click()
  const saved = await edit(page, '押金进度')
  await expect(saved.getByLabel('计划金额', { exact: true })).toHaveValue('500')
  await page.keyboard.press('Escape')
  await expect(page.locator('.table-scroll')).toHaveCount(0)
  await page.screenshot({path:'test-results/mobile.png',fullPage:true})
})

for (const stage of STAGES) {
  test(`${stage.label}：全部状态、日期、备注均可保存并精确回显`, async ({ page }) => {
    await visitAdmin(page)
    for (const option of stage.options) {
      const dialog = await edit(page, stage.label)
      await dialog.getByRole('button', {name:option.value,exact:true}).click()
      await dialog.getByLabel('计划日期').fill('2026-12-01')
      await dialog.getByLabel('备注').fill(`验证-${stage.key}-${option.value}`)
      if (stage.key === 'fee' || stage.key === 'deposit') await dialog.getByLabel('实际金额', {exact:true}).fill('0')
      await dialog.getByRole('button', {name:'保存',exact:true}).click()
      await expect(row(page).getByRole('button', {name:new RegExp(`^${stage.label}：`)})).toContainText(option.value)
    }
    await reloadAdmin(page)
    const dialog = await edit(page, stage.label)
    await expect(dialog.getByLabel('计划日期')).toHaveValue('2026-12-01')
    await expect(dialog.getByLabel('备注')).toHaveValue(`验证-${stage.key}-${stage.options.at(-1)!.value}`)
    await dialog.getByRole('button', {name:'取消',exact:true}).click()
  })
}

test('跨标签页冲突不覆盖新数据，提示刷新并保留当前草稿', async ({ page, context }) => {
  await visitAdmin(page)
  const other = await context.newPage()
  await visitAdmin(other)
  await page.getByRole('button',{name:'宿舍进度：未完成',exact:true}).click()
  await expect(other.locator('.storage-error')).toContainText('另一个页面')
  const dialog = await edit(other)
  await dialog.getByRole('button',{name:'材料已备全',exact:true}).click()
  await dialog.getByRole('button',{name:'保存',exact:true}).click()
  await expect(dialog.getByRole('alert')).toContainText('未能保存')
  expect(await other.evaluate(key=>JSON.parse(localStorage.getItem(key)!).globals.housing,STORAGE_KEY)).toBe(true)
  await reloadAdmin(other)
  await expect(other.getByRole('button',{name:'宿舍进度：已完成',exact:true})).toBeVisible()
})

test('存储写入失败不丢失编辑内容，不显示虚假成功', async ({ page }) => {
  await visitAdmin(page)
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Quota exceeded','QuotaExceededError') } })
  const dialog = await edit(page)
  await dialog.getByRole('button',{name:'材料已备全',exact:true}).click()
  await dialog.getByLabel('备注').fill('保存失败时必须保留')
  await dialog.getByRole('button',{name:'保存',exact:true}).click()
  await expect(dialog.getByLabel('备注')).toHaveValue('保存失败时必须保留')
  await expect(dialog.getByRole('alert')).toContainText('未能保存')
  await expect(page.locator('.storage-error')).toContainText('保存失败')
})

test('月份切换、返回今天、阶段标签键盘与空筛选操作可用', async ({ page }) => {
  await visitAdmin(page)
  const before = await page.locator('.month-controls h3').textContent()
  await page.getByRole('button',{name:'下个月',exact:true}).click()
  expect(await page.locator('.month-controls h3').textContent()).not.toBe(before)
  await page.getByRole('button',{name:'回到今天',exact:true}).click()
  await expect(page.locator('.month-controls h3')).toHaveText(before!)
  await page.getByRole('tab',{name:'申请前'}).click()
  await expect(page.locator('.summary-card')).toHaveCount(1)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.summary-card')).toHaveCount(7)
  await page.getByRole('button',{name:'筛选材料进度：材料已备全，0 个专业',exact:true}).click()
  await expect(page.locator('tbody tr')).toHaveCount(0)
  await page.getByRole('button',{name:'显示全部专业',exact:true}).click()
  await expect(page.locator('tbody tr')).toHaveCount(PROGRAMS.length)
  await page.getByRole('tab',{name:'申请后'}).click()
  await expect(page.getByRole('link',{name:'查看全局任务'})).toBeVisible()
})

test('平板 820px 与窄手机 320px 布局无横向溢出', async ({ page }) => {
  for (const width of [820,320]) {
    await page.setViewportSize({width,height:900})
    await visitAdmin(page)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    await expect(page.getByRole('button',{name:'导出备份',exact:true})).toBeVisible()
    if (width <= 600) {
      await expect(page.getByTestId('mobile-program-001').locator('.mobile-program-button')).toBeVisible()
      await expect(page.locator('.table-scroll')).toHaveCount(0)
    } else await expect(row(page).locator('.sticky-program')).toBeVisible()
  }
})

test('第 21、22 个专业名称配色与官网正确，可独立编辑并进入日历', async ({ page }) => {
  await visitAdmin(page)
  await expect(page.locator('.hero-number')).toHaveText('22个')
  await expect(page.locator('.hero-caption')).toContainText('8 所院校')
  for (const serial of [21,22]) {
    const program = PROGRAMS[serial-1]
    await expect(row(page,serial).locator('.difficulty-label')).toHaveText('C0匹配+')
    await expect(row(page,serial).locator('.difficulty-label')).toHaveCSS('background-color','rgb(146, 208, 80)')
    await expect(row(page,serial).locator('.priority-col .indicator')).toHaveText('E')
    await expect(row(page,serial).locator('.priority-col .indicator')).toHaveCSS('background-color','rgba(0, 0, 0, 0)')
    await row(page,serial).getByRole('button',{name:/^查看专业详情/}).click()
    await expect(page.getByRole('dialog')).toContainText(program.nameEn)
    await expect(page.getByRole('dialog').getByRole('link',{name:'访问项目官网'})).toHaveAttribute('href',program.url)
    await page.keyboard.press('Escape')
  }
  const date = await page.evaluate(() => {const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})
  const dialog = await edit(page,'材料进度',21)
  await dialog.getByRole('button',{name:'材料欠缺',exact:true}).click()
  await dialog.getByLabel('计划日期').fill(date)
  await dialog.getByLabel('备注').fill('爱丁堡21待办')
  await dialog.getByRole('button',{name:'保存',exact:true}).click()
  await expect(row(page,22).getByRole('button',{name:/^材料进度/})).toContainText('未设置')
  await expect(page.getByTestId(`day-${date}`).locator('.task-count')).toHaveText('1')
  await page.getByTestId(`day-${date}`).click()
  await page.getByRole('dialog').locator('.day-task').click()
  await expect(page.getByRole('dialog').getByLabel('备注')).toHaveValue('爱丁堡21待办')
  await page.keyboard.press('Escape')
  await page.getByLabel('查看顺序').selectOption('progress')
  await expect(page.locator('tbody tr').first()).toHaveAttribute('data-testid','row-program-021')
})

test('旧 20 专业本地存档无损显示为 22，首次编辑才写回完整集合', async ({ page }) => {
  const old = createInitialData('difficulty')
  old.programs = old.programs.slice(0,20)
  old.programs[0].stages.ps = {...old.programs[0].stages.ps,status:'PS完成',note:'保留旧20进度'}
  old.programs[0].stages.fee.money = {planned:200,plannedCurrency:'SGD',actual:100,actualCurrency:'GBP',exchangeRate:9.2}
  old.globals.visa = true
  await load(page,old)
  await expect(page.locator('tbody tr')).toHaveCount(22)
  await expect(page.locator('.storage-error')).toHaveCount(0)
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).programs.length,STORAGE_KEY)).toBe(20)
  await expect(row(page).getByRole('button',{name:/^材料进度/})).toContainText('材料已备全')
  await expect(page.getByRole('button',{name:'签证进度：已完成',exact:true})).toBeVisible()
  await expect(row(page,21).getByRole('button',{name:/^材料进度/})).toContainText('未设置')
  const dialog = await edit(page,'材料进度',22)
  await dialog.getByRole('button',{name:'材料已备全',exact:true}).click()
  await dialog.getByRole('button',{name:'保存',exact:true}).click()
  const stored = await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),STORAGE_KEY)
  expect(stored.programs).toHaveLength(22)
  const expected = structuredClone(old.programs)
  expected[0].stages.ps.status = '材料已备全'
  expect(stored.programs.slice(0,20)).toEqual(expected)
  expect(stored.globals).toEqual(old.globals)
  expect(stored.sortMode).toBe('difficulty')
  await reloadAdmin(page)
  await expect(row(page,22).getByRole('button',{name:/^材料进度/})).toContainText('材料已备全')
})

test('导入旧 20 专业 JSON 后补空白新专业，21 条不完整备份拒绝覆盖', async ({ page }) => {
  await visitAdmin(page)
  const old = createInitialData('priority')
  old.programs = old.programs.slice(0,20)
  old.programs[19].stages.ps.status = 'PS完成'
  page.once('dialog',dialog=>dialog.accept())
  await page.locator('input[type=file]').setInputFiles({name:'old-20.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))})
  await expect(page.getByRole('status')).toContainText('22 个专业')
  await expect(page.locator('tbody tr')).toHaveCount(22)
  await expect(row(page,20).getByRole('button',{name:/^材料进度/})).toContainText('材料已备全')
  await expect(row(page,21).getByRole('button',{name:/^材料进度/})).toContainText('未设置')
  const incomplete = createInitialData()
  incomplete.programs.pop()
  await page.locator('input[type=file]').setInputFiles({name:'invalid-21.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(incomplete))})
  await expect(page.getByRole('alert')).toContainText('完整的 22 个专业')
  await expect(row(page,20).getByRole('button',{name:/^材料进度/})).toContainText('材料已备全')
  await expect(page.getByLabel('查看顺序')).toHaveValue('priority')
})

test('22 专业备份包含筛选隐藏的新进度，导入后金额备注完整恢复', async ({ page }) => {
  const data = createInitialData()
  data.programs[20].stages.ps.status = '材料已备全'
  data.programs[21].stages.deposit = {...data.programs[21].stages.deposit,status:'已缴纳',note:'爱丁堡22押金',money:{planned:200,plannedCurrency:'SGD',actual:100,actualCurrency:'GBP',exchangeRate:9.2}}
  await load(page,data)
  await page.getByRole('button',{name:'筛选材料进度：材料已备全，1 个专业',exact:true}).click()
  await expect(page.locator('tbody tr')).toHaveCount(1)
  const pending = page.waitForEvent('download')
  await page.getByRole('button',{name:'导出备份',exact:true}).click()
  const stream = await (await pending).createReadStream()
  let content = ''
  for await (const chunk of stream!) content += chunk.toString()
  expect(JSON.parse(content).programs).toEqual(data.programs)
  page.once('dialog',dialog=>dialog.accept())
  await page.getByRole('button',{name:'清空进度',exact:true}).click()
  page.once('dialog',dialog=>dialog.accept())
  await page.locator('input[type=file]').setInputFiles({name:'new-22.json',mimeType:'application/json',buffer:Buffer.from(content)})
  await expect(page.getByRole('status')).toContainText('22 个专业')
  const dialog = await edit(page,'押金进度',22)
  await expect(dialog.getByLabel('备注')).toHaveValue('爱丁堡22押金')
  await expect(dialog.getByLabel('实际金额',{exact:true})).toHaveValue('100')
  await expect(dialog.getByLabel('实际金额币种',{exact:true})).toHaveValue('GBP')
  await expect(dialog.getByLabel('当日实际人民币时价',{exact:true})).toHaveValue('9.2')
})
