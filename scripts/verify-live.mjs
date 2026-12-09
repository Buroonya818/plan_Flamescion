import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { chromium, expect } from '@playwright/test'

// Production smoke only: no credentials, private archives, form submissions or mutations.
const origin = 'https://kiana-planflamescion-applymaster.netlify.app'
assert(process.argv.slice(2).every(arg => arg === '--match-dist'), 'Only --match-dist is supported.')
const matchDist = process.argv.includes('--match-dist')
const { version } = JSON.parse(await readFile('package.json', 'utf8'))
async function get(path, status = 200) {
  const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(30000), cache: 'no-store', redirect: 'error' })
  assert.equal(response.status, status, path)
  return response
}
const home = await get('/')
assert.equal(home.headers.get('x-content-type-options'), 'nosniff')
assert.equal(home.headers.get('x-frame-options'), 'DENY')
assert.match(home.headers.get('content-security-policy') ?? '', /frame-ancestors 'none'/)
const html = await home.text()
const entryAssets = value => [...value.matchAll(/(?:src|href)="(\/assets\/[^"\s]+\.(?:js|css))"/g)].map(match => match[1])
const assets = entryAssets(html)
assert(assets.some(path => path.endsWith('.js')) && assets.some(path => path.endsWith('.css')))
if (matchDist) {
  assert.deepEqual(assets, entryAssets(await readFile('dist/index.html', 'utf8')), 'Unexpected production entry assets')
  const sha = bytes => createHash('sha256').update(bytes).digest('hex')
  // The authenticated directory itself is exercised only in isolation. Verify its public bundle here without signing in.
  const knowledge = (await readdir('dist/assets')).filter(name => /^UniversityKnowledge-[\w-]+\.js$/.test(name))
  assert.equal(knowledge.length, 1, 'Expected one university directory bundle')
  const studio = (await readdir('dist/assets')).filter(name => /^RankingStudio-[\w-]+\.(?:js|css)$/.test(name))
  assert.equal(studio.filter(name => name.endsWith('.js')).length, 1, 'Expected one ranking studio bundle')
  assert.equal(studio.filter(name => name.endsWith('.css')).length, 1, 'Expected ranking studio styles')
  const manuals = (await readdir('dist/assets')).filter(name => /^InformationDialogs-[\w-]+\.js$/.test(name))
  assert.equal(manuals.length, 1, 'Expected the shared public/administrator manual bundle')
  await Promise.all([...assets, `/assets/${knowledge[0]}`, ...[...studio, ...manuals].map(name => `/assets/${name}`)].map(async path => {
    const response = await get(path)
    assert.equal(sha(Buffer.from(await response.arrayBuffer())), sha(await readFile(`dist${path}`)), path)
  }))
}
const account = await (await get('/api/cloud?action=account-status')).json()
assert.equal(account.enabled, true); assert.equal(account.initialized, true); assert.equal(account.account, null)
await Promise.all(['data', 'operator-news', 'operator-feedback'].map(action => get(`/api/cloud?action=${action}`, 401)))
// GET is rejected before any challenge, session or rate-limit entry can be created.
for (const action of ['account-security-setup', 'account-recovery-questions', 'account-recovery-reset']) {
  assert.equal((await get(`/api/cloud?action=${action}`, 405)).headers.get('set-cookie'), null)
}

const languages = ['zh-CN', 'zh-TW', 'en', 'ja', 'de']
const chinese = language => language === 'zh-CN' || language === 'zh-TW'
const versions = new Map()
for (const language of languages) {
  const [feed, status] = await Promise.all(['news', 'news-status'].map(async action => (await get(`/api/cloud?action=${action}&language=${language}`)).json()))
  assert.equal(Object.keys(feed).join(), 'articles')
  assert.equal(Object.keys(status).join(), 'updates')
  assert(Array.isArray(feed.articles) && feed.articles.length <= 200)
  for (const article of feed.articles) {
    assert.deepEqual(Object.keys(article).sort(), ['content', 'countries', 'id', 'languages', 'publishedAt', 'sentiment', 'updatedAt', 'version',
      ...(article.scope !== undefined ? ['scope'] : []), ...(article.scope === 'schools' ? ['universities'] : [])].sort())
    assert(article.languages.length > 0 && article.languages.every(value => languages.includes(value)))
    assert(article.languages.includes(language) || chinese(language) && article.languages.some(chinese))
  }
  const expected = feed.articles.map(({ id, version }) => ({ id, version }))
  assert.deepEqual(status.updates, expected, `Mismatched unread feed: ${language}`)
  versions.set(language, expected)
}
assert.deepEqual(versions.get('zh-CN'), versions.get('zh-TW'))
console.log(`PASS: production entry assets${matchDist ? ' and directory/ranking studio bundles match dist' : ''}, authentication guards and language-filtered news.`)

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage({ locale: 'fr-FR', viewport: { width: 320, height: 860 } })
  const errors = [], blocked = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const request = route.request(), url = new URL(request.url())
    if (!['GET', 'HEAD'].includes(request.method()) || /^https?:$/.test(url.protocol) && url.origin !== origin) {
      blocked.push(`${request.method()} ${url.origin}`); return route.abort()
    }
    return route.continue()
  })
  await page.addInitScript(version => localStorage.setItem('flamescion.release.seen.v1', version), version)
  await page.goto(origin)
  await expect(page.getByRole('heading', { name: 'Account sign-in', exact: true })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  const primary = page.getByRole('button', { name: 'Sign in to account', exact: true })
  const actions = page.locator('.registration-actions')
  await expect(actions.getByRole('button')).toHaveCount(3)
  const [button, first, second, third, recovery] = await Promise.all([primary, ...await actions.getByRole('button').all(), page.getByRole('button',{name:'Recover password',exact:true})].map(b => b.boundingBox()))
  assert(button && first && second && third && recovery && Math.abs(button.x-first.x)<1 && Math.abs(button.x+button.width-second.x-second.width)<1 && Math.abs(recovery.x-third.x)<1 && Math.abs(recovery.width-third.width)<1)
  const notice = page.getByRole('dialog', { name: 'Site announcements', exact: true })
  if (await notice.count()) await notice.getByRole('button', { name: 'Got it', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Release notes', exact: true })).toContainText(`v${version}`)
  await page.getByRole('button', { name: 'Manual', exact: true }).click()
  const manual = page.getByRole('dialog', { name: 'Manual', exact: true })
  await expect(manual.locator('#manual-programs')).toContainText('Select one or more destinations to filter the directory')
  await expect(manual.locator('#manual-programs')).toContainText('Compare up to five universities from any region')
  await expect(manual.locator('#manual-programs')).toContainText('each have a drop-down')
  await expect(manual.locator('#manual-overview')).toContainText('open Ranking studio beside Celebrate')
  await expect(manual.locator('#manual-overview')).toContainText('The mind map keeps its own branches')
  for (const text of ['Turn on Edit mode', 'Choose Full-screen board', 'Shift-click two or more frames', 'A dashed line marks the association']) await expect(manual.locator('#manual-overview')).toContainText(text)
  for (const text of ['Ctrl+wheel zooms only the canvas', 'Offer received, not attending', 'Select any of the six overview cards', 'Results received counts offers plus rejections']) await expect(manual.locator('#manual-overview')).toContainText(text)
  await expect(manual.locator('#manual-registration')).toContainText('Select Recover password beside Sign in to account')
  await expect(manual.locator('#manual-registration')).toContainText('Answer any one of the three')
  for (const text of ['Drag different stretches to shape a smooth curve', 'New waiting records default to Application fee', 'Save a follow-up as Completed']) await expect(manual.locator('#manual-overview')).toContainText(text)
  await expect(manual.locator('#manual-overview')).toContainText('Scheduled interviews')
  await expect(manual.locator('#manual-overview')).toContainText('The waiting cards show days')
  await expect(manual.locator('#manual-money')).toContainText('Recommendation options and currency settings')
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert(await manual.evaluate(el => el.scrollWidth <= el.clientWidth))
  assert.deepEqual(errors, []); assert.deepEqual(blocked, [])
  console.log(`PASS: live ${version}, default-language fallback, aligned sign-in, 320px manual. No write or third-party requests.`)
} finally { await browser.close() }
