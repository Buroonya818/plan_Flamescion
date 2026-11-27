import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { createInitialData, parseBackup, STORAGE_KEY } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { addMember, newQueue, placeBranch } from '../src/lib/rankingQueues'
import type { AppData } from '../src/types'
import { visitAdmin, reloadAdmin } from './helpers'

const btn = (p: Page, name: string) => p.getByRole('button',{name,exact:true})
const card = (p: Page, id: string) => p.locator(`[data-rank-card="${id}"]`)
const item = (p: Page, name: string) => p.getByRole('menuitem',{name,exact:true})
const stored = (p: Page): Promise<AppData> => p.evaluate(key=>JSON.parse(localStorage.getItem(key)!),STORAGE_KEY)
async function open(p: Page) { if(await p.locator('.waiting-entry-button').count()) await p.locator('.waiting-entry-button').click(); await btn(p,'模拟排序').click(); await p.locator('.rank-open').click() }
async function seed(p: Page, map=false) {
  const data=extended(createInitialData()); if(map)data.programs=data.programs.slice(0,7)
  const ids=data.programs.map(v=>v.id); let q=ids.reduce(addMember,newQueue('fixture','我的排序'))
  if(map) { for(const [a,b] of [[3,0],[4,1],[5,4],[6,2]]) q=placeBranch(q,ids[a],ids[b],'child'); q.view='map' }
  data.rankingQueues=[q]; const initial=parseBackup(data)
  await p.addInitScript(({key,data})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data))},{key:STORAGE_KEY,data:initial}); await visitAdmin(p); await open(p)
  return { initial, ids }
}

test('board fullscreen, pointer-centred wheel zoom and reversible live insertion at non-default scale', async ({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message)); const {initial,ids}=await seed(page), [a,b,c]=ids
  const board=page.locator('.rank-canvas'), stage=page.locator('.rank-stage'), zoom=btn(page,'恢复 100%'), ghost=page.locator('.rank-ghost')
  await expect(btn(page,'编辑模式')).toHaveAttribute('aria-pressed','false'); await expect(page.locator('[data-rank-source]')).toHaveCount(0)
  await card(page,b).press('ArrowUp'); await btn(page,'金字塔').click(); await btn(page,'列表').click(); await expect(btn(page,'保存队列')).toHaveCount(0)
  await btn(page,'全屏排序区').click(); await expect(btn(page,'退出全屏')).toBeVisible(); await expect.poll(()=>board.evaluate(el=>el.clientHeight/innerHeight)).toBeGreaterThan(.65)
  expect(await page.evaluate(()=>!document.fullscreenEnabled || document.fullscreenElement?.classList.contains('rank-editor'))).toBe(true)
  const oldWidth=(await card(page,a).boundingBox())!.width; await btn(page,'放大排序区').click(); await expect(zoom).toHaveText('110%'); expect((await card(page,a).boundingBox())!.width/oldWidth).toBeCloseTo(1.1,1)
  const r=(await board.boundingBox())!, point={x:r.x+r.width*.45,y:r.y+r.height*.4}
  const anchor=()=>stage.evaluate((el,pt)=>{const b=el.getBoundingClientRect(),scale=Number((el as HTMLElement).style.zoom)||1;return [(pt.x-b.left)/scale,(pt.y-b.top)/scale]},point)
  await page.mouse.move(point.x,point.y); const top=await board.evaluate(el=>el.scrollTop); await page.mouse.wheel(0,160); await expect.poll(()=>board.evaluate(el=>el.scrollTop)).toBeGreaterThan(top); await expect(zoom).toHaveText('110%')
  const before=await anchor(); await page.keyboard.down('Control'); await page.mouse.wheel(0,-120); await page.keyboard.up('Control'); await expect.poll(()=>zoom.innerText()).not.toBe('110%'); const after=await anchor(); expect(Math.abs(after[0]-before[0])).toBeLessThan(3); expect(Math.abs(after[1]-before[1])).toBeLessThan(3)
  expect(await board.evaluate(el=>el.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:-100})))).toBe(true)
  await zoom.click(); await expect(zoom).toHaveText('100%'); await btn(page,'放大排序区').click(); await btn(page,'编辑模式').click()
  async function preview() { await board.evaluate(async el=>{ await Promise.allSettled(el.getAnimations({subtree:true}).map(a=>a.finished)); el.scrollTo({left:0,top:0,behavior:'instant'}) }); const from=(await card(page,a).boundingBox())!, to=(await card(page,c).boundingBox())!; await page.mouse.move(from.x+55,from.y+15); await page.mouse.down(); await page.mouse.move(from.x+62,from.y+16); await expect(ghost).toBeVisible(); await expect(ghost.locator('img')).toBeVisible(); await page.mouse.move(to.x+80,to.y+to.height*.85,{steps:4}); await expect(page.locator('.rank-list > button').nth(2)).toHaveAttribute('data-rank-card',a); await expect(card(page,a)).toHaveAttribute('data-placeholder','true') }
  await preview(); expect(await stored(page)).toEqual(initial); await page.keyboard.press('Escape'); await page.mouse.up(); await expect(ghost).toBeHidden(); await expect(page.locator('.rank-list > button').first()).toHaveAttribute('data-rank-card',a); await expect(btn(page,'退出全屏')).toBeVisible()
  await preview(); await page.mouse.up(); await expect(card(page,a)).not.toHaveAttribute('data-placeholder','true'); await page.keyboard.press('Escape'); await expect(btn(page,'全屏排序区')).toBeVisible(); await expect(zoom).toHaveText('110%'); await expect(btn(page,'编辑模式')).toHaveAttribute('aria-pressed','true'); expect(await stored(page)).toEqual(initial)
  await btn(page,'保存队列').click(); const saved=await stored(page); expect(saved.rankingQueues![0].order.slice(0,3)).toEqual([b,c,a]); expect({...saved,rankingQueues:initial.rankingQueues}).toEqual(initial); expect(errors).toEqual([])
})

test('right-click associations, multi-frame Shift merge, split, leftmost branches, delete confirmation and saved reload', async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message)); const {initial,ids:[a,b,c,d,e,f,g]}=await seed(page,true)
  await btn(page,'编辑模式').click(); await btn(page,'收起专业抽屉').click()
  await card(page,d).click({button:'right'}); await item(page,'关联').click(); await card(page,c).click()
  const line=page.locator(`g[data-link-from="${d}"][data-link-to="${c}"] .rank-link-stroke`); await expect(line).toHaveAttribute('d',/^M.+(?:C|V).+/); await expect(line).toHaveCSS('stroke-dasharray','5px, 3px')
  await card(page,c).click(); await card(page,a).click({modifiers:['Shift']}); await card(page,b).click({modifiers:['Shift']}); await expect(page.locator('[data-marked]')).toHaveCount(3)
  await card(page,a).click({button:'right'}); await item(page,'合并').click(); const group=page.locator('.rank-composite'); await expect(group.locator('button')).toHaveCount(3); expect(await group.locator('button').evaluateAll(els=>els.map(el=>el.getAttribute('data-rank-card')))).toEqual([a,b,c]); for(const id of [d,e,g])await expect(card(page,id).locator('..')).toHaveAttribute('data-branch-parent',a);await expect(card(page,f).locator('..')).toHaveAttribute('data-branch-parent',e)
  const rects=await group.locator('button').evaluateAll(els=>els.map(el=>({left:el.getBoundingClientRect().left,top:el.getBoundingClientRect().top}))); expect(rects[0].left).toBeLessThan(rects[1].left);expect(rects[2].top).toBe(rects[0].top);await expect(line).toBeVisible(); expect(await stored(page)).toEqual(initial)
  await btn(page,'保存队列').click();expect((await stored(page)).rankingQueues![0].groups).toEqual([[a,b,c]]);await reloadAdmin(page);await open(page);await expect(group).toBeVisible();await expect(line).toBeVisible();await btn(page,'编辑模式').click();await btn(page,'全屏排序区').click();await group.scrollIntoViewIfNeeded(); await btn(page,'放大排序区').click()
  await expect.poll(async()=>{ const end=(await line.locator('..').locator('circle').last().boundingBox())!, target=(await card(page,c).boundingBox())!; return Math.abs(end.x+end.width/2-target.x-target.width/2) }).toBeLessThan(2)
  const grip=(await card(page,b).boundingBox())!; await page.mouse.move(grip.x+25,grip.y+22); await page.mouse.down(); await page.mouse.move(grip.x+34,grip.y+23); await expect(page.locator('.rank-ghost .rank-composite .rank-card')).toHaveCount(3); await page.keyboard.press('Escape'); await page.mouse.up(); await expect(page.locator('.rank-ghost')).toBeHidden(); await btn(page,'恢复 100%').click(); await page.locator('.rank-editor').screenshot({path:'test-results/265-fullscreen-group.png',animations:'disabled'})
  await btn(page,'展开专业抽屉').click(); const from=(await card(page,b).boundingBox())!, drawer=(await page.locator('.rank-drawer').boundingBox())!; await page.mouse.move(from.x+25,from.y+18); await page.mouse.down(); await page.mouse.move(from.x+31,from.y+19); await expect(page.locator('.rank-ghost .rank-card')).toHaveCount(3); await page.mouse.move(drawer.x+15,drawer.y+65,{steps:4}); await page.mouse.up(); const removeGroup=page.getByRole('dialog',{name:'从队列删除'}); await expect(removeGroup.locator('li')).toHaveCount(3); await removeGroup.getByRole('button',{name:'取消',exact:true}).click(); await btn(page,'收起专业抽屉').click(); await expect(group).toBeVisible()
  await card(page,b).focus();await card(page,b).press('Shift+F10');await item(page,'分裂').click();await expect(group).toHaveCount(0);await expect(card(page,e).locator('..')).toHaveAttribute('data-branch-parent',a)
  await card(page,c).click({button:'right'});await item(page,'删除').click();const confirm=page.getByRole('dialog',{name:'从队列删除'});await confirm.getByRole('button',{name:'取消',exact:true}).click();await expect(card(page,c)).toBeVisible()
  await card(page,c).click({button:'right'});await item(page,'删除').click();await btn(page,'确认从队列删除').click();await expect(card(page,c)).toHaveCount(0);await expect(line).toHaveCount(0);await expect(card(page,g)).toBeVisible();await btn(page,'保存队列').click(); const saved=await stored(page); expect(saved.rankingQueues![0].groups).toBeUndefined();expect(saved.rankingQueues![0].links).toBeUndefined();expect(saved.programs).toEqual(initial.programs);expect(saved.updatedAt).toEqual(initial.updatedAt);expect(errors).toEqual([])
})

test.describe('narrow fallback and reduced motion',()=>{
  test.use({hasTouch:true,viewport:{width:320,height:820},reducedMotion:'reduce'})
  test('touch-only multi-select, frame actions, zoom limits and in-page full screen keep the board local',async({page})=>{
    await page.addInitScript(()=>Object.defineProperty(document,'fullscreenEnabled',{get:()=>false}));const {initial,ids:[a,b]}=await seed(page,true)
    await btn(page,'全屏排序区').tap();await expect.poll(()=>page.locator('.rank-canvas').evaluate(el=>el.clientHeight/innerHeight)).toBeGreaterThan(.55);await btn(page,'编辑模式').tap();await btn(page,'多选同级框').tap();await card(page,a).tap();await card(page,b).tap();await btn(page,'框操作').tap();await item(page,'合并').tap();await expect(page.locator('.rank-composite')).toBeVisible()
    for(let i=0;i<5;i++)await btn(page,'缩小排序区').tap();await expect(btn(page,'恢复 100%')).toHaveText('50%');await expect(btn(page,'缩小排序区')).toBeDisabled(); await btn(page,'恢复 100%').tap();for(let i=0;i<10;i++)await btn(page,'放大排序区').tap();await expect(btn(page,'放大排序区')).toBeDisabled();await expect(btn(page,'恢复 100%')).toHaveText('200%');await btn(page,'恢复 100%').tap()
    await card(page,b).tap();await btn(page,'框操作').tap();await item(page,'分裂').tap();await expect(page.locator('.rank-composite')).toHaveCount(0);expect(await page.locator('.rank-map').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
    expect(await page.locator('.rank-editor').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);await btn(page,'退出全屏').tap();await expect(page.locator('.rank-editor')).not.toHaveClass(/is-fullscreen/);expect(await stored(page)).toEqual(initial)
  })
})
