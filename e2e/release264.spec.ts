import { expect, test } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'
import { createInitialData, parseBackup, STORAGE_KEY } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { newQueue, addMember, placeBranch } from '../src/lib/rankingQueues'
import type { AppData } from '../src/types'
import { visitAdmin, reloadAdmin } from './helpers'

const base = () => { const data = extended(createInitialData()); data.programs = data.programs.slice(0, 7); return parseBackup(data) }
const stored = (page: Page): Promise<AppData> => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY)
const btn = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const source = (page: Page, id: string) => page.locator(`[data-rank-drawer] [data-rank-source="${id}"]`)
const card = (page: Page, id: string) => page.locator(`[data-rank-card="${id}"]`)
async function start(page: Page, data: AppData) {
  await page.addInitScript(({ key, data }) => { if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(data)) }, { key: STORAGE_KEY, data })
  await visitAdmin(page)
  if (await page.locator('.waiting-entry-button').count()) await page.locator('.waiting-entry-button').click()
  await btn(page, '模拟排序').click()
}
async function named(page: Page, name: string) { await btn(page, '新建排名队列').click(); await page.getByLabel('队列名称').fill(name); await btn(page, '保存名称').click(); await expect(page.locator('.rank-open').filter({ hasText: name })).toBeVisible() }
async function drag(page: Page, from: Locator, to: Locator, xRatio = .5, yRatio = .5) {
  await from.scrollIntoViewIfNeeded(); const a = (await from.boundingBox())!, b = (await to.boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(a.x + a.width / 2 + 5, a.y + a.height / 2); await expect(page.locator('.rank-ghost')).toBeVisible()
  await page.mouse.move(b.x + b.width * xRatio, b.y + b.height * yRatio, { steps: 8 }); await page.mouse.up(); await expect(page.locator('.rank-ghost')).toBeHidden()
}

test('ranking studio: direct edit-mode drag, shared pyramid ranks, nested and peer branches, marks, persistence and named queue deletion', { tag: '@release' }, async ({ page }) => {
  const data = base(), [a,b,c,d,e,f] = data.programs.map(p => p.id), errors: string[] = []; page.on('pageerror', e => errors.push(e.message))
  await start(page, data); await named(page, '兴趣'); await named(page, '预算'); await page.locator('.rank-open').filter({ hasText: '兴趣' }).click()
  await btn(page,'编辑模式').click()
  await expect(source(page, a).locator('img')).toBeVisible()
  await drag(page, source(page, a), page.locator('.rank-canvas')); await expect(card(page, a)).toBeVisible()
  for (const id of [b,c,d,e,f]) await source(page, id).click()
  await drag(page, card(page, b), card(page, a), .5, .2)
  await expect(page.locator('.rank-list > button').first()).toHaveAttribute('data-rank-card', b)
  await btn(page, '收起专业抽屉').click(); await expect(page.locator('.rank-drawer')).toHaveCount(0)
  await btn(page, '金字塔').click(); expect(await page.locator('.rank-tier').evaluateAll(rows => rows.map(r => [...r.children].map(el => el.getAttribute('data-rank-card'))))).toEqual([[b],[a,c],[d,e,f]])
  await card(page, c).press('ArrowLeft'); await btn(page, '列表').click(); expect(await page.locator('.rank-list > button').evaluateAll(nodes => nodes.map(el => el.getAttribute('data-rank-card')))).toEqual([b,c,a,d,e,f])
  await btn(page, '导图').click(); await drag(page, card(page, b), card(page, a), .4, .7)
  async function place(id: string, target: string, relation: string) { await card(page, id).click(); await page.getByLabel('参照专业', { exact: true }).selectOption(target); await btn(page, relation).click() }
  await place(c,b,'放在右侧并列'); await place(d,b,'作为下级分支'); await place(e,b,'放在右侧并列')
  const childrenOf = (id: string) => card(page, id).locator('..').locator(':scope > ul > li > button')
  expect(await childrenOf(a).evaluateAll(nodes => nodes.map(el => el.getAttribute('data-rank-card')))).toEqual([b,e,c]); await expect(childrenOf(b)).toHaveAttribute('data-rank-card',d)
  await card(page, a).click(); await expect(page.getByLabel('参照专业', { exact: true }).locator(`option[value="${d}"]`)).toHaveCount(0)
  for (const [id, mark, text] of [[b,'offer','Offer'],[c,'rejected','被拒'],[d,'eliminated','Offer淘汰']]) { await card(page,id).click(); await page.getByLabel('模拟标记').selectOption(mark); await expect(card(page,id)).toContainText(text); await expect(card(page,id).locator('img')).toBeVisible() }
  await expect(card(page,c)).toHaveCSS('filter','grayscale(1)'); await expect(card(page,d)).toHaveCSS('filter','grayscale(1)'); await expect(card(page,b)).not.toHaveCSS('background-image','none')
  await page.locator('.rank-modal').screenshot({ path:'test-results/264-desktop-map.png', animations:'disabled' })
  expect((await stored(page)).rankingQueues?.[0].order).toEqual([])
  await btn(page,'保存队列').click(); const saved = await stored(page); expect(saved.rankingQueues?.[0].order).toEqual([b,c,a,d,e,f]); expect(saved.rankingQueues?.[1].order).toEqual([]); expect({ ...saved, rankingQueues: undefined }).toEqual({ ...data, rankingQueues: undefined })
  await reloadAdmin(page); await btn(page,'模拟排序').click(); await btn(page,'重命名队列：兴趣').click(); await page.getByLabel('队列名称').fill('首选'); await btn(page,'保存名称').click()
  await page.locator('.rank-open').filter({ hasText:'首选' }).click(); await expect(childrenOf(b)).toHaveAttribute('data-rank-card',d); await expect(card(page,c)).toHaveAttribute('data-mark','rejected')
  await btn(page,'编辑模式').click(); await card(page,b).click(); await btn(page,'放回抽屉').click(); await expect(childrenOf(a)).toHaveCount(3); await btn(page,'队列列表').click(); await btn(page,'继续编辑').click(); await btn(page,'队列列表').click(); await btn(page,'放弃更改').click()
  await btn(page,'删除队列：预算').click(); await expect(page.getByRole('dialog',{name:'删除队列',exact:true})).toContainText('预算'); await btn(page,'取消').click(); await expect(page.locator('.rank-open')).toHaveCount(2)
  await btn(page,'删除队列：预算').click(); await btn(page,'确认删除队列').click(); await expect(page.locator('.rank-open')).toHaveCount(1)
  expect((await stored(page)).rankingQueues).toEqual([{...saved.rankingQueues![0],name:'首选'}]); expect(errors).toEqual([])
})

test.describe('narrow ranking workspace', () => {
  test.use({ hasTouch:true, viewport:{ width:320,height:860 } })
  test('320px touch grip drags from drawer; tap alternatives place a peer or child, with scrolling confined to the diagram', async ({ page }) => {
    const data=base(), [a,b,c,d,e,f,g]=data.programs.map(p=>p.id); data.rankingQueues=[newQueue('mobile','手机方案')]
    await start(page,data); await page.locator('.rank-open').tap(); await expect(page.locator('.rank-drawer')).toHaveCount(0)
    await btn(page,'编辑模式').tap(); await page.locator('.rank-tools').getByRole('button',{name:'展开专业抽屉'}).tap(); await expect(page.locator('.rank-drawer')).toBeVisible()
    const grip=source(page,a).locator('.rank-grip'); await grip.scrollIntoViewIfNeeded(); const first=(await grip.boundingBox())!, board=(await page.locator('.rank-canvas').boundingBox())!
    const session=await page.context().newCDPSession(page)
    try { await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:first.x+first.width/2,y:first.y+first.height/2}]}); await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:first.x+first.width/2+7,y:first.y+first.height/2}]}); await expect(page.locator('.rank-ghost')).toBeVisible(); await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:board.x+board.width/2,y:board.y+board.height/2}]}); await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}) } finally { await session.detach() }
    await expect(card(page,a)).toBeVisible(); for(const id of [b,c,d,e,f,g]) await source(page,id).tap()
    await btn(page,'收起专业抽屉').tap(); await btn(page,'金字塔').tap(); await expect(page.locator('.rank-tier')).toHaveCount(4)
    await btn(page,'导图').tap(); await card(page,b).tap(); await page.getByLabel('参照专业',{exact:true}).selectOption(a); await btn(page,'作为下级分支').tap()
    await card(page,c).tap(); await page.getByLabel('参照专业',{exact:true}).selectOption(b); await btn(page,'放在右侧并列').tap(); await btn(page,'向左移').tap(); await page.getByLabel('模拟标记').selectOption('rejected')
    const canvas=page.locator('.rank-canvas'); await canvas.evaluate(el=>{el.scrollLeft=el.scrollWidth}); expect(await canvas.evaluate(el=>el.scrollLeft)).toBeGreaterThan(0); await canvas.evaluate(el=>{el.scrollLeft=0})
    expect(await page.locator('.rank-modal').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true); expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
    await page.locator('.rank-modal').screenshot({path:'test-results/264-mobile-map.png',animations:'disabled'}); await btn(page,'保存队列').tap(); const q=(await stored(page)).rankingQueues![0]; expect(q.nodes.filter(n=>n.parent===a).map(n=>n.id)).toEqual([c,b]); expect(q.order).toEqual([a,b,c,d,e,f,g])
  })
  test('localized editor remains usable at 320px in all five languages and leaves user names verbatim', async ({page}) => {
    const data=base(), [a,b]=data.programs.map(p=>p.id); data.rankingQueues=[placeBranch(addMember(newQueue('q','My picks'),a),b,a,'child')]; data.rankingQueues[0].view='map'
    await start(page,data); await page.locator('.rank-open').click(); await btn(page,'编辑模式').click(); await card(page,b).click()
    for (const [locale,title] of [['zh-CN','模拟排序'],['zh-TW','模擬排序'],['en','Ranking studio'],['ja','模擬ランキング'],['de','Proberanglisten']]) {
      // Use the same locale setter as the selector while the modal has focus.
      await page.evaluate(async locale=>{ const path='/src/lib/i18n.tsx'; await (await import(path)).setLocale(locale) },locale)
      await expect(page.getByRole('dialog',{name:title,exact:true})).toBeVisible(); await expect(page.locator('.rank-heading h3')).toHaveText('My picks')
      if(locale==='de'||locale==='en') { const texts=await page.locator('.rank-tools, .rank-inspector label, .rank-board-title').evaluateAll(els=>els.map(el=>{const clone=el.cloneNode(true) as Element; clone.querySelectorAll('[data-verbatim]').forEach(n=>n.remove()); return clone.textContent})); expect(texts.join('')).not.toMatch(/[\u3400-\u9fff]/) }
      expect(await page.locator('.rank-modal').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
    }
    expect(await stored(page)).toEqual(data)
  })
})
