import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

// Deliberately read-only: no real account, cookies, credentials or business record is used.
const origin = 'https://kiana-planflamescion-applymaster.netlify.app'
const matchDist = process.argv.includes('--match-dist')
const sha = value => createHash('sha256').update(value).digest('hex')
async function get(path) { return fetch(`${origin}${path}`, { signal: AbortSignal.timeout(30000), cache: 'no-store' }) }
const home = await get('/'); assert.equal(home.status, 200)
const html = await home.text()
const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"\s]+\.(?:js|css))"/g)].map(m => m[1])
assert(assets.some(a => a.endsWith('.js')) && assets.some(a => a.endsWith('.css')))
for (const path of assets) {
  const response = await get(path); assert.equal(response.status, 200)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (matchDist) assert.equal(sha(bytes), sha(await readFile(`dist${path}`)))
  console.log(`${path} SHA256 ${sha(bytes)}${matchDist ? ' MATCHES DIST' : ''}`)
}
const statusResponse = await get('/api/cloud?action=account-status')
assert.equal(statusResponse.status, 200)
const status = await statusResponse.json()
assert.equal(status.enabled, true); assert.equal(status.initialized, true); assert.equal(status.account, null)
assert.equal((await get('/api/cloud?action=data')).status, 401)
assert.equal((await get('/api/cloud?action=operator-feedback')).status, 401)
console.log('Account enabled/initialized true; anonymous data and feedback 401.')
if (matchDist) {
  assert.equal((await get('/api/cloud?action=operator-announcements')).status, 401)
  const publicResponse = await get('/api/cloud?action=announcements'); assert.equal(publicResponse.status, 200)
  const feed = await publicResponse.json(); assert(Array.isArray(feed.messages)); assert(feed.messages.length <= 50)
  for (const message of feed.messages) {
    assert.deepEqual(Object.keys(message).sort(), ['content', 'createdAt', 'id', 'remindedAt', 'reminder'])
    assert.equal(typeof message.content, 'string'); assert(message.content.length <= 4000)
    assert(Number.isSafeInteger(message.reminder) && message.reminder >= 1)
  }
  console.log('Announcement public-field whitelist valid; anonymous management 401. GET-only, no test announcement sent.')
}

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 900 } })
  const errors = [], writes = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    if (!['GET', 'HEAD'].includes(route.request().method())) { writes.push(route.request().method()); return route.abort() }
    return route.continue()
  })
  await page.goto(origin)
  await page.getByRole('heading', { name: '账号登录', exact: true }).waitFor()
  // Reading a real public notice is allowed; only acknowledge locally, never through a write API.
  const announcement = page.getByRole('dialog', { name: '网站公告', exact: true })
  if (await announcement.count()) await announcement.getByRole('button', { name: '我知道了', exact: true }).click()
  const { version } = JSON.parse(await readFile('package.json', 'utf8'))
  if (matchDist) await page.getByRole('button', { name: '版本更新说明', exact: true }).filter({ hasText: `v${version}` }).waitFor()
  if (matchDist && version === '1.9.0') assert.equal(await page.locator('.author-footer').textContent(), '作者：CarlosJoe')
  for (const [locale, notes] of [['zh-CN', '版本更新说明'], ['de', 'Versionshinweise']]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.getByRole('button', { name: notes, exact: true }).click()
    if (matchDist) await page.getByRole('dialog').getByRole('heading', { name: `v${version}`, exact: true }).waitFor()
    if (matchDist && version === '1.4.1' && locale === 'zh-CN') {
      const release = page.getByRole('dialog').locator('.release-note').filter({ has: page.getByRole('heading', { name: 'v1.4.1', exact: true }) })
      assert((await release.innerText()).includes('材料未准备、材料欠缺、材料已备全'))
      assert((await release.innerText()).includes('高级管理员可增删改材料选项'))
    }
    if (matchDist && version === '1.6.0' && locale === 'zh-CN') {
      const release = page.getByRole('dialog').locator('.release-note').filter({ has: page.getByRole('heading', { name: 'v1.6.0', exact: true }) })
      const text = await release.innerText()
      for (const content of ['院校、专业、难度、优先度', '浮动弹窗', '新建等待记录表']) assert(text.includes(content))
    }
    if (matchDist && version === '1.7.0' && locale === 'zh-CN') {
      const release = page.getByRole('dialog').locator('.release-note').filter({ has: page.getByRole('heading', { name: 'v1.7.0', exact: true }) })
      const text = await release.innerText()
      for (const content of ['院校与专业分开编辑', '编号升序', '关闭敏感信息', '排序', '删除计时', '最终确认']) assert(text.includes(content))
    }
    if (matchDist && version === '1.8.0' && locale === 'zh-CN') {
      const release = page.getByRole('dialog').locator('.release-note').filter({ has: page.getByRole('heading', { name: 'v1.8.0', exact: true }) })
      const text = await release.innerText()
      for (const content of ['摇摆', '减少动态', '红色', '公告', '再次提醒', '说明书']) assert(text.includes(content))
    }
    if (matchDist && version === '1.9.0' && locale === 'zh-CN') {
      const release = page.getByRole('dialog').locator('.release-note').filter({ has: page.getByRole('heading', { name: 'v1.9.0', exact: true }) })
      const text = await release.innerText()
      for (const content of ['实际人民币', '费用金额', '填表完成', '跟随指针', '手机', '筛选', '作者署名']) assert(text.includes(content))
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth))
    if (locale === 'de') {
      await mkdir('test-results', { recursive: true })
      await page.screenshot({ path: `test-results/live-${matchDist ? version : 'baseline'}.png` })
    }
    await page.keyboard.press('Escape')
    if (matchDist && ['1.5.0', '1.6.0', '1.7.0', '1.8.0', '1.9.0'].includes(version)) {
      await page.getByRole('button', { name: locale === 'de' ? 'Handbuch' : '说明书', exact: true }).click()
      const manual = page.getByRole('dialog')
      assert.equal(await manual.locator('.guide-section').count(), 10)
      assert((await manual.innerText()).includes('OpenAI'))
      assert((await manual.innerText()).includes('DeepSeek'))
      if (locale === 'zh-CN') assert((await manual.locator('.guide-section').last().innerText()).includes('版权'))
      if (version === '1.6.0' && locale === 'zh-CN') {
        const text = await manual.innerText()
        for (const content of ['任何人都可进入只读详细模式', '院校、专业、难度、优先度', '查看敏感信息', '受限详细模式不提供完整备份', '自由文本不会自动去除敏感内容']) assert(text.includes(content))
      }
      if (version === '1.7.0' && locale === 'zh-CN') {
        const text = await manual.innerText()
        for (const content of ['关闭敏感信息', '当前标签页', '项目顺序', '无需重复输入用户名或勾选', '受限详细模式不提供完整备份']) assert(text.includes(content))
      }
      if (version === '1.8.0' && locale === 'zh-CN') {
        const text = await manual.innerText()
        for (const content of ['网站公告', '每30秒', '公共访问身份', '纯离线副本', '减少动态', '红色']) assert(text.includes(content))
      }
      if (version === '1.9.0' && locale === 'zh-CN') {
        const text = await manual.innerText()
        for (const content of ['费用金额', '不是实际付款日期', '手动汇率', '手机端', '筛选单一大学', 'CarlosJoe']) assert(text.includes(content))
      }
      assert(await manual.evaluate(el => el.scrollWidth <= el.clientWidth))
      await page.keyboard.press('Escape')
    }
  }
  if (process.argv.includes('--pets')) {
    await page.getByLabel('Language / 语言').selectOption('zh-CN')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const opener = page.getByRole('button', { name: /^(打开宠物|打开小小舞台)$/, exact: true })
    if (matchDist && ['1.5.0', '1.6.0', '1.7.0', '1.8.0', '1.9.0'].includes(version)) {
      assert((await opener.innerText()).includes('小小舞台'))
      await opener.focus(); await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown')
      assert.equal(Math.round((await opener.boundingBox()).y), 28)
    }
    await opener.click()
    await page.locator('.pet-canvas[data-pet="focalors"]').waitFor({ timeout: 20000 })
    assert((await page.locator('.pet-grip').innerText()).includes('测试功能'))
    assert.equal(await page.locator('.pet-credits p').count(), 1)
    assert((await page.locator('.pet-credits').textContent()).includes('HoYoverse'))
    await page.getByLabel('选择宠物', { exact: true }).selectOption('qkiana')
    await page.locator('.pet-canvas[data-pet="qkiana"]').waitFor({ timeout: 30000 })
    assert.equal(await page.locator('.pet-error').count(), 0)
    assert.equal(await page.getByRole('button', { name: 'HI', exact: true }).isEnabled(), true)
    assert(!(await page.locator('.pet-companion').innerText()).includes('5张贴图'))
    assert.equal(await page.locator('.pet-credits p').count(), 1)
    assert((await page.locator('.pet-credits').textContent()).includes('神帝宇'))
    await page.getByRole('button', { name: /^(收起宠物|收起小小舞台)$/, exact: true }).click()
    console.log('Read-only pets: Focalors and bundled Kiana render, stage remains experimental, credits retained, removed note absent.')
  }
  assert.deepEqual(errors, []); assert.deepEqual(writes, [])
  console.log('Read-only Edge: login, release notes, Chinese/German 320px, no page errors; write attempts 0.')
} finally { await browser.close() }
