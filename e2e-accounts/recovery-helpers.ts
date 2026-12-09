import { expect, type Page } from '@playwright/test'

/** All inputs belong to the isolated Playwright store. */
export async function fillAnswers(page: Page) {
  for (let i=1;i<=3;i++) await page.getByLabel(`答案 ${i}`,{exact:true}).fill(`Isolated private answer ${i}`)
}
export async function finishEnrollment(page: Page, password: string) {
  const gate = page.getByRole('heading',{name:'设置安保问题',exact:true})
  await expect(gate.or(page.locator('.account-toolbar'))).toBeVisible()
  if (await gate.isVisible()) {
    await page.getByLabel('当前登录密码',{exact:true}).fill(password)
    await fillAnswers(page); await page.getByRole('button',{name:'保存安保问题',exact:true}).click(); await expect(gate).toHaveCount(0)
  }
}
