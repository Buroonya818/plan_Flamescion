import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import type { AppData } from '../src/types'
import { createInitialData, parseBackup, STORAGE_KEY, tasksFor } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { addMember, newQueue } from '../src/lib/rankingQueues'
import { addAssociation, mergeFrames } from '../src/lib/rankingGraph'
import { visitAdmin, reloadAdmin, setViewerPassword, VIEW_PASSWORD } from './helpers'

const button = (p: Page | Locator, name: string) => p.getByRole('button', { name, exact: true })
const stored = (p: Page): Promise<AppData> => p.evaluate(k => JSON.parse(localStorage.getItem(k)!), STORAGE_KEY)
const metric = (p: Page, id: string) => p.locator(`[data-metric="${id}"]`)
const close = (el: Locator) => button(el, '关闭弹窗').click()
const detail = (p: Page) => p.locator('.overview-detail')
function base() { const d=extended(createInitialData()); d.programs=d.programs.slice(0,7); return d }
async function seed(page: Page, data: AppData) {
  const canonical = parseBackup(data)
  await page.addInitScript(({key, data}) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, {key:STORAGE_KEY, data:canonical})
  await visitAdmin(page); return canonical
}
function mixed() {
  const data=base(), [a,b,c,d,e,f,g]=data.programs
  for (const p of data.programs) { p.stages.ps.status='材料已备全'; p.stages.application.status='已递交'; p.stages.recommendation.status='全部提交' }
  b.stages.ps.status='材料欠缺'; b.stages.ps.missing=['CV']; c.stages.application.status='部分填表'; c.stages.application.date='2026-04-08'
  d.stages.recommendation.status='部分提交'; d.stages.recommendation.recommenders=[{name:'Reference A',pending:true,communicated:true,submitted:false}]
  a.stages.admission.status='Offer'; a.stages.admission.offerDate='2026-03-02'; b.stages.admission.status='Offer'; b.stages.admission.offerDate='2026-03-01'; b.stages.application.date='2026-02-01'; b.waiting={source:'application'}
  c.stages.admission.status='拒信'; e.stages.admission.status='WL'; e.stages.application.date='2026-02-15'; e.waiting={source:'application'}; f.stages.application.date='2026-02-10'; f.waiting={source:'application'}; g.stages.admission.status='Offer'
  return data
}

test('six overview entries show matching counts, remaining work, real outcomes and a functioning recommender board', {tag:'@release'}, async ({page}) => {
  const errors:string[]=[]; page.on('pageerror',e=>errors.push(e.message)); const archive=await seed(page,mixed()), [a,b,c,d,e,f,g]=archive.programs
  const tiles=page.locator('.overview-stats button'); await expect(tiles).toHaveCount(6)
  expect(await tiles.evaluateAll(els=>els.map(el=>el.querySelector('.stat-number')!.firstChild!.textContent))).toEqual(['6','6','6','3',String(tasksFor(archive.programs,archive.customization).length),'4'])
  expect(await tiles.evaluateAll(els=>{const r=els.map(el=>el.getBoundingClientRect());return r[0].top===r[2].top&&r[3].top===r[5].top&&r[3].top>r[0].top&&r[0].left===r[3].left&&r[2].left===r[5].left})).toBe(true)
  await page.locator('.overview-panel').screenshot({path:'test-results/271-overview.png',animations:'disabled'})
  const dlg=detail(page); await metric(page,'materials').click(); await expect(dlg.locator('li')).toHaveCount(1); await expect(dlg).toContainText(b.nameZh); await expect(dlg).toContainText('CV'); await close(dlg)
  await metric(page,'applications').press('Enter'); await expect(dlg.locator('li')).toHaveCount(1); await expect(dlg).toContainText(c.nameZh); await close(dlg)
  const order=()=>dlg.locator('.waiting-card').evaluateAll(els=>els.map(el=>el.getAttribute('data-waiting-id')))
  await metric(page,'offers').click(); expect(await order()).toEqual([b.id,a.id,g.id]); await expect(dlg.getByRole('button')).toHaveCount(1); await expect(dlg.locator('.waiting-card').nth(1)).toContainText('2026-03-02'); await expect(dlg.locator('.waiting-card').first()).toContainText('Offer 用时'); await close(dlg)
  await metric(page,'results').click(); expect(await order()).toEqual([f.id,e.id,d.id]); await expect(dlg.locator('.waiting-card').last()).toContainText('尚未设置等待起点。'); await expect(dlg.getByRole('button')).toHaveCount(1); await close(dlg)
  await metric(page,'tasks').click(); await expect(dlg.locator('.day-task')).toHaveCount(1); await expect(dlg).toContainText(c.nameZh); await expect(dlg).toContainText('2026-04-08'); await dlg.locator('.day-task').click(); const taskEditor=page.getByRole('dialog',{name:'事件 · 网申进度',exact:true}); await expect(taskEditor).toContainText(c.nameZh); await close(taskEditor)
  expect(await stored(page)).toEqual(archive)
  await metric(page,'recommendations').click(); await expect(dlg).toContainText('Reference A'); await expect(dlg).toContainText(d.nameZh); await button(dlg,'设置邮件日期').click(); const edit=page.getByRole('dialog',{name:'设置邮件日期',exact:true}); await edit.getByLabel('邮件日期',{exact:true}).fill('2026-03-10'); await button(edit,'保存').click(); await expect(edit).toHaveCount(0); await expect(dlg).toContainText('2026-03-10'); await close(dlg); await expect(page.locator('.recommendation-board')).toContainText('2026-03-10'); expect((await stored(page)).programs[3].stages.recommendation.recommenders?.[0].emailDate).toBe('2026-03-10'); expect(errors).toEqual([])
})

test('nonempty completion turns the moving bar green, celebrates and respects reduced motion; empty archives never claim completion', async ({page}) => {
  const data=base(); for (const p of data.programs) { p.stages.ps.status='材料已备全'; p.stages.application.status='已递交'; p.stages.recommendation.status='全部提交'; p.stages.admission.status='拒信' }
  const archive=await seed(page,data), progress=page.locator('.overview-progress'), bar=progress.locator('.track > span'); await expect(progress).toHaveClass(/is-complete/); await expect(bar).toHaveCSS('background-color','rgb(39, 149, 105)'); expect(await bar.evaluate(e=>getComputedStyle(e,'::after').animationName)).toBe('application-forward')
  await page.emulateMedia({reducedMotion:'reduce'}); expect(await bar.evaluate(e=>getComputedStyle(e,'::after').animationName)).toBe('none')
  for (const [id,text] of [['materials','材料已经全部备齐！'],['applications','你已递交全部申请，祝好运！'],['recommendations','你已经完成了所有推荐信的提交工作'],['offers','静待佳音......'],['tasks','当前暂无待办任务'],['results','申请季结束！祝贺你闯关成功！']]) { await metric(page,id).click(); await expect(detail(page)).toContainText(text); await close(detail(page)) }
  expect(await stored(page)).toEqual(archive); await page.evaluate(k=>{ const d=JSON.parse(localStorage.getItem(k)!); d.programs=[]; localStorage.setItem(k,JSON.stringify(d)) },STORAGE_KEY); await reloadAdmin(page); await expect(progress).not.toHaveClass(/is-complete/); await metric(page,'results').click(); await expect(detail(page)).toContainText('暂无申请项目。')
})

test('restricted read-only overview cannot reveal program identities, marks, missing material names or edit recommendations', async ({page}) => {
  const data=mixed(); data.finalDecision={order:[],abandoned:[],selectedId:data.programs[0].id}; const archive=await seed(page,data); await expect(page.locator('.final-overview .final-program-card')).toContainText(data.programs[0].nameZh); await setViewerPassword(page); await page.goto('/'); await page.getByRole('button',{name:/^详细模式/}).click(); await expect(page.getByRole('button',{name:'查看敏感信息',exact:true})).toBeVisible()
  for(const id of ['materials','applications','offers','results','tasks','recommendations']) { await metric(page,id).click(); const dlg=detail(page); if(id==='recommendations') await expect(dlg).toContainText('推荐人信息已隐藏'); await expect(dlg.locator('img')).toHaveCount(0); await expect(dlg).not.toContainText('Reference A'); await expect(dlg).not.toContainText('CV'); for(const p of archive.programs) { await expect(dlg).not.toContainText(p.school); await expect(dlg).not.toContainText(p.nameZh) }; await expect(button(dlg,'设置邮件日期')).toHaveCount(0); await close(dlg) }
  await button(page,'查看敏感信息').click(); const unlock=page.getByRole('dialog',{name:'查看敏感信息',exact:true}); await unlock.getByLabel('查看密码',{exact:true}).fill(VIEW_PASSWORD); await button(unlock,'登录').click(); await expect(unlock).toHaveCount(0); await metric(page,'recommendations').click(); await expect(detail(page)).toContainText('Reference A'); await expect(button(detail(page),'设置邮件日期')).toHaveCount(0); await close(detail(page))
  expect(await stored(page)).toEqual(archive)
})

function linked() { const data=base(); data.programs=data.programs.slice(0,3); const ids=data.programs.map(p=>p.id); const q=mergeFrames(addAssociation(ids.reduce(addMember,newQueue('rank','Choices')),ids[0],ids[1]),[ids[0],ids[2]]); q.view='map'; data.rankingQueues=[q]; return data }
async function library(p: Page) { if(await p.locator('.waiting-entry-button').count()) await p.locator('.waiting-entry-button').click(); await button(p,'模拟排序').click() }
/** Pick a visible, actionable point along the curve, not the center of a path bounding box. */
async function linePoint(hit: Locator, fractions=[.5,.35,.65,.2,.8,.1,.9]) {
  await hit.scrollIntoViewIfNeeded()
  return hit.evaluate((path,fs)=>{ const el=path as unknown as SVGPathElement, matrix=el.getScreenCTM()!; for (const f of fs) { const p=el.getPointAtLength(el.getTotalLength()*f).matrixTransform(matrix); if(document.elementFromPoint(p.x,p.y)===el)return {x:p.x,y:p.y} } throw Error('No exposed stroke on this link') }, fractions)
}
test('drag and recolor a link at non-default zoom, cancel or reset its route, and save private marks with a green confirmation', {tag:'@release'}, async ({page}) => {
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message)); const archive=await seed(page,linked()); await library(page); await button(page,'模拟排序说明').click(); const help=page.getByRole('dialog',{name:'模拟排序说明'}); await expect(help.locator('li')).toHaveCount(4); await close(help); await page.locator('.rank-open').click()
  const hit=page.locator('.rank-link-hit'), stroke=page.locator('.rank-link-stroke'), save=button(page,'保存队列'); await expect(stroke).toBeVisible(); await expect(hit).toHaveCount(0); await expect(save).toHaveCount(0); await expect(page.locator('.rank-composite')).not.toContainText('组合 ·')
  await button(page,'编辑模式').click(); await button(page,'收起专业抽屉').click(); await button(page,'放大排序区').click(); const auto=await stroke.getAttribute('d'), pt=await linePoint(hit); await page.mouse.click(pt.x,pt.y); const palette=page.getByRole('dialog',{name:'关联线颜色'}); await expect(palette.locator('.rank-link-palette button')).toHaveText(['红色','橙色','黄色','绿色','青色','蓝色','紫色']); await button(palette,'青色').click(); await expect(stroke).toHaveCSS('stroke','rgb(0, 133, 146)')
  async function dragLine(cancel: boolean, fractions?: number[]) { const before=await stroke.getAttribute('d'), p=await linePoint(hit,fractions); await page.mouse.move(p.x,p.y); await page.mouse.down(); await page.mouse.move(p.x+46,p.y+6,{steps:5}); await expect(stroke).not.toHaveAttribute('d',before!); await expect(stroke).toHaveAttribute('d',/ C/); if(cancel) await page.keyboard.press('Escape'); await page.mouse.up() }
  await dragLine(true); await expect(stroke).toHaveAttribute('d',auto!); await dragLine(false);
  const anchors = async () => (await stroke.getAttribute('d'))!.split(' C').slice(1,-1).map(c=>c.split(' ').at(-1))
  const originalAnchors = await anchors(); await dragLine(false,[.23,.74,.13]); const twice=await anchors(); expect(twice.length).toBeGreaterThan(originalAnchors.length); for(const point of originalAnchors) expect(twice).toContain(point);
  await expect(stroke).toHaveAttribute('d',/ C/); await expect(palette).toHaveCount(0); await button(page,'模拟排序说明').click(); await expect(help).toBeVisible(); await close(help); await expect(save).toBeEnabled()
  const cards=page.locator('[data-rank-card]'); for(const [index,mark] of ['notAttending','eliminated','rejected'].entries()){ await cards.nth(index).click(); await page.getByLabel('模拟标记',{exact:true}).selectOption(mark) }; await expect(cards.first()).toContainText('已拿不去'); await expect(cards.first()).toHaveCSS('filter','none'); await expect(cards.nth(1)).toHaveCSS('background-color','rgb(237, 237, 237)'); await expect(cards.nth(2)).toHaveCSS('background-color','rgb(66, 66, 66)'); expect(await stored(page)).toEqual(archive)
  await page.evaluate(key => { const original = Storage.prototype.setItem; Storage.prototype.setItem = function(k,v) { if (k===key) { Storage.prototype.setItem=original; throw new DOMException('Isolated quota test','QuotaExceededError') } return original.call(this,k,v) } },STORAGE_KEY)
  await save.click(); await expect(page.locator('.rank-editor .popup-error')).toBeVisible(); await expect(page.locator('.rank-saved-notice')).toHaveCount(0); await expect(save).toBeEnabled(); expect(await stored(page)).toEqual(archive)
  await save.click(); const notice=page.locator('.rank-saved-notice'); await expect(notice).toBeVisible(); await expect(notice).toContainText('队列已保存。'); await expect(notice).toHaveCSS('background-color','rgb(230, 247, 236)'); await expect(save).toHaveCount(0)
  const saved=await stored(page), style=saved.rankingQueues![0].links![0][2]!; expect(style.color).toBe('cyan'); expect(style.points).toHaveLength(twice.length); expect(style.points!.flat().every(v=>v>=0&&v<=1)).toBe(true); expect({...saved,rankingQueues:archive.rankingQueues}).toEqual(archive)
  await reloadAdmin(page); await library(page); await page.locator('.rank-open').click(); await expect(stroke).toHaveCSS('stroke','rgb(0, 133, 146)'); await expect(stroke).toHaveAttribute('d',/ C/); await expect(save).toHaveCount(0); await button(page,'编辑模式').click(); await hit.press('ArrowRight'); const adjusted=await stroke.getAttribute('d'); await hit.press('Enter'); await button(palette,'恢复自动走线').click(); await expect(stroke).not.toHaveAttribute('d',adjusted!); await expect(stroke).toHaveAttribute('d',/ C/); await save.click(); expect((await stored(page)).rankingQueues![0].links![0][2]).toEqual({color:'cyan'}); expect(errors).toEqual([])
})

test.describe('narrow touch and localization',()=>{
  test.use({viewport:{width:320,height:840},hasTouch:true,reducedMotion:'reduce'})
  test('three-column cards fit five languages; a real touch drag changes only the link draft', async({page})=>{
    const archive=await seed(page,linked()); for(const locale of ['zh-TW','en','ja','de','zh-CN']) { await page.evaluate(async locale=>{const path='/src/lib/i18n.tsx';await(await import(path)).setLocale(locale)},locale); const grid=page.locator('.overview-stats'); await expect(grid.locator('button')).toHaveCount(6); expect(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(3); expect(await grid.evaluate(el=>el.scrollWidth<=el.clientWidth&&Array.from(el.children).every(c=>c.scrollWidth<=c.clientWidth+1))).toBe(true); if(locale==='de'||locale==='en') expect(await grid.innerText()).not.toMatch(/[\u3400-\u9fff]/); if(locale==='de') await grid.screenshot({path:'test-results/271-overview-de-320.png'}) }
    await library(page); await page.locator('.rank-open').tap(); await button(page,'编辑模式').tap(); const hit=page.locator('.rank-link-hit'), pt=await linePoint(hit), session=await page.context().newCDPSession(page)
    try { await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]}); await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pt.x-20,y:pt.y+8}]}); await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}) } finally { await session.detach() }
    await expect(page.locator('.rank-link-stroke')).toHaveAttribute('d',/ C/); await expect(button(page,'保存队列')).toBeVisible(); const tap=await linePoint(hit); await page.touchscreen.tap(tap.x,tap.y); const palette=page.getByRole('dialog',{name:'关联线颜色'}); await button(palette,'橙色').tap(); await expect(page.locator('.rank-link-stroke')).toHaveCSS('stroke','rgb(193, 91, 18)'); expect(await stored(page)).toEqual(archive)
  })
})
