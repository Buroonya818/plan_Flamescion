import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir, mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

// Deliberately read-only: no real account, cookies, credentials or business record is used.
const origin = 'https://kiana-planflamescion-applymaster.netlify.app'
assert(process.argv.slice(2).every(arg => arg === '--match-dist'), 'Only --match-dist is supported; the old stage check is retired.')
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
  const chunks = (await readdir('dist/assets')).filter(file => /\.(js|css)$/.test(file))
  for (const file of chunks) {
    try {
      const response = await get(`/assets/${file}`); assert.equal(response.status, 200)
      assert.equal(sha(Buffer.from(await response.arrayBuffer())), sha(await readFile(`dist/assets/${file}`)), `Asset mismatch: ${file}`)
    } catch (cause) { throw new Error(`Read-only static asset verification failed: ${file}`, { cause }) }
  }
  console.log(`All ${chunks.length} JS/CSS assets match dist byte-for-byte.`)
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
  const branding = JSON.parse(await readFile('src/data/universityBranding.json', 'utf8'))
  assert.equal(branding.records.length, 221)
  for (let offset = 0; offset < branding.records.length; offset += 4) {
    await Promise.all(branding.records.slice(offset, offset + 4).map(async mark => {
      const response = await get(mark.path); assert.equal(response.status, 200)
      const bytes = Buffer.from(await response.arrayBuffer())
      assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
      assert.equal(sha(bytes), sha(await readFile(`dist${mark.path}`)), `Crest mismatch: ${mark.id}`)
    }))
  }
  const attributionResponse = await get('/university-logos/ATTRIBUTION.md'); assert.equal(attributionResponse.status, 200)
  const attribution = await attributionResponse.text()
  assert(attribution.includes('221所') && attribution.includes('CC BY-SA') && attribution.includes('Imperial College London') && attribution.includes('用户提供'))
  assert.equal(attribution.replaceAll('\r\n', '\n'), (await readFile('dist/university-logos/ATTRIBUTION.md', 'utf8')).replaceAll('\r\n', '\n'))
  const themes = JSON.parse(await readFile('src/data/universityThemes.json', 'utf8'))
  assert.equal(themes.records.length, 258)
  assert.equal((await get('/university-themes/SOURCES.md')).status, 200)
  assert.equal((await get('/sailing/ATTRIBUTION.md')).status, 200)
  for (const path of ['/sailing-flags/tpe.svg', '/sailing-flags/id.svg', '/sailing-flags/in.svg']) assert.equal((await get(path)).status, 200)
  const textureFiles = (await readdir('dist/assets')).filter(file => /^sailing-earth-.*\.png$/.test(file))
  assert.equal(textureFiles.length, 1)
  const texture = await get(`/assets/${textureFiles[0]}`); assert.equal(texture.status, 200)
  assert.equal(sha(Buffer.from(await texture.arrayBuffer())), sha(await readFile(`dist/assets/${textureFiles[0]}`)))
  for (const file of ['model.pmx', 'body.png', 'eyes.jpg', 'skin.jpg', 'blue.tga', 'blush.tga']) {
    const retired = await get(`/pet-assets/qkiana/${file}`)
    // A static host may return the SPA shell for a missing path, never model/image bytes.
    if (retired.status === 200) {
      assert.match(retired.headers.get('content-type') || '', /text\/html/)
      assert.equal(await retired.text(), html, `Retired asset still served: ${file}`)
    } else assert([404, 410].includes(retired.status), `Unexpected retired asset status: ${file}`)
  }
  console.log('All 221 local marks and the shared earth texture match dist; 258-theme sources, attributions and flags present; retired public models/images absent.')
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
  for (const action of ['operator-users', 'operator-news']) assert.equal((await get(`/api/cloud?action=${action}`)).status, 401)
  const newsResponse = await get('/api/cloud?action=news'); assert.equal(newsResponse.status, 200)
  const news = await newsResponse.json(); assert.deepEqual(Object.keys(news), ['articles']); assert(Array.isArray(news.articles) && news.articles.length <= 200)
  const schoolCountries = JSON.parse(await readFile('src/data/newsUniversityCountries.json', 'utf8'))
  for (const article of news.articles) {
    assert.deepEqual(Object.keys(article).sort(), ['content', 'countries', 'id', 'publishedAt', 'sentiment', 'updatedAt', 'version', ...(article.scope !== undefined ? ['scope'] : []), ...(article.scope === 'schools' ? ['universities'] : [])].sort())
    assert(Array.isArray(article.countries) && article.countries.length > 0)
    assert(['positive', 'neutral', 'negative'].includes(article.sentiment))
    assert.equal(typeof article.content, 'string'); assert(article.content.length <= 4000)
    assert(Number.isSafeInteger(article.version) && article.version >= 1)
    assert(article.scope === undefined || article.scope === 'country' || article.scope === 'schools')
    if (article.scope === 'schools') {
      assert(Array.isArray(article.universities) && article.universities.length >= 1 && article.universities.length <= 50)
      for (const school of article.universities) {
        assert(article.countries.includes(school.country))
        assert.deepEqual(Object.keys(school).sort(), (school.knowledgeId ? ['country', 'knowledgeId'] : ['country', 'name']).sort())
        if (school.knowledgeId) assert.equal(schoolCountries[school.knowledgeId], school.country)
        else assert(typeof school.name === 'string' && school.name.trim().length > 0 && school.name.length <= 200)
      }
    }
  }
  const usaPolicy = news.articles.find(article => article.id === '4bcd28b5-5cdb-453a-a4c8-7056431f48d2')
  const ukPolicy = news.articles.find(article => article.id === '3a91dd37-c20d-4cc5-ace7-d7a1ae7b143f')
  assert(usaPolicy && ukPolicy, 'Expected owner-specified existing policies')
  assert.equal(usaPolicy.scope, 'schools'); assert.deepEqual(usaPolicy.universities, [{ country: 'USA', knowledgeId: 'usa-universityofwashington' }])
  assert(usaPolicy.content.startsWith('华盛顿大学(西雅图)CS硕士只招本校学生'))
  assert.equal(ukPolicy.scope, 'country'); assert.equal(ukPolicy.content, '学生签不再计入十年永居')
  console.log('Owner-specified existing news targets verified: UW Seattle and UK country policy. GET-only, no news writes.')
  const updatesResponse = await get('/api/cloud?action=news-status'); assert.equal(updatesResponse.status, 200)
  const newsStatus = await updatesResponse.json(); assert.deepEqual(Object.keys(newsStatus), ['updates']); assert(Array.isArray(newsStatus.updates) && newsStatus.updates.length <= 200)
  for (const update of newsStatus.updates) {
    assert.deepEqual(Object.keys(update).sort(), ['id', 'version'])
    assert(Number.isSafeInteger(update.version) && update.version >= 1)
  }
  const cptResponse = await get('/api/cloud?action=cpt-reference'); assert.equal(cptResponse.status, 200)
  const cptResult = await cptResponse.json(); assert.deepEqual(Object.keys(cptResult), ['feed'])
  const cpt = cptResult.feed
  assert.deepEqual(Object.keys(cpt).sort(), ['attemptedAt', 'collectedAt', 'records', 'refreshFailed', 'sourceUpdated', 'stale'])
  assert(Number.isFinite(Date.parse(cpt.collectedAt)) && Number.isFinite(Date.parse(cpt.attemptedAt)))
  assert.equal(typeof cpt.stale, 'boolean'); assert.equal(typeof cpt.refreshFailed, 'boolean')
  const mapping = JSON.parse(await readFile('scripts/data/university-cpt-mapping.json', 'utf8')).matches
  assert.equal(cpt.records.length, Object.keys(mapping).length)
  assert.equal(new Set(cpt.records.map(record => record.id)).size, cpt.records.length)
  for (const record of cpt.records) {
    assert.equal(record.nameEn, mapping[record.id])
    assert(['normal', 'review', 'suspend'].includes(record.status))
    assert(Object.keys(record).every(key => ['id', 'nameEn', 'status', 'initialStatus', 'basis', 'votes', 'latestReport', 'evidence', 'scope', 'note', 'sourceChecked', 'summary', 'summaryUpdatedAt'].includes(key)))
  }
  console.log(`News public whitelists valid; private management 401. CPT ${cpt.records.length} reviewed mappings, collected ${cpt.collectedAt}, stale=${cpt.stale}, refreshFailed=${cpt.refreshFailed}. GET-only; scheduler not invoked.`)
}

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 900 } })
  const errors = [], writes = [], external = [], models = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => { if (/\/pet-assets\/|\.pmx(?:\?|$)/i.test(request.url())) models.push(request.url()) })
  if (matchDist) await page.addInitScript(() => localStorage.setItem('flamescion.pet.v1', JSON.stringify({ enabled: true, open: true, petId: 'qkiana', x: 0, y: 0 })))
  await page.route('**/*', route => {
    if (!['GET', 'HEAD'].includes(route.request().method())) { writes.push(route.request().method()); return route.abort() }
    const url = new URL(route.request().url())
    if (/^https?:$/.test(url.protocol) && url.origin !== origin) { external.push(url.origin); return route.abort() }
    return route.continue()
  })
  await page.goto(origin)
  await page.getByRole('heading', { name: '账号登录', exact: true }).waitFor()
  // Reading a real public notice is allowed; only acknowledge locally, never through a write API.
  const announcement = page.getByRole('dialog', { name: '网站公告', exact: true })
  if (await announcement.count()) await announcement.getByRole('button', { name: '我知道了', exact: true }).click()
  const { version } = JSON.parse(await readFile('package.json', 'utf8'))
  const displayedVersion = (await page.getByRole('button', { name: '版本更新说明', exact: true }).textContent()).match(/v(\d+)\.(\d+)\.(\d+)(?:-[\w.-]+)?/)
  const hasAutomaticNotice = displayedVersion && (Number(displayedVersion[1]) > 2 || Number(displayedVersion[1]) === 2 && Number(displayedVersion[2]) >= 3)
  if (matchDist || hasAutomaticNotice) {
    const latest = page.getByTestId('latest-release-notice')
    // If an independent announcement arrived first, acknowledging it locally lets the deferred release appear.
    await page.waitForFunction(() => !!document.querySelector('dialog[open]'))
    if (await announcement.count()) await announcement.getByRole('button', { name: '我知道了', exact: true }).click()
    await latest.waitFor()
    assert.equal(await latest.locator('.release-note').count(), 1)
    const expectedVersion = matchDist ? version : displayedVersion[0].slice(1)
    await latest.getByRole('heading', { name: `v${expectedVersion}`, exact: true }).waitFor()
    await page.getByRole('dialog', { name: '本次版本更新', exact: true }).getByRole('button', { name: '我知道了', exact: true }).click()
    assert.equal(await page.evaluate(() => localStorage.getItem('flamescion.release.seen.v1')), expectedVersion)
  }
  if (matchDist) await page.getByRole('button', { name: '版本更新说明', exact: true }).filter({ hasText: `v${version}` }).waitFor()
  if (matchDist) {
    assert.equal(await page.locator('.author-footer').count(), 0)
    assert.deepEqual(await page.locator('.registration-actions > button').allTextContents(), ['直接注册', '使用激活码注册', '体验'])
    await page.getByText('体验将免密码登录共享test账号；进入管理员模式仍需管理密码。', { exact: true }).waitFor()
    assert.equal(await page.locator('.pet-opener, .pet-companion, .pet-canvas').count(), 0)
    // Do not click registration, experience or redemption: production checks remain GET-only.
  }
  for (const [locale, notes] of [['zh-CN', '版本更新说明'], ['de', 'Versionshinweise']]) {
    await page.getByLabel('Language / 语言').selectOption(locale)
    await page.getByRole('button', { name: notes, exact: true }).click()
    if (matchDist) await page.getByRole('dialog').getByRole('heading', { name: `v${version}`, exact: true }).waitFor()
    if (matchDist && locale === 'zh-CN') {
      const release = page.getByRole('dialog').locator('.release-note').filter({ has: page.getByRole('heading', { name: `v${version}`, exact: true }) })
      const text = await release.innerText()
      for (const content of ['系统字体', '短过渡', '重复渲染', '221所', '37所', '5所院校', '合计15个专业', '原管理员激活码', '不要求捐款', '共享test账号', '原管理密码', '轻量路线总览', '空闲停止绘制', '移除小小舞台', '五语言', '无新增运行时依赖']) assert(text.includes(content), `Missing release text: ${content}`)
      assert(!/15\s*分钟|动态验证码|临时协助|账号备注|operator-user-note/.test(text), 'Internal maintenance changes must stay out of public release notes')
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
      await manual.locator('#manual-links').waitFor({ state: 'attached' })
      assert.equal(await manual.locator('.guide-section').count(), 15)
      assert.equal(await manual.locator('.historical-art-credits li').count(), 2)
      for (const credit of ['HoYoverse', '给你柠檬椰果养乐多你会跟我玩吗', 'INTERNET Co., Ltd.', 'Poka Poka P', '神帝宇']) assert((await manual.locator('.historical-art-credits').innerText()).includes(credit))
      assert((await manual.innerText()).includes('OpenAI'))
      assert((await manual.innerText()).includes('DeepSeek'))
      if (locale === 'zh-CN') assert((await manual.locator('.guide-section').last().innerText()).includes('额外链接'))
      if (locale === 'zh-CN') {
        const text = await manual.innerText()
        for (const content of ['费用金额', '不是实际付款日期', '手动汇率', 'TOPIK', '成绩公布日', 'D3保底', '备注和材料／考试', '百分位', 'ETS不提供官方合计百分位', 'AED', 'CAD', 'QAR', '258所', '卡塔尔QAT', 'cptmap.com', '7天半衰期', '一分钟上手', '推荐人看板', '邮件日期', '部分填表', '每天更新一次', '最新动向', '启航地图', '最新一版', '一直免费', '版权声明', '院校知识库', 'CSRankings', 'CarlosJoe', '校徽特色方案（实验）', '221所', '1:50m', '用户提供', '刷新动向左侧', '不遮字或拦截点击', '不改变申请进度', '中华台北奥运旗', '省份／州／地区', '仅已录取', '全部计划', 'GeoNames', '不进入申请备份']) assert(text.includes(content), `Missing manual text: ${content}`)
        for (const content of ['最终决策', '最终决定', '撤销最终专业', '最下面', '深灰置底', '黑白', '指定院校政策', '最多50所']) assert(text.includes(content), `Missing 2.5 manual text: ${content}`)
        for (const content of ['A0 彩票', '深午夜蓝', '等待排列方式默认', '长→短', '早→晚', '不参与真实优先度比较', '无需解锁', '普通专业行', '移除该明文例外']) assert(text.includes(content), `Missing 2.5.1 manual text: ${content}`)
        for (const content of ['直接注册', '5所院校', '合计15个专业', '空院校也占', '原有管理员生成', '不要求捐款', '共享test账号', '原管理密码', '路线总览', '动画默认关闭', '只播放一遍', '静止时不持续绘制', '仅按所选国家加载', '历史素材署名与权利', '旧本机舞台偏好不会恢复入口']) assert(text.includes(content), `Missing 2.6 manual text: ${content}`)
        assert.equal(await manual.locator('#manual-stage').count(), 0)
        assert.equal(await manual.locator('.author-footer').textContent(), '作者：CarlosJoe')
        assert((await manual.locator('.manual-quotation').textContent()).includes('当执拗的黑暗填满长夜的时候'))
      } else assert(!/[\u3400-\u9fff]/.test(await manual.evaluate(el => { const copy = el.cloneNode(true); copy.querySelectorAll('[data-verbatim]').forEach(n => n.remove()); return copy.textContent })))
      assert(await manual.locator('.author-footer').evaluate(el => el.previousElementSibling?.id === 'manual-links'))
      for (const url of ['https://cptmap.com/', 'https://www.shenmoai.com/', 'https://www.mihoyo.com/', 'https://www.hoyoverse.com/']) assert.equal(await manual.locator('.manual-extra-links').getByRole('link', { name: url, exact: true }).getAttribute('href'), url)
      assert(await manual.evaluate(el => el.scrollWidth <= el.clientWidth))
      await page.keyboard.press('Escape')
    }
  }
  if (matchDist) {
    assert.equal(await page.locator('.pet-opener, .pet-companion, .pet-canvas').count(), 0)
    assert.deepEqual(models, [])
  }
  assert.deepEqual(errors, []); assert.deepEqual(writes, []); assert.deepEqual(external, [])
  console.log(matchDist ? 'Read-only Edge: login entries and privacy warning, release/manuals, historical credits, Chinese/German 320px; no errors, writes or external requests. Current release has no stage or model requests.' : 'Read-only baseline: login and version records in Chinese/German at 320px; no page errors, writes or external requests.')
} finally { await browser.close() }
