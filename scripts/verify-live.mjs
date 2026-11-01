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
if (matchDist) {
  for (const code of ['hk', 'cn', 'eu', 'qa']) {
    const response = await get(`/flags/${code}.svg`); assert.equal(response.status, 200)
    const svg = await response.text()
    assert(svg.includes('<svg')); assert(!/<script|<foreignObject|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i.test(svg))
    // Git/Netlify use LF, while Windows may copy CRLF SVGs into local dist.
    // Normalize that single text-encoding difference, not markup or whitespace.
    const local = await readFile(`dist/flags/${code}.svg`, 'utf8')
    assert.equal(sha(Buffer.from(svg.replaceAll('\r\n', '\n'))), sha(Buffer.from(local.replaceAll('\r\n', '\n'))))
  }
  assert.equal((await get('/flags/LICENSE')).status, 200)
  for (const name of ['qq', 'group']) {
    const result = await get(`/support/${name}.jpg`); assert.equal(result.status, 200)
    assert.equal(sha(Buffer.from(await result.arrayBuffer())), sha(await readFile(`dist/support/${name}.jpg`)))
  }
  console.log('Local flag SVGs match dist with LF/CRLF normalized; MIT license present, no active/external SVG content.')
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
  if (matchDist) assert.equal(await page.locator('.author-footer').count(), 0)
  for (const [locale, notes] of [['zh-CN', '版本更新说明'], ['de', 'Versionshinweise']]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.getByRole('button', { name: notes, exact: true }).click()
    if (matchDist) await page.getByRole('dialog').getByRole('heading', { name: `v${version}`, exact: true }).waitFor()
    if (matchDist && locale === 'zh-CN') {
      const release = page.getByRole('dialog').locator('.release-note').filter({ has: page.getByRole('heading', { name: `v${version}`, exact: true }) })
      const text = await release.innerText()
      for (const content of ['默认折叠', '一分钟上手', '8种浅色', '庆祝', '反馈与充电', '自愿捐款', '社区加权', '版权声明']) assert(text.includes(content), `Missing release text: ${content}`)
      assert(!/15\s*分钟|动态验证码|临时协助/.test(text), 'Internal assistance changes must stay out of public release notes')
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert(await page.getByRole('dialog').evaluate(el => el.scrollWidth <= el.clientWidth))
    if (locale === 'de') {
      await mkdir('test-results', { recursive: true })
      await page.screenshot({ path: `test-results/live-${matchDist ? version : 'baseline'}.png` })
    }
    await page.keyboard.press('Escape')
    if (matchDist) {
      await page.getByRole('button', { name: locale === 'de' ? 'Handbuch' : '说明书', exact: true }).click()
      const manual = page.getByRole('dialog')
      assert.equal(await manual.locator('.guide-section').count(), 13)
      assert((await manual.innerText()).includes('OpenAI'))
      assert((await manual.innerText()).includes('DeepSeek'))
      if (locale === 'zh-CN') assert((await manual.locator('.guide-section').last().innerText()).includes('额外链接'))
      if (locale === 'zh-CN') {
        const text = await manual.innerText()
        for (const content of ['费用金额', '不是实际付款日期', '手动汇率', 'TOPIK', '成绩公布日', 'D3保底', '备注和材料／考试', '百分位', 'ETS不提供官方合计百分位', 'AED', 'CAD', 'QAR', '258所', '卡塔尔QAT', 'cptmap.com', '7天半衰期', '一分钟上手', '反馈与充电', '一直免费', '版权声明', '院校知识库', 'CSRankings', 'CarlosJoe']) assert(text.includes(content), `Missing manual text: ${content}`)
        assert.equal(await manual.locator('.author-footer').textContent(), '作者：CarlosJoe')
        assert((await manual.locator('.manual-quotation').textContent()).includes('当执拗的黑暗填满长夜的时候'))
      } else assert(!/[\u3400-\u9fff]/.test(await manual.evaluate(el => { const copy = el.cloneNode(true); copy.querySelectorAll('[data-verbatim]').forEach(n => n.remove()); return copy.textContent })))
      assert(await manual.locator('.author-footer').evaluate(el => el.previousElementSibling?.id === 'manual-links'))
      for (const url of ['https://cptmap.com/', 'https://www.shenmoai.com/', 'https://www.mihoyo.com/', 'https://www.hoyoverse.com/']) assert.equal(await manual.locator('.manual-extra-links').getByRole('link', { name: url, exact: true }).getAttribute('href'), url)
      assert(await manual.evaluate(el => el.scrollWidth <= el.clientWidth))
      await page.keyboard.press('Escape')
    }
  }
  if (process.argv.includes('--pets')) {
    await page.getByLabel('Language / 语言').selectOption('zh-CN')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const opener = page.getByRole('button', { name: /^(打开宠物|打开小小舞台)$/, exact: true })
    if (matchDist) {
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
