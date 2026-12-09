import { expect, test } from '@playwright/test'
import { fillAnswers } from './recovery-helpers'

const origin='http://127.0.0.1:5176', password='isolated-browser-account-280', oldMode='isolated-browser-legacy-280', next='isolated-browser-new-280'
test.beforeEach(async ({page,context},info) => {
  await context.setExtraHTTPHeaders({'x-flamescion-test-id':info.testId})
  const setup=await page.request.post('/api/cloud?action=account-setup',{headers:{origin},data:{setupToken:'isolated-account-owner-token-not-production-0001',sourceAdminPassword:oldMode,kianaPassword:password,testPassword:password,operatorPassword:password,copyConfirmed:true}})
  expect(setup.status()).toBe(201); await context.addInitScript(()=>localStorage.setItem('flamescion.storage-channel.v1','cloud')); await page.goto('/')
})
test('legacy owner enrolls with a custom prompt, recovers via that prompt and signs into both roles with the new password', {tag:'@release'}, async ({page}) => {
  const button=(name:string)=>page.getByRole('button',{name,exact:true}), label=(name:string)=>page.getByLabel(name,{exact:true})
  await label('用户名').fill('Kiana'); await label('登录密码').fill(password); await button('登录账号').click()
  const gate=page.getByRole('heading',{name:'设置安保问题'}); await expect(gate).toBeVisible(); await expect(page.locator('.mode-card')).toHaveCount(0)
  await page.reload(); await expect(gate).toBeVisible(); await label('当前登录密码').fill(password); await label('问题 2').selectOption('custom'); await label('自定义问题 2').fill('My private notebook nickname?'); await fillAnswers(page); await button('保存安保问题').click()
  await expect(page.locator('.mode-card')).toHaveCount(3); await button('退出账号').click(); await button('找回密码').click()
  const dialog=page.getByRole('dialog',{name:'找回密码'}); await dialog.getByLabel('用户名',{exact:true}).fill('kiana'); await button('获取安保问题').click()
  await label('选择安保问题').selectOption({label:'My private notebook nickname?'}); await label('安保答案').fill('wrong'); await label('新登录密码').fill(next); await label('确认新密码').fill(next); await button('重设登录密码').click(); await expect(dialog.getByRole('alert')).toContainText('无法验证')
  await label('安保答案').fill('Isolated private answer 2'); await button('重设登录密码').click(); await expect(dialog).toHaveCount(0); await expect(page.locator('.mode-card')).toHaveCount(0)
  await label('登录密码').fill(next); await button('登录账号').click(); await expect(gate).toHaveCount(0); await page.getByRole('button',{name:/^管理员模式/}).click(); await label('管理员密码').fill(next); await button('登录').click(); await expect(page.locator('tbody tr')).toHaveCount(22)
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain('Isolated private answer')
})
test('direct registration allows all three questions to be custom and a demo visitor never sees enrollment', async ({page}) => {
  await page.setViewportSize({width:320,height:850}); await page.getByRole('button',{name:'体验',exact:true}).click(); await expect(page.locator('.mode-card')).toHaveCount(3); await expect(page.getByRole('heading',{name:'设置安保问题'})).toHaveCount(0)
  await page.getByRole('button',{name:'退出账号',exact:true}).click(); await page.getByRole('button',{name:'直接注册',exact:true}).click(); await page.getByLabel('用户名',{exact:true}).fill('AllCustom'); await page.getByLabel('登录密码',{exact:true}).fill(password)
  for(let i=1;i<=3;i++) { await page.getByLabel(`问题 ${i}`,{exact:true}).selectOption('custom'); await page.getByLabel(`自定义问题 ${i}`,{exact:true}).fill('Personal question '+i) }; await fillAnswers(page)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  await page.getByRole('button',{name:'注册并登录',exact:true}).click(); await expect(page.getByRole('dialog',{name:'你就是自己档案的管理员'})).toBeVisible()
  expect((await (await page.request.get('/api/cloud?action=account-status')).json()).account).toMatchObject({username:'AllCustom',needsRecovery:false,plan:'limited'})
})
