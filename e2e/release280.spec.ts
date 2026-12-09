import { expect, test } from '@playwright/test'
import { createInitialData, STORAGE_KEY } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import { reloadAdmin, visitAdmin } from './helpers'

test('new timers default to fee without changing existing timers; completed follow-ups leave tasks and can return', async ({page})=>{
  const data=extended(createInitialData()); data.programs=data.programs.slice(0,2)
  const [p,q]=data.programs; q.waiting={source:'recommendation'}
  p.stages.admission={...p.stages.admission,status:null,date:'2026-12-09',admissionEvents:[{id:'first',kind:'面试',date:'2026-12-09',time:'10:25'},{id:'second',kind:'笔试',date:'2026-12-10'}]}
  await page.addInitScript(({key,data})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data))},{key:STORAGE_KEY,data}); await visitAdmin(page)
  const button=(name:string)=>page.getByRole('button',{name,exact:true}), dialog=page.getByRole('dialog'), source=page.getByLabel('计时起点',{exact:true}); await button('新建等待记录表').click(); await expect(source).toHaveValue('fee'); await button('取消').click(); await expect(page.getByTestId('waiting-'+p.id)).toHaveCount(0)
  await button('新建等待记录表').click(); await button('保存等待设置').click(); await expect(dialog).toHaveCount(0); await button('调整等待起点 2').click(); await expect(source).toHaveValue('recommendation'); await button('取消').click()
  const metric=page.locator('[data-metric="tasks"]'), stage=page.getByTestId('row-'+p.id).getByRole('button',{name:/^录取状态/}); await metric.click(); await expect(dialog.locator('.day-task')).toHaveCount(2); await expect(dialog).toContainText('笔试'); await button('关闭弹窗').click()
  const raw=()=>page.evaluate(key=>localStorage.getItem(key)!,STORAGE_KEY), before=await raw()
  const first=page.getByRole('checkbox',{name:'跟进事项 1 已完成',exact:true})
  await stage.click(); await first.check(); await first.uncheck(); await button('保存').click(); await expect(dialog).toHaveCount(0); expect(await raw()).toBe(before)
  await stage.click(); await first.check(); await button('保存').click(); await expect(dialog).toHaveCount(0); expect(JSON.parse(await raw()).programs[0].stages.admission.status).toBeNull(); await reloadAdmin(page)
  await metric.click(); await expect(dialog.locator('.day-task')).toHaveCount(1); await expect(dialog).not.toContainText('面试提醒'); await expect(dialog).toContainText('笔试'); await button('关闭弹窗').click(); await stage.click()
  const done=page.getByRole('checkbox',{name:'跟进事项 1 已完成',exact:true}); await expect(done).toBeChecked(); await expect(page.getByLabel('面试时间 1',{exact:true})).toHaveValue('10:25'); await done.uncheck(); await button('保存').click(); await expect(dialog).toHaveCount(0)
  await metric.click(); await expect(dialog.locator('.day-task')).toHaveCount(2); await expect(dialog).toContainText('面试提醒')
})
