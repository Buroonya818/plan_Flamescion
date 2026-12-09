import { enrolledFixture, questions } from './testing-recovery'
import { describe, expect, it } from 'vitest'
import { ACCOUNTS_KEY, ACCOUNT_COOKIE, SHARE_COOKIE, createAccountHandler } from './accounts'
import { createHandler, PLANNER_KEY, SITE_ORIGIN, COOKIE_NAME, VIEWER_COOKIE_NAME } from './handler'
import { MemoryRepository } from './testing'
import { createInitialData } from '../src/lib/domain'
import { createCredential } from '../src/lib/auth'
import { configureMaterials } from '../src/lib/recommendations'
import { ANNOUNCEMENTS_KEY } from './announcements'
import { configureSchool, schoolsFor } from '../src/lib/programConfiguration'
import { extended } from '../src/lib/customization'
import { colorWaiting, selectWaiting } from '../src/lib/waiting'
import { NEWS_KEY } from './news'
import { parseBackup } from '../src/lib/domain'

const ownerToken = 'isolated-account-owner-token-not-production-0001'
const adminPassword = 'isolated-original-mode-password'
const loginPassword = 'isolated-login-password'
const operatorPassword = 'isolated-platform-password'
const context = { production: true, ip: 'accounts-test' }
type Handler = ReturnType<typeof createAccountHandler>
function call(handler: Handler, action: string, method = 'GET', body?: unknown, cookie = '', ctx = context, origin = SITE_ORIGIN) {
  return handler(new Request(`${SITE_ORIGIN}/api/cloud?action=${action}`, { method, headers: { origin, 'content-type': 'application/json', cookie }, body: body === undefined ? undefined : JSON.stringify(body) }), ctx)
}
const cookieOf = (r: Response) => r.headers.getSetCookie()[0].split(';')[0]
async function prepared() {
  const repo = new MemoryRepository()
  let now = Date.parse('2026-10-25T12:00:00Z')
  const options = { enabled: true, accountSetupToken: ownerToken, setupToken: ownerToken, now: () => now }
  const legacy = createHandler(repo, options)
  const data = createInitialData()
  data.programs[0].stages.ps.note = 'Kiana-private-original'
  data.programs[0].stages.admission.status = 'Offer'
  data.updatedAt = '2026-10-20T00:00:00.000Z'
  const credential = await createCredential(adminPassword)
  expect((await call(legacy, 'bootstrap', 'POST', { setupToken: ownerToken, credential, data, sharingConfirmed: true })).status).toBe(201)
  const original = structuredClone(repo.entries.get(PLANNER_KEY)!)
  const handler = createAccountHandler(repo, options)
  const setupBody = { setupToken: ownerToken, sourceAdminPassword: adminPassword, kianaPassword: loginPassword, testPassword: loginPassword, operatorPassword, copyConfirmed: true }
  async function initialize() { const result = await call(handler, 'account-setup', 'POST', setupBody); expect(result.status).toBe(201); await enrolledFixture(repo) }
  async function login(username = 'Kiana', password = username === 'admin' ? operatorPassword : loginPassword) {
    const r = await call(handler, 'account-login', 'POST', { username, password }); expect(r.status).toBe(200); return cookieOf(r)
  }
  async function mode(account: string, password = loginPassword) { const r = await call(handler, 'login', 'POST', { password }, account); expect(r.status).toBe(200); return `${account}; ${cookieOf(r)}` }
  return { repo, handler, original, setupBody, initialize, login, mode, setNow: (value: number) => { now = value }, clock: () => now }
}
async function active() { const base = await prepared(); await base.initialize(); return base }
async function invite(base: Awaited<ReturnType<typeof active>>, operator: string, maxUses = 1) {
  const list = await (await call(base.handler, 'operator-invites', 'GET', undefined, operator)).json()
  const result = await call(base.handler, 'operator-invite', 'POST', { revision: list.revision, maxUses, hours: 24 }, operator)
  expect(result.status).toBe(201)
  return result.json()
}

describe('account initialization and isolation', () => {
  it('enforces authenticated private news submission, platform-only review, same-origin/preview protections and public whitelist without archive changes', async () => {
    const b = await active(), operator = await b.login('admin'), account = await b.login(), mode = await b.mode(account)
    const before = structuredClone(b.repo.entries.get(PLANNER_KEY)), value = { countries: ['USA', 'GBR'], sentiment: 'positive', content: 'pending user original', state: 'published', submitter: { username: 'forged' }, scope: 'schools', universities: [{ country: 'USA', knowledgeId: 'usa-universityofwashington' }] }
    expect((await call(b.handler, 'user-news-submit', 'POST', value)).status).toBe(401)
    expect((await call(b.handler, 'user-news-submit', 'POST', value, operator)).status).toBe(403)
    expect((await call(b.handler, 'user-news-submit', 'POST', value, mode, { ...context, production: false })).status).toBe(403)
    expect((await call(b.handler, 'user-news-submit', 'POST', value, mode, context, 'https://foreign.invalid')).status).toBe(403)
    expect((await call(b.handler, 'user-news-submit', 'POST', { ...value, countries: ['XXX'] }, mode)).status).toBe(400)
    expect((await call(b.handler, 'user-news-submit', 'POST', value, mode)).status).toBe(201)
    expect(await (await call(b.handler, 'news')).json()).toEqual({ articles: [] })
    expect((await call(b.handler, 'operator-news', 'GET', undefined, mode)).status).toBe(403)
    const inbox = await (await call(b.handler, 'operator-news', 'GET', undefined, operator)).json(), a = inbox.articles[0]
    expect(a.submitter.username).toBe('Kiana'); expect(a.state).toBe('pending')
    expect(a.scope).toBe('schools'); expect(a.universities).toEqual(value.universities)
    const publish = { id: a.id, countries: a.countries, sentiment: 'negative', content: 'reviewed <img onerror=evil()> text', revision: inbox.revision, state: 'published', confirmed: true, scope: a.scope, universities: a.universities }
    expect((await call(b.handler, 'operator-news-save', 'POST', publish, mode)).status).toBe(403)
    expect((await call(b.handler, 'operator-news-save', 'POST', publish, operator)).status).toBe(200)
    expect((await call(b.handler, 'operator-news-save', 'POST', publish, operator)).status).toBe(409)
    const publicResult = await (await call(b.handler, 'news')).json()
    expect(Object.keys(publicResult.articles[0]).sort()).toEqual(['id', 'version', 'countries', 'languages', 'sentiment', 'content', 'publishedAt', 'updatedAt', 'scope', 'universities'].sort())
    expect(publicResult.articles[0].languages).toEqual(['zh-CN'])
    expect(JSON.stringify(publicResult)).not.toContain('Kiana'); expect(JSON.stringify(publicResult)).not.toContain('pending user original')
    expect(await (await call(b.handler, 'news-status')).json()).toEqual({ updates: [{ id: a.id, version: 2 }] })
    expect((await call(b.handler, 'news', 'POST', {}, mode)).status).toBe(405)
    const stored = structuredClone(b.repo.entries.get(NEWS_KEY)), latest = await (await call(b.handler, 'operator-news', 'GET', undefined, operator)).json()
    expect((await call(b.handler, 'operator-news-delete', 'POST', { id: a.id, revision: latest.revision, confirmed: false }, operator)).status).toBe(400)
    expect(b.repo.entries.get(NEWS_KEY)).toEqual(stored)
    expect((await call(b.handler, 'operator-news-delete', 'POST', { id: a.id, revision: latest.revision, confirmed: true }, operator)).status).toBe(200)
    expect(await (await call(b.handler, 'news-status')).json()).toEqual({ updates: [] })
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(before)
  })
  it('keeps account notes inside platform control with strict validation/CAS, never changes archive credentials or grants editing', async () => {
    const b = await active(), operator = await b.login('admin'), user = await b.login(), mode = await b.mode(user)
    const original = structuredClone(b.repo.entries.get(PLANNER_KEY))
    const list = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json(), id = list.users[0].id
    const body = { accountId: id, note: '  私有管理备注 Student A  ', revision: list.revision }
    expect((await call(b.handler, 'operator-user-note', 'POST', body)).status).toBe(401)
    expect((await call(b.handler, 'operator-user-note', 'POST', body, mode)).status).toBe(403)
    expect((await call(b.handler, 'operator-user-note', 'GET', undefined, operator)).status).toBe(405)
    expect((await call(b.handler, 'operator-user-note', 'POST', body, operator, { ...context, production: false })).status).toBe(403)
    expect((await call(b.handler, 'operator-user-note', 'POST', body, operator, context, 'https://foreign.invalid')).status).toBe(403)
    expect((await call(b.handler, 'operator-user-note', 'POST', { ...body, note: 'x'.repeat(201) }, operator)).status).toBe(400)
    expect((await call(b.handler, 'operator-user-note', 'POST', { ...body, note: false }, operator)).status).toBe(400)
    expect((await call(b.handler, 'operator-user-note', 'POST', body, operator)).status).toBe(200)
    const saved = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json()
    expect(saved.users[0]).toEqual({ id, username: 'Kiana', operatorNote: '私有管理备注 Student A' })
    expect((await call(b.handler, 'operator-user-note', 'POST', body, operator)).status).toBe(409)
    const control = structuredClone(b.repo.entries.get(ACCOUNTS_KEY))
    expect((await call(b.handler, 'operator-user-note', 'POST', { ...body, note: saved.users[0].operatorNote, revision: saved.revision }, operator)).status).toBe(200)
    expect(b.repo.entries.get(ACCOUNTS_KEY)).toEqual(control)
    for (const [action, cookie] of [['account-status', user], ['data', mode], ['share-data&publicUser=Kiana', ''], ['share-offers&publicUser=Kiana', ''], [`operator-data&accountId=${id}`, operator]]) {
      const result = await call(b.handler, action, 'GET', undefined, cookie)
      expect(result.status).toBe(200)
      const text = await result.text(); expect(text).not.toContain('私有管理备注'); expect(text).not.toContain('operatorNote')
      if (action.startsWith('operator-data')) expect(JSON.parse(text).editable).toBe(false)
    }
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(original)
    expect((await call(b.handler, 'operator-user-note', 'POST', { ...body, note: '', revision: saved.revision }, operator)).status).toBe(200)
    expect((await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json()).users[0].operatorNote).toBe('')
  })
  it('keeps waiting colors across account/share boundaries, excludes Offer-only fields and rejects invalid color saves atomically', async () => {
    const b = await active(), account = await b.login(), admin = await b.mode(account), other = await b.mode(await b.login('test'))
    const otherBefore = await (await call(b.handler, 'data', 'GET', undefined, other)).json()
    let snapshot = await (await call(b.handler, 'data', 'GET', undefined, admin)).json()
    snapshot.data.programs[0].stages.application.date = '2026-10-01'
    snapshot.data.programs[0].stages.admission.offerDate = '2026-10-20'
    snapshot.data = selectWaiting(snapshot.data, 'program-001', 'application')
    expect((await call(b.handler, 'save', 'PUT', snapshot, admin)).status).toBe(200)
    snapshot = await (await call(b.handler, 'data', 'GET', undefined, admin)).json()
    const before = structuredClone(snapshot.data)
    b.setNow(b.clock() + 120000)
    for (const color of ['mint', 'university'] as const) {
      snapshot.data = colorWaiting(snapshot.data, 'program-001', color)
      expect((await call(b.handler, 'save', 'PUT', snapshot, admin)).status).toBe(200)
      snapshot = await (await call(b.handler, 'data', 'GET', undefined, admin)).json()
      expect(snapshot.data.updatedAt).toBe(before.updatedAt)
      expect(snapshot.data.programs[0].updatedAt).toBe(before.programs[0].updatedAt)
      expect(snapshot.data.programs[0].waiting).toEqual({ ...before.programs[0].waiting, color })
    }
    const saved = snapshot
    const share = await (await call(b.handler, 'share-data&publicUser=Kiana')).json()
    expect(share.data.programs[0]).toMatchObject({ school: '—', nameZh: '—', waiting: { color: 'university' } })
    const offers = await (await call(b.handler, 'share-offers&publicUser=Kiana')).json()
    for (const program of offers.data.programs) expect(program).not.toHaveProperty('waiting')
    const malformed = structuredClone(saved); malformed.data.programs[0].waiting.color = '#ff0000'
    expect((await call(b.handler, 'save', 'PUT', malformed, admin)).status).toBe(400)
    expect(await (await call(b.handler, 'data', 'GET', undefined, admin)).json()).toEqual(saved)
    expect((await call(b.handler, 'save', 'PUT', saved, account)).status).toBe(401)
    expect(await (await call(b.handler, 'data', 'GET', undefined, other)).json()).toEqual(otherBefore)
  })
  it('keeps selected cost amounts out of account/share responses and preserves legacy explicit visibility settings without rewriting archives', async () => {
    const b = await active(), account = await b.login(), admin = await b.mode(account)
    const read = await (await call(b.handler, 'data', 'GET', undefined, admin)).json()
    read.data.programs[0].stages.fee.status = '已缴费'; read.data.programs[0].stages.fee.money.actual = 8765.43
    read.data.preparation = { items: { passport: { status: 'ready', date: '', note: 'private-preparation-account' } }, selectedExams: ['ielts', 'gmat-focus'], exams: [{ id: 'one', type: 'ielts', variant: 'ielts', date: '2026-01-01', resultDate: '', scores: { total: 7.5 }, note: 'private-exam-account' }, { id: 'two', type: 'gmat-focus', variant: 'gmat-focus', date: '2026-01-02', resultDate: '', scores: { total: 705, 'total-percentile': 99.87, 'di-percentile': 98.76 }, note: '' }] }
    expect((await call(b.handler, 'save', 'PUT', read, admin)).status).toBe(200)
    const before = await (await call(b.handler, 'data', 'GET', undefined, admin)).json()
    for (const action of ['data', 'share-data&publicUser=Kiana']) {
      const response = await (await call(b.handler, action, 'GET', undefined, action === 'data' ? account : '')).json()
      expect(response.detailVisibility.hiddenFields).toContain('money')
      expect(response.data.programs[0].stages.fee.money).toBeNull()
      expect(JSON.stringify(response)).not.toContain('8765.43')
      expect(response.data).not.toHaveProperty('preparation')
      expect(response.data.programs[0].stages.ps.note).toBe('')
    }
    expect((await (await call(b.handler, 'share-data&publicUser=test')).json()).data.programs[0].stages.fee.money).toBeNull()
    expect(await (await call(b.handler, 'data', 'GET', undefined, admin)).json()).toEqual(before)
    const entry = b.repo.entries.get(PLANNER_KEY)!, raw = entry.data as object
    await b.repo.write(PLANNER_KEY, { ...raw, hiddenFields: ['school'] }, entry.etag)
    const legacyBefore = structuredClone(b.repo.entries.get(PLANNER_KEY))
    const legacy = await (await call(b.handler, 'share-data&publicUser=Kiana')).json()
    expect(legacy.detailVisibility.hiddenFields).toEqual(['school'])
    expect(legacy.data.programs[0].stages.fee.money.actual).toBe(8765.43)
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(legacyBefore)
    const current = b.repo.entries.get(PLANNER_KEY)!, old = { ...(current.data as Record<string, unknown>) }
    delete old.detailPolicyVersion
    await b.repo.write(PLANNER_KEY, old, current.etag)
    const unmigrated = structuredClone(b.repo.entries.get(PLANNER_KEY))
    const upgraded = await (await call(b.handler, 'share-data&publicUser=Kiana')).json()
    expect(upgraded.detailVisibility.hiddenFields).toContain('preparation')
    expect(upgraded.data).not.toHaveProperty('preparation')
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(unmigrated)
    const other = await (await call(b.handler, 'data', 'GET', undefined, await b.mode(await b.login('test')))).json()
    expect(other.data).not.toHaveProperty('preparation')
  })
  it('keeps material configuration and selections private to their own account and out of Offer sharing', async () => {
    const b = await active(), kiana = await b.mode(await b.login()), other = await b.mode(await b.login('test'))
    const original = await (await call(b.handler, 'data', 'GET', undefined, other)).json()
    const snapshot = await (await call(b.handler, 'data', 'GET', undefined, kiana)).json()
    snapshot.data.programs[0].stages.ps.status = '材料欠缺'
    snapshot.data.programs[0].stages.ps.missing = ['CV']
    const data = configureMaterials(snapshot.data, [{ previous: 'CV', value: 'account-private-material' }])
    expect((await call(b.handler, 'save', 'PUT', { data, revision: snapshot.revision }, kiana)).status).toBe(200)
    expect((await (await call(b.handler, 'data', 'GET', undefined, kiana)).json()).data.customization.materialItems).toEqual(['account-private-material'])
    expect((await (await call(b.handler, 'data', 'GET', undefined, other)).json()).data).toEqual(original.data)
    expect(await (await call(b.handler, 'offers&publicUser=Kiana')).text()).not.toContain('account-private-material')
  })
  it('requires explicit owner setup and preserves Kiana raw document, credentials and independent test copy', async () => {
    const b = await prepared()
    expect((await call(b.handler, 'data')).status).toBe(409)
    expect((await call(b.handler, 'account-setup', 'POST', { ...b.setupBody, setupToken: 'wrong' })).status).toBe(403)
    expect((await call(b.handler, 'account-setup', 'POST', { ...b.setupBody, sourceAdminPassword: 'wrong-password' })).status).toBe(401)
    expect((await call(b.handler, 'account-setup', 'POST', { ...b.setupBody, copyConfirmed: false })).status).toBe(400)
    await b.initialize()
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(b.original)
    expect((await call(b.handler, 'account-setup', 'POST', b.setupBody)).status).toBe(409)
    const kiana = await b.mode(await b.login()), test = await b.mode(await b.login('test'))
    const read = await (await call(b.handler, 'data', 'GET', undefined, kiana)).json()
    const copied = await (await call(b.handler, 'data', 'GET', undefined, test)).json()
    expect(copied.data).toEqual(read.data)
    copied.data.programs[0].stages.ps.note = 'test-only-edit'
    expect((await call(b.handler, 'save', 'PUT', copied, test)).status).toBe(200)
    expect((await (await call(b.handler, 'data', 'GET', undefined, kiana)).json()).data).toEqual(read.data)
    expect(JSON.stringify([...b.repo.entries.values()])).not.toContain(loginPassword)
  })
  it('separates account and mode sessions, binds namespaces and ignores forged target IDs', async () => {
    const b = await active(), kianaAccount = await b.login(), kiana = await b.mode(kianaAccount), testAccount = await b.login('test')
    const kianaMode = kiana.split('; ')[1]
    expect((await call(b.handler, 'data', 'GET', undefined, kianaMode)).status).toBe(401)
    expect((await (await call(b.handler, 'data', 'GET', undefined, `${testAccount}; ${kianaMode}`)).json()).detailVisibility.restricted).toBe(true)
    expect((await (await call(b.handler, 'data', 'GET', undefined, kianaAccount)).json()).detailVisibility.restricted).toBe(true)
    expect((await call(b.handler, 'login', 'POST', { password: adminPassword }, kianaAccount)).status).toBe(401)
    expect((await call(b.handler, 'operator-users', 'GET', undefined, kiana)).status).toBe(403)
    const test = await b.mode(testAccount), read = await (await call(b.handler, 'data&accountId=kiana', 'GET', undefined, test)).json()
    read.data.programs[0].stages.ps.note = 'cannot-write-Kiana'
    expect((await call(b.handler, 'save&accountId=kiana', 'PUT', read, test)).status).toBe(200)
    expect((await (await call(b.handler, 'data', 'GET', undefined, kiana)).json()).data.programs[0].stages.ps.note).toBe('Kiana-private-original')
  })
  it('leaves legacy behavior untouched when disabled, but enabled offers only explicit safe sharing', async () => {
    const b = await active()
    expect((await call(b.handler, 'offers')).status).toBe(401)
    const safe = await call(b.handler, 'offers&publicUser=Kiana')
    expect(safe.status).toBe(200)
    expect(await safe.text()).not.toContain('Kiana-private-original')
    expect((await call(b.handler, 'data&publicUser=Kiana')).status).toBe(401)
    const disabled = createAccountHandler(b.repo)
    expect(await (await call(disabled, 'account-status')).json()).toEqual({ enabled: false })
    expect((await call(disabled, 'offers')).status).toBe(200)
  })
})

describe('atomic activation and unified login password', () => {
  it('registers only with activation, starts empty and uses the login password for mode verification', async () => {
    const b = await active(), operator = await b.login('admin'), activation = await invite(b, operator)
    for (const username of ['admin', 'kIaNa', 'TEST', 'ab', 'Ｋiana', '../user']) expect((await call(b.handler, 'account-register', 'POST', { questions, username, password: adminPassword, activationCode: activation.code })).status).toBe(400)
    expect((await call(b.handler, 'account-register', 'POST', { questions, username: 'NewUser', password: adminPassword, activationCode: 'wrong' })).status).toBe(400)
    const registered = await call(b.handler, 'account-register', 'POST', { questions, username: ' NewUser ', password: adminPassword, activationCode: activation.code })
    expect(registered.status).toBe(201)
    const account = cookieOf(registered), admin = await b.mode(account, adminPassword)
    const snapshot = await (await call(b.handler, 'data', 'GET', undefined, admin)).json()
    expect(snapshot.data.programs).toEqual([])
    expect(snapshot.data.schemaVersion).toBe(2)
    expect(Object.values(snapshot.data.globals).every(v => v === false)).toBe(true)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'newuser', password: adminPassword })).status).toBe(200)
    const changed = await call(b.handler, 'account-password', 'POST', { oldPassword: adminPassword, newPassword: adminPassword }, account)
    expect(changed.status).toBe(200)
    expect((await call(b.handler, 'account-status', 'GET', undefined, account)).status).toBe(200)
    expect((await (await call(b.handler, 'account-status', 'GET', undefined, account)).json()).account).toBeNull()
    const invitations = await (await call(b.handler, 'operator-invites', 'GET', undefined, operator)).text()
    expect(invitations).not.toContain(activation.code)
    expect(invitations).not.toContain('"hash"')
  })
  it('atomically consumes the last activation and case-insensitive username under concurrency', async () => {
    const b = await active(), operator = await b.login('admin'), activation = await invite(b, operator)
    const results = await Promise.all(['Alice', 'Bob'].map(username => call(b.handler, 'account-register', 'POST', { questions, username, password: loginPassword, activationCode: activation.code })))
    expect(results.map(r => r.status).sort()).toEqual([201, 409])
    const many = await invite(b, operator, 5)
    const duplicate = await Promise.all(['Carol', 'cAROl'].map(username => call(b.handler, 'account-register', 'POST', { questions, username, password: loginPassword, activationCode: many.code })))
    expect(duplicate.map(r => r.status).sort()).toEqual([201, 409])
    const list = await (await call(b.handler, 'operator-invites', 'GET', undefined, operator)).json()
    expect(list.invitations.find((i: { id: string }) => i.id === many.id).used).toBe(1)
  })
  it('preserves a committed registration when its storage acknowledgement is lost', async () => {
    const b = await active(), operator = await b.login('admin'), activation = await invite(b, operator)
    const write = b.repo.write.bind(b.repo)
    b.repo.write = async (key, data, expected) => {
      const result = await write(key, data, expected)
      if (key === ACCOUNTS_KEY && result.modified) throw new Error('isolated lost acknowledgement after commit')
      return result
    }
    const result = await call(b.handler, 'account-register', 'POST', { questions, username: 'CommittedUser', password: loginPassword, activationCode: activation.code })
    expect(result.status).toBe(503)
    b.repo.write = write
    const account = await b.login('CommittedUser'), admin = await b.mode(account, loginPassword)
    const archive = await call(b.handler, 'data', 'GET', undefined, admin)
    expect(archive.status).toBe(200)
    expect((await archive.json()).data.programs).toEqual([])
    const list = await (await call(b.handler, 'operator-invites', 'GET', undefined, operator)).json()
    expect(list.invitations.find((i: { id: string }) => i.id === activation.id).used).toBe(1)
  })
  it('rejects an activation that expires during archive preparation without consuming a use', async () => {
    const b = await active(), operator = await b.login('admin'), activation = await invite(b, operator)
    const initial = b.clock(), write = b.repo.write.bind(b.repo)
    b.repo.write = async (key, data, expected) => {
      const result = await write(key, data, expected)
      if (key.startsWith('accounts/') && key.endsWith('/planner-v1')) b.setNow(initial + 24 * 3600_000)
      return result
    }
    const result = await call(b.handler, 'account-register', 'POST', { questions, username: 'ExpiredDuringRegistration', password: loginPassword, activationCode: activation.code })
    expect(result.status).toBe(400)
    b.repo.write = write; b.setNow(initial)
    const list = await (await call(b.handler, 'operator-invites', 'GET', undefined, operator)).json()
    expect(list.invitations.find((i: { id: string }) => i.id === activation.id).used).toBe(0)
    const users = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json()
    expect(users.users).toHaveLength(2)
  })
  it('revokes activation, protects control mutations from viewers, wrong origin and preview environments', async () => {
    const b = await active(), operator = await b.login('admin'), activation = await invite(b, operator), account = await b.login()
    const body = { id: activation.id, revision: activation.revision }
    expect((await call(b.handler, 'operator-revoke', 'POST', body, account)).status).toBe(403)
    expect((await call(b.handler, 'operator-revoke', 'POST', body, operator, context, 'https://wrong.invalid')).status).toBe(403)
    expect((await call(b.handler, 'operator-revoke', 'POST', body, operator, { ...context, production: false })).status).toBe(403)
    expect((await call(b.handler, 'operator-revoke', 'POST', body, operator)).status).toBe(200)
    expect((await call(b.handler, 'account-register', 'POST', { questions, username: 'RevokedUser', password: loginPassword, activationCode: activation.code })).status).toBe(400)
    expect((await call(b.handler, 'save', 'PUT', {}, `${ACCOUNT_COOKIE}=${'a'.repeat(64)}`)).status).toBe(401)
  })
  it('login password changes revoke old account and mode epochs even after signing in again', async () => {
    const b = await active(), account = await b.login(), admin = await b.mode(account)
    const oldMode = admin.split('; ')[1]
    const changed = await call(b.handler, 'account-password', 'POST', { oldPassword: loginPassword, newPassword: adminPassword }, account)
    expect(changed.status).toBe(200)
    const updatedAccount = cookieOf(changed)
    expect((await (await call(b.handler, 'data', 'GET', undefined, `${updatedAccount}; ${oldMode}`)).json()).detailVisibility.restricted).toBe(true)
    expect((await call(b.handler, 'data', 'GET', undefined, admin)).status).toBe(401)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'Kiana', password: loginPassword })).status).toBe(401)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'Kiana', password: adminPassword })).status).toBe(200)
    const current = await b.mode(updatedAccount, adminPassword)
    expect((await call(b.handler, 'data', 'GET', undefined, current)).status).toBe(200)
  })
  it('disabling the mode password never makes full account data anonymously readable', async () => {
    const b = await active(), account = await b.login(), admin = await b.mode(account)
    const status = await (await call(b.handler, 'status', 'GET', undefined, admin)).json()
    expect((await call(b.handler, 'detail-access', 'POST', { revision: status.revision, adminPassword: loginPassword, passwordRequired: false, sharingConfirmed: true }, admin)).status).toBe(200)
    expect((await call(b.handler, 'data')).status).toBe(401)
    expect((await call(b.handler, 'data', 'GET', undefined, account)).status).toBe(200)
    const other = await b.login('test')
    expect((await (await call(b.handler, 'data&accountId=Kiana', 'GET', undefined, other)).json()).detailVisibility.restricted).toBe(true)
  })
})

describe('platform read-only access, deletion and dynamic consent', () => {
  it('cannot edit without user consent, deletes only explicitly confirmed targets and invalidates their sessions', async () => {
    const b = await active(), operator = await b.login('admin'), user = await b.mode(await b.login())
    const list = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json(), kiana = list.users.find((u: { username: string }) => u.username === 'Kiana')
    const snapshot = await (await call(b.handler, `operator-data&accountId=${kiana.id}`, 'GET', undefined, operator)).json()
    expect(snapshot.editable).toBe(false)
    expect((await call(b.handler, 'operator-save', 'PUT', { ...snapshot, accountId: kiana.id }, operator)).status).toBe(403)
    expect((await call(b.handler, 'password', 'POST', { oldPassword: adminPassword, newPassword: loginPassword }, operator)).status).toBe(403)
    expect((await call(b.handler, 'operator-delete', 'POST', { accountId: kiana.id, username: 'test', revision: list.revision }, operator)).status).toBe(409)
    expect((await call(b.handler, 'operator-delete', 'POST', { accountId: 'admin', username: 'admin', revision: list.revision }, operator)).status).toBe(404)
    expect((await call(b.handler, 'operator-delete', 'POST', { accountId: kiana.id, username: 'Kiana', revision: list.revision }, operator)).status).toBe(200)
    expect((await call(b.handler, 'data', 'GET', undefined, user)).status).toBe(401)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'Kiana', password: loginPassword })).status).toBe(401)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'test', password: loginPassword })).status).toBe(200)
  })
  it('keeps code redemption at 60s but grants exactly 15 minutes after redemption, single-use and target/session bound', async () => {
    const b = await active(), operator = await b.login('admin'), otherOperator = await b.login('admin'), account = await b.login(), admin = await b.mode(account)
    expect((await call(b.handler, 'user-code', 'POST', {}, account)).status).toBe(403)
    const generated = await (await call(b.handler, 'user-code', 'POST', {}, admin)).json()
    expect(generated.code).toMatch(/^\d{6}$/)
    expect(generated.expires - generated.serverNow).toBe(60_000)
    const list = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json(), kiana = list.users.find((u: { username: string }) => u.username === 'Kiana'), test = list.users.find((u: { username: string }) => u.username === 'test')
    expect((await call(b.handler, 'operator-authorize', 'POST', { accountId: test.id, code: generated.code }, operator)).status).toBe(403)
    b.setNow(generated.expires - 1000)
    const redeemed = await call(b.handler, 'operator-authorize', 'POST', { accountId: kiana.id, code: generated.code }, operator)
    expect(redeemed.status).toBe(200)
    const grant = await redeemed.json()
    expect(grant.expires - grant.serverNow).toBe(15 * 60_000)
    expect((await call(b.handler, 'operator-authorize', 'POST', { accountId: kiana.id, code: generated.code }, otherOperator)).status).toBe(403)
    const read = await (await call(b.handler, `operator-data&accountId=${kiana.id}`, 'GET', undefined, operator)).json()
    expect(read.editable).toBe(true)
    read.data.programs[0].stages.ps.note = 'consented-edit'
    expect((await call(b.handler, 'operator-save', 'PUT', { ...read, accountId: kiana.id }, otherOperator)).status).toBe(403)
    expect((await call(b.handler, 'operator-save', 'PUT', { ...read, accountId: kiana.id }, operator)).status).toBe(200)
    b.setNow(generated.expires)
    expect((await (await call(b.handler, `operator-data&accountId=${kiana.id}`, 'GET', undefined, operator)).json()).editable).toBe(true)
    b.setNow(grant.expires - 1)
    const fresh = await (await call(b.handler, `operator-data&accountId=${kiana.id}`, 'GET', undefined, operator)).json()
    expect((await call(b.handler, 'operator-save', 'PUT', { ...fresh, accountId: kiana.id }, operator)).status).toBe(200)
    b.setNow(grant.expires)
    expect((await call(b.handler, 'operator-save', 'PUT', { ...read, accountId: kiana.id }, operator)).status).toBe(403)
    expect((await (await call(b.handler, `operator-data&accountId=${kiana.id}`, 'GET', undefined, operator)).json()).editable).toBe(false)
  })
  it('new generation revokes old grants; five wrong codes lock redemption; state remains private', async () => {
    const b = await active(), operator = await b.login('admin'), admin = await b.mode(await b.login())
    const list = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json(), id = list.users[0].id
    const first = await (await call(b.handler, 'user-code', 'POST', {}, admin)).json()
    expect((await call(b.handler, 'operator-authorize', 'POST', { accountId: id, code: first.code }, operator)).status).toBe(200)
    const second = await (await call(b.handler, 'user-code', 'POST', {}, admin)).json()
    expect((await (await call(b.handler, `operator-data&accountId=${id}`, 'GET', undefined, operator)).json()).editable).toBe(false)
    const wrong = second.code === '000000' ? '111111' : '000000'
    for (let n = 0; n < 5; n++) expect((await call(b.handler, 'operator-authorize', 'POST', { accountId: id, code: wrong }, operator)).status).toBe(403)
    expect((await call(b.handler, 'operator-authorize', 'POST', { accountId: id, code: second.code }, operator)).status).toBe(403)
    const data = await (await call(b.handler, 'data', 'GET', undefined, admin)).text()
    expect(data).not.toContain(second.code)
    expect(data).not.toContain('consent')
    const raw = b.repo.entries.get(ACCOUNTS_KEY)!.data as { users: { consent: { hash: string } }[] }
    expect(data).not.toContain(raw.users[0].consent.hash)
  })
  it('account logout revokes both account and current mode sessions; expiration does not permit cookie role forgery', async () => {
    const b = await active(), account = await b.login(), admin = await b.mode(account)
    expect((await call(b.handler, 'account-logout', 'POST', {}, admin)).headers.getSetCookie()).toHaveLength(3)
    expect((await call(b.handler, 'data', 'GET', undefined, admin)).status).toBe(401)
    const operator = await b.login('admin')
    expect((await call(b.handler, 'data', 'GET', undefined, operator.replace(ACCOUNT_COOKIE, COOKIE_NAME))).status).toBe(401)
    b.setNow(b.clock() + 8 * 3600_000)
    expect((await (await call(b.handler, 'account-status', 'GET', undefined, operator)).json()).account).toBeNull()
  })
  it('competing code redemptions have a single winner and expired unredeemed codes fail', async () => {
    const b = await active(), first = await b.login('admin'), second = await b.login('admin'), user = await b.mode(await b.login())
    const list = await (await call(b.handler, 'operator-users', 'GET', undefined, first)).json(), id = list.users[0].id
    const generated = await (await call(b.handler, 'user-code', 'POST', {}, user)).json()
    const results = await Promise.all([first, second].map(operator => call(b.handler, 'operator-authorize', 'POST', { accountId: id, code: generated.code }, operator)))
    expect(results.map(r => r.status).sort()).toEqual([200, 409])
    const renewed = await (await call(b.handler, 'user-code', 'POST', {}, user)).json()
    b.setNow(renewed.expires)
    expect((await call(b.handler, 'operator-authorize', 'POST', { accountId: id, code: renewed.code }, first)).status).toBe(403)
  })
})

describe('public announcements with operator-only CAS mutations', () => {
  const list = async (b: Awaited<ReturnType<typeof active>>, cookie: string) => (await call(b.handler, 'operator-announcements', 'GET', undefined, cookie)).json()
  it('reads an empty public feed without initialization, cookies, database creation or legacy writes', async () => {
    const b = await prepared(), before = structuredClone([...b.repo.entries])
    expect(await (await call(b.handler, 'announcements')).json()).toEqual({ messages: [] })
    expect([...b.repo.entries]).toEqual(before)
    expect((await call(b.handler, 'announcements', 'POST', {})).status).toBe(405)
    expect(await (await call(createAccountHandler(b.repo), 'announcements')).json()).toEqual({ messages: [] })
  })
  it('publishes only explicit public fields, preserves credentials and business documents and never includes announcements in backups', async () => {
    const b = await active(), user = await b.mode(await b.login()), operator = await b.login('admin')
    const controlBefore = structuredClone(b.repo.entries.get(ACCOUNTS_KEY)), original = structuredClone(b.repo.entries.get(PLANNER_KEY))
    const body = { revision: null, confirmed: true, content: '  Public <script>literal</script>\n正文  ', username: 'forged', reminder: 99, createdAt: 'forged' }
    expect((await call(b.handler, 'operator-announcement-send', 'POST', body, operator)).status).toBe(201)
    const feed = await (await call(b.handler, 'announcements')).json()
    expect(feed.messages).toHaveLength(1)
    expect(feed.messages[0]).toEqual({ id: expect.any(String), content: body.content.trim(), reminder: 1, createdAt: new Date(b.clock()).toISOString(), remindedAt: new Date(b.clock()).toISOString() })
    expect(feed.revision).toBeUndefined()
    expect(b.repo.entries.get(ACCOUNTS_KEY)).toEqual(controlBefore); expect(b.repo.entries.get(PLANNER_KEY)).toEqual(original)
    expect(await (await call(b.handler, 'data', 'GET', undefined, user)).text()).not.toContain('Public <script>')
    expect(await (await call(b.handler, 'share-data&publicUser=Kiana')).text()).not.toContain('Public <script>')
    const entry = b.repo.entries.get(ANNOUNCEMENTS_KEY)!, raw = entry.data as { messages: object[] }
    await b.repo.write(ANNOUNCEMENTS_KEY, { ...raw, version: 1, messages: raw.messages.map(m => ({ ...m, credential: 'never-public' })) }, entry.etag)
    expect(await (await call(b.handler, 'announcements')).text()).not.toContain('never-public')
  })
  it('blocks ordinary mode administrators, anonymous/share sessions, source/preview bypasses, wrong methods and non-JSON', async () => {
    const b = await active(), user = await b.mode(await b.login()), operator = await b.login('admin')
    for (const action of ['operator-announcement-send', 'operator-announcement-remind', 'operator-announcement-delete']) {
      const body = { revision: null, confirmed: true, content: 'no', id: '00000000-0000-4000-8000-000000000001' }
      expect((await call(b.handler, action, 'POST', body, user)).status).toBe(403)
      expect((await call(b.handler, action, 'POST', body)).status).toBe(401)
      expect((await call(b.handler, action, 'POST', body, `${SHARE_COOKIE}=${'a'.repeat(64)}`)).status).toBe(401)
      expect((await call(b.handler, action, 'POST', body, operator, context, 'https://wrong.invalid')).status).toBe(403)
      expect((await call(b.handler, action, 'POST', body, operator, { ...context, production: false })).status).toBe(403)
      expect((await call(b.handler, action, 'GET', undefined, operator)).status).toBe(405)
      expect((await b.handler(new Request(`${SITE_ORIGIN}/api/cloud?action=${action}`, { method: 'POST', headers: { origin: SITE_ORIGIN, cookie: operator, 'content-type': 'text/plain' }, body: '{}' }), context)).status).toBe(415)
    }
    expect((await call(b.handler, 'operator-announcements', 'GET', undefined, user)).status).toBe(403)
    expect((await call(b.handler, 'operator-announcements')).status).toBe(401)
    expect(b.repo.entries.has(ANNOUNCEMENTS_KEY)).toBe(false)
  })
  it('requires confirmation and validates content, IDs, reminder limits and malformed storage without overwriting it', async () => {
    const b = await active(), operator = await b.login('admin')
    for (const content of ['', '  ', null, 'x'.repeat(4001)]) expect((await call(b.handler, 'operator-announcement-send', 'POST', { revision: null, confirmed: true, content }, operator)).status).toBe(400)
    expect((await call(b.handler, 'operator-announcement-send', 'POST', { revision: null, content: 'no' }, operator)).status).toBe(400)
    expect((await call(b.handler, 'operator-announcement-send', 'POST', { revision: null, confirmed: true, content: 'valid' }, operator)).status).toBe(201)
    let state = await list(b, operator)
    for (const [id, status] of [['../bad', 400], ['00000000-0000-4000-8000-000000000000', 404]]) expect((await call(b.handler, 'operator-announcement-delete', 'POST', { revision: state.revision, confirmed: true, id }, operator)).status).toBe(status)
    expect((await call(b.handler, 'operator-announcement-delete', 'POST', { revision: state.revision, id: state.messages[0].id }, operator)).status).toBe(400)
    await b.repo.write(ANNOUNCEMENTS_KEY, { version: 1, messages: [{ ...state.messages[0], reminder: Number.MAX_SAFE_INTEGER }] }, state.revision)
    state = await list(b, operator)
    expect((await call(b.handler, 'operator-announcement-remind', 'POST', { revision: state.revision, id: state.messages[0].id, confirmed: true }, operator)).status).toBe(400)
    await b.repo.write(ANNOUNCEMENTS_KEY, { version: 2, messages: [] }, state.revision)
    const broken = structuredClone(b.repo.entries.get(ANNOUNCEMENTS_KEY))
    expect((await call(b.handler, 'announcements')).status).toBe(503)
    expect((await call(b.handler, 'operator-announcement-send', 'POST', { revision: null, confirmed: true, content: 'no-repair' }, operator)).status).toBe(503)
    expect(b.repo.entries.get(ANNOUNCEMENTS_KEY)).toEqual(broken)
  })
  it('keeps reminder identity/content stable, rejects stale mutations and deletes only a confirmed target', async () => {
    const b = await active(), operator = await b.login('admin')
    expect((await call(b.handler, 'operator-announcement-send', 'POST', { revision: null, confirmed: true, content: 'repeat-me' }, operator)).status).toBe(201)
    const state = await list(b, operator), body = { revision: state.revision, confirmed: true, id: state.messages[0].id }
    b.setNow(b.clock() + 1000)
    expect((await call(b.handler, 'operator-announcement-remind', 'POST', body, operator)).status).toBe(200)
    const reminded = await list(b, operator)
    expect(reminded.messages).toEqual([{ ...state.messages[0], reminder: 2, remindedAt: new Date(b.clock()).toISOString() }])
    expect((await call(b.handler, 'operator-announcement-delete', 'POST', body, operator)).status).toBe(409)
    const results = await Promise.all(['operator-announcement-delete', 'operator-announcement-remind'].map(action => call(b.handler, action, 'POST', { ...body, revision: reminded.revision }, operator)))
    expect(results.map(result => result.status).sort()).toEqual([200, 409])
    expect(await (await call(b.handler, 'announcements')).json()).toEqual({ messages: [] })
  })
  it('has one CAS winner for competing publishes, limits total records and rate-limits mutations', async () => {
    const b = await active(), operator = await b.login('admin')
    const results = await Promise.all(['first', 'second'].map(content => call(b.handler, 'operator-announcement-send', 'POST', { content, revision: null, confirmed: true }, operator)))
    expect(results.map(result => result.status).sort()).toEqual([201, 409])
    const state = await list(b, operator)
    const messages = Array.from({ length: 50 }, (_, i) => ({ ...state.messages[0], id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}` }))
    await b.repo.write(ANNOUNCEMENTS_KEY, { version: 1, messages }, state.revision)
    const full = await list(b, operator)
    expect((await call(b.handler, 'operator-announcement-send', 'POST', { content: 'full', revision: full.revision, confirmed: true }, operator)).status).toBe(409)
    let limited = false
    for (let n = 0; n < 21; n++) { const response = await call(b.handler, 'operator-announcement-send', 'POST', { revision: 'stale', content: 'limited', confirmed: true }, operator); if (response.status === 429) { limited = true; break } }
    expect(limited).toBe(true)
    expect((await list(b, operator)).messages).toEqual(messages)
  })
})

const viewingPassword = 'isolated-sharing-viewing-password'
async function sharedReady() {
  const b = await active(), account = await b.login(), admin = await b.mode(account)
  expect((await call(b.handler, 'detail-password', 'POST', { adminPassword: loginPassword, newPassword: viewingPassword }, admin)).status).toBe(200)
  async function shareLogin() {
    const result = await call(b.handler, 'share-login&publicUser=Kiana', 'POST', { password: viewingPassword })
    expect(result.status).toBe(200)
    expect(result.headers.getSetCookie()).toHaveLength(1)
    expect(result.headers.getSetCookie()[0]).toMatch(new RegExp(`^${SHARE_COOKIE}=[a-f0-9]{64};.*HttpOnly; Secure; SameSite=Strict`))
    return cookieOf(result)
  }
  return { ...b, account, admin, shareLogin }
}

describe('account-free, viewer-only sharing', () => {
  it('keeps recommender names and multi-line material fees account-private, validates atomically and restores only to read-only verified sharing', async () => {
    const b = await sharedReady(), other = await b.mode(await b.login('test'))
    const otherBefore = await (await call(b.handler, 'data', 'GET', undefined, other)).json()
    const snapshot = await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()
    const data = structuredClone(snapshot.data), p = data.programs[0]
    p.stages.recommendation.status = '计划推荐人中'
    p.stages.recommendation.recommenders = [{ name: 'private-recommender-phase25', communicated: true, submitted: false }]
    p.stages.ps.materialFees = [{ id: 'private-fee-phase25', kind: 'toefl', paid: true, money: { planned: 30, plannedCurrency: 'USD', actual: 25, actualCurrency: 'USD', exchangeRate: 7 } }]
    expect((await call(b.handler, 'save', 'PUT', { data, revision: snapshot.revision }, b.admin)).status).toBe(200)
    const saved = await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()
    expect(saved.data.programs[0].stages.ps.materialFees).toEqual(p.stages.ps.materialFees)
    const invalid = structuredClone(saved.data); invalid.programs[0].stages.ps.materialFees[0].money.actual = -1
    expect((await call(b.handler, 'save', 'PUT', { data: invalid, revision: saved.revision }, b.admin)).status).toBe(400)
    for (const [action, cookie] of [['data', b.account], ['share-data&publicUser=Kiana', '']]) {
      const hidden = await (await call(b.handler, action, 'GET', undefined, cookie)).json()
      expect(hidden.data.programs[0].stages.ps).not.toHaveProperty('materialFees')
      expect(hidden.data.programs[0].stages.recommendation).not.toHaveProperty('recommenders')
      expect(JSON.stringify(hidden)).not.toContain('private-recommender-phase25')
      expect(JSON.stringify(hidden)).not.toContain('private-fee-phase25')
    }
    expect(await (await call(b.handler, 'data', 'GET', undefined, other)).json()).toEqual(otherBefore)
    const viewer = await b.shareLogin()
    const revealed = await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, viewer)).json()
    expect(revealed.data.programs[0].stages.recommendation.recommenders).toEqual(p.stages.recommendation.recommenders)
    expect(revealed.data.programs[0].stages.ps.materialFees).toEqual(p.stages.ps.materialFees)
    expect((await call(b.handler, 'save', 'PUT', { data, revision: saved.revision }, viewer)).status).toBe(401)
    expect(await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()).toEqual(saved)
  })
  it('keeps simulated rankings private across accounts, including unlocked shares; invalid and stale saves are atomic', async () => {
    const b = await sharedReady(), other = await b.mode(await b.login('test'))
    const read = async (action: string, cookie = '') => { const res = await call(b.handler, action, 'GET', undefined, cookie); expect(res.status).toBe(200); return res.json() }
    const before = await read('data', b.admin), otherBefore = await read('data', other)
    const id = before.data.programs[1].id
    const second = before.data.programs[2].id
    const queue = { id: 'private-q', name: 'private-simulation-only', view: 'map', order: [id, second], nodes: [id, second].map(v => ({ id: v, parent: null, mark: v === id ? 'notAttending' : 'offer' })), groups: [[id, second]], links: [[id, second, { color: 'cyan', bend: [0.28, 0.61] }]] }
    const data = { ...before.data, rankingQueues: [queue] }, body = { data, revision: before.revision }
    expect((await call(b.handler, 'save', 'PUT', body, b.admin)).status).toBe(200)
    const saved = await read('data', b.admin)
    expect(saved.data).toEqual(data); expect(saved.revision).not.toBe(before.revision)
    expect((await call(b.handler, 'save', 'PUT', body, b.admin)).status).toBe(409)
    const invalid = structuredClone(data); invalid.rankingQueues[0].nodes[0].parent = id
    expect((await call(b.handler, 'save', 'PUT', { data: invalid, revision: saved.revision }, b.admin)).status).toBe(400)
    for (const patch of [{ links: [[id, second], [second, id]] }, { links: [[id, 'absent']] }, { links: [[id, second, { color: 'gray' }]] }, { links: [[id, second, { bend: [0.1, 1.01] }]] }, { groups: [[second, id]] }]) {
      expect((await call(b.handler, 'save', 'PUT', { data: { ...data, rankingQueues: [{ ...queue, ...patch }] }, revision: saved.revision }, b.admin)).status).toBe(400)
    }
    const viewer = await b.shareLogin(), operator = await b.login('admin'), users = await read('operator-users', operator)
    for (const [action, cookie] of [['data', b.account], ['share-data&publicUser=Kiana', ''], ['share-data&publicUser=Kiana', viewer], ['share-offers&publicUser=Kiana', viewer], [`operator-data&accountId=${users.users[0].id}`, operator]]) {
      const response = await read(action, cookie); expect(response.data).not.toHaveProperty('rankingQueues'); expect(JSON.stringify(response)).not.toContain(queue.name)
    }
    expect(await read('data', other)).toEqual(otherBefore)
    expect(await read('data', b.admin)).toEqual(saved)
  })
  it('isolates final choices, validates atomically, projects hidden ids and only exposes the exact public Offer crest identity', async () => {
    const b = await sharedReady(), other = await b.mode(await b.login('test'))
    const otherBefore = await (await call(b.handler, 'data', 'GET', undefined, other)).json()
    const snapshot = await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json(), school = schoolsFor(snapshot.data)[0]
    const data = configureSchool(extended(snapshot.data), school.name, { ...school, knowledgeId: 'sgp-nationaluniversityofsingaporenus', nameEn: 'private-school-name-32' })
    data.programs[1].stages.admission.status = 'Offer'
    data.finalDecision = { order: ['program-002', 'program-001'], abandoned: ['program-002'], selectedId: 'program-001' }
    data.waitingSort = 'duration'
    const body = { data, revision: snapshot.revision }
    expect((await call(b.handler, 'save', 'PUT', body)).status).toBe(401)
    expect((await call(b.handler, 'save', 'PUT', body, b.admin, { ...context, production: false })).status).toBe(403)
    expect((await call(b.handler, 'save', 'PUT', body, b.admin, context, 'https://foreign.invalid')).status).toBe(403)
    const result = await call(b.handler, 'save', 'PUT', body, b.admin); expect(result.status).toBe(200)
    const saved = await result.json()
    expect(saved.data.finalDecision).toEqual(data.finalDecision)
    expect((await call(b.handler, 'save', 'PUT', body, b.admin)).status).toBe(409)
    const bad = structuredClone(saved.data); bad.finalDecision.selectedId = 'program-002'
    expect((await call(b.handler, 'save', 'PUT', { data: bad, revision: saved.revision }, b.admin)).status).toBe(400)
    expect(await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()).toEqual({ ...saved, authenticated: true, detailVisibility: { restricted: false, hiddenFields: [] } })
    const hidden = await (await call(b.handler, 'share-data&publicUser=Kiana')).json()
    expect(hidden.data.finalDecision).toEqual({ order: ['visible-2', 'visible-1'], abandoned: ['visible-2'], selectedId: 'visible-1' })
    expect(hidden.data.finalIdentity).toEqual({ programId: 'visible-1', school: school.name, nameZh: data.programs[0].nameZh, nameEn: data.programs[0].nameEn, schoolNameEn: 'private-school-name-32', schoolId: 'sgp-nationaluniversityofsingaporenus' })
    expect(hidden.data.waitingSort).toBe('duration')
    expect(hidden.data.programs[0]).toMatchObject({ school: '—', nameZh: '—', nameEn: '', url: '' })
    const { finalIdentity: _identity, ...ordinary } = hidden.data
    expect(JSON.stringify(ordinary)).not.toMatch(/program-001|private-school-name-32|sgp-nationaluniversityofsingaporenus/)
    expect(() => parseBackup(hidden.data)).toThrow()
    expect((await call(b.handler, 'save', 'PUT', { data: { ...saved.data, finalIdentity: hidden.data.finalIdentity }, revision: saved.revision }, b.admin)).status).toBe(400)
    const safe = await (await call(b.handler, 'share-offers&publicUser=Kiana')).json()
    expect(safe.data.finalDecision).toEqual({ order: [], abandoned: [], selectedId: 'program-001' })
    expect(safe.data.programs[0].offerSchoolId).toBe('sgp-nationaluniversityofsingaporenus')
    expect(safe.data).not.toHaveProperty('schools'); expect(JSON.stringify(safe)).not.toContain('private-school-name-32')
    expect(parseBackup(safe.data, true)).toEqual(safe.data); expect(() => parseBackup(safe.data)).toThrow()
    const viewer = await b.shareLogin()
    expect((await call(b.handler, 'save', 'PUT', saved, viewer)).status).toBe(401)
    expect(await (await call(b.handler, 'data', 'GET', undefined, other)).json()).toEqual(otherBefore)
    const revoked = structuredClone(saved.data); delete revoked.finalDecision.selectedId
    expect((await call(b.handler, 'save', 'PUT', { data: revoked, revision: saved.revision }, b.admin)).status).toBe(200)
    const concealed = await (await call(b.handler, 'share-data&publicUser=Kiana')).json()
    expect(concealed.data.finalIdentity).toBeUndefined()
    expect(JSON.stringify(concealed)).not.toMatch(/program-001|private-school-name-32|sgp-nationaluniversityofsingaporenus/)
  })
  it('isolates optional school metadata per account, conceals it from anonymous shares and restores it only to a verified read-only viewer', async () => {
    const b = await sharedReady(), other = await b.mode(await b.login('test'))
    const otherBefore = await (await call(b.handler, 'data', 'GET', undefined, other)).json()
    const snapshot = await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json(), school = schoolsFor(snapshot.data)[0]
    const metadata = { ...school, nameEn: 'account-private-school-english', otherName: 'account-private-school-native', country: 'DNK', knowledgeId: 'account-private-school-id' }
    const data = configureSchool(extended(snapshot.data), school.name, metadata)
    expect((await call(b.handler, 'save', 'PUT', { data, revision: snapshot.revision }, b.admin)).status).toBe(200)
    const saved = await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()
    for (const [action, cookie] of [['data', b.account], ['share-data&publicUser=Kiana', '']]) {
      const hidden = await (await call(b.handler, action, 'GET', undefined, cookie)).json()
      expect(hidden.data).not.toHaveProperty('schools')
      expect(JSON.stringify(hidden)).not.toContain('account-private-school-')
    }
    expect(await (await call(b.handler, 'data', 'GET', undefined, other)).json()).toEqual(otherBefore)
    expect(await (await call(b.handler, 'share-offers&publicUser=Kiana')).text()).not.toContain('account-private-school-')
    const viewer = await b.shareLogin()
    const revealed = await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, viewer)).json()
    expect(revealed.authenticated).toBe(false)
    expect(revealed.data.schools[0]).toEqual(metadata)
    expect((await call(b.handler, 'save', 'PUT', { data, revision: saved.revision }, viewer)).status).toBe(401)
    expect(await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()).toEqual(saved)
  })
  it('forwards conceal requests for sharing without changing the owner policy or granting account access', async () => {
    const b = await sharedReady(), cookie = await b.shareLogin()
    const before = await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()
    const hidden = await (await call(b.handler, 'share-data&publicUser=Kiana&conceal=true', 'GET', undefined, cookie)).json()
    expect(hidden.detailVisibility.restricted).toBe(true)
    expect(hidden.data.programs.every((p: any) => p.school === '—' && p.nameZh === '—')).toBe(true)
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, cookie)).json()).detailVisibility.restricted).toBe(false)
    expect(await (await call(b.handler, 'data', 'GET', undefined, b.admin)).json()).toEqual(before)
    expect((await call(b.handler, 'data&conceal=true', 'GET', undefined, cookie)).status).toBe(401)
  })
  it('requires the target viewing password, ignores administrator cookies and only exposes safe anonymous offers', async () => {
    const b = await sharedReady()
    const status = await (await call(b.handler, 'share-status&publicUser=Kiana')).json()
    expect(status).toEqual({ initialized: true, detailPasswordSet: true, detailPasswordRequired: true, username: 'Kiana' })
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana')).json()).detailVisibility.restricted).toBe(true)
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, b.admin)).json()).detailVisibility.restricted).toBe(true)
    expect((await call(b.handler, 'share-login&publicUser=Kiana', 'POST', { password: adminPassword })).status).toBe(401)
    expect((await call(b.handler, 'share-login&publicUser=Kiana', 'POST', { password: loginPassword })).status).toBe(401)
    const publicOffers = await call(b.handler, 'share-offers&publicUser=Kiana')
    expect(publicOffers.status).toBe(200)
    expect(await publicOffers.text()).not.toContain('Kiana-private-original')
    const cookie = await b.shareLogin()
    const details = await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, cookie)).json()
    expect(details.authenticated).toBe(false)
    expect(details.data.programs[0].stages.ps.note).toBe('Kiana-private-original')
    expect(JSON.stringify(details)).not.toMatch(/credential|authEpoch|viewerEpoch/)
    expect((await call(b.handler, 'data', 'GET', undefined, cookie)).status).toBe(401)
    expect((await (await call(b.handler, 'data', 'GET', undefined, `${b.account}; ${cookie.replace(SHARE_COOKIE, VIEWER_COOKIE_NAME)}`)).json()).detailVisibility.restricted).toBe(true)
    const normal = cookieOf(await call(b.handler, 'detail-login', 'POST', { password: viewingPassword }, b.account))
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, normal.replace(VIEWER_COOKIE_NAME, SHARE_COOKIE))).json()).detailVisibility.restricted).toBe(true)
    expect((await (await call(b.handler, 'share-data&publicUser=test', 'GET', undefined, cookie)).json()).detailVisibility.restricted).toBe(true)
  })
  it('never permits share write/security routes, wrong methods, cross-origin login or preview login', async () => {
    const b = await sharedReady(), cookie = await b.shareLogin()
    for (const action of ['share-save', 'share-password', 'share-detail-access', 'share-user-code', 'share-operator-save']) {
      expect((await call(b.handler, `${action}&publicUser=Kiana`, 'POST', {}, cookie)).status).toBe(404)
    }
    expect((await call(b.handler, 'share-data&publicUser=Kiana', 'PUT', {}, cookie)).status).toBe(405)
    expect((await call(b.handler, 'share-login&publicUser=Kiana', 'GET')).status).toBe(405)
    expect((await call(b.handler, 'share-login&publicUser=Kiana', 'POST', { password: viewingPassword }, '', context, 'https://wrong.invalid')).status).toBe(403)
    expect((await call(b.handler, 'share-login&publicUser=Kiana', 'POST', { password: viewingPassword }, '', { ...context, production: false })).status).toBe(403)
    expect((await call(b.handler, 'save', 'PUT', {}, cookie)).status).toBe(401)
    expect((await call(b.handler, 'user-code', 'POST', {}, cookie)).status).toBe(401)
    expect((await call(b.handler, 'share-status&publicUser=admin')).status).toBe(404)
    expect((await call(b.handler, 'share-status&publicUser=NoSuchUser')).status).toBe(404)
  })
  it('allows account-free details only with protection off and invalidates old share grants when protection or passwords change', async () => {
    const b = await sharedReady(), cookie = await b.shareLogin()
    let status = await (await call(b.handler, 'status', 'GET', undefined, b.admin)).json()
    expect((await call(b.handler, 'detail-access', 'POST', { revision: status.revision, adminPassword: loginPassword, passwordRequired: false, sharingConfirmed: true }, b.admin)).status).toBe(200)
    expect((await call(b.handler, 'share-data&publicUser=Kiana')).status).toBe(200)
    expect((await call(b.handler, 'data')).status).toBe(401)
    status = await (await call(b.handler, 'status', 'GET', undefined, b.admin)).json()
    expect((await call(b.handler, 'detail-access', 'POST', { revision: status.revision, adminPassword: loginPassword, passwordRequired: true }, b.admin)).status).toBe(200)
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, cookie)).json()).detailVisibility.restricted).toBe(true)
    const renewed = await b.shareLogin()
    expect((await call(b.handler, 'detail-password', 'POST', { adminPassword: loginPassword, newPassword: 'isolated-new-sharing-password' }, b.admin)).status).toBe(200)
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, renewed)).json()).detailVisibility.restricted).toBe(true)
  })
  it('share logout and expiry revoke only sharing; deleted accounts cannot be shared', async () => {
    const b = await sharedReady(), cookie = await b.shareLogin()
    const logout = await call(b.handler, 'share-logout&publicUser=Kiana', 'POST', {}, `${cookie}; ${b.admin}`)
    expect(logout.status).toBe(200)
    expect(logout.headers.getSetCookie()).toHaveLength(1)
    expect(logout.headers.getSetCookie()[0]).toContain(`${SHARE_COOKIE}=;`)
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, cookie)).json()).detailVisibility.restricted).toBe(true)
    expect((await call(b.handler, 'data', 'GET', undefined, b.admin)).status).toBe(200)
    const renewed = await b.shareLogin(), originalTime = b.clock()
    b.setNow(originalTime + 8 * 3600_000)
    expect((await (await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, renewed)).json()).detailVisibility.restricted).toBe(true)
    b.setNow(originalTime)
    const operator = await b.login('admin'), list = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json()
    const user = list.users.find((u: { username: string }) => u.username === 'Kiana')
    expect((await call(b.handler, 'operator-delete', 'POST', { accountId: user.id, username: 'Kiana', revision: list.revision }, operator)).status).toBe(200)
    expect((await call(b.handler, 'share-data&publicUser=Kiana', 'GET', undefined, renewed)).status).toBe(404)
    expect((await call(b.handler, 'share-offers&publicUser=Kiana')).status).toBe(404)
  })
})

describe('private user feedback', () => {
  it('marks legacy feedback resolved and deletes only the confirmed record without changing sender, contents or another message', async () => {
    const b = await active(), user = await b.login(), operator = await b.login('admin')
    for (const content of ['keep-feedback', 'solve-feedback']) expect((await call(b.handler, 'user-feedback', 'POST', { content, resolved: true }, user)).status).toBe(201)
    const inbox = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    const message = inbox.messages[0]
    expect(message.resolved).toBe(false)
    const controlBefore = structuredClone(b.repo.entries.get(ACCOUNTS_KEY))
    expect((await call(b.handler, 'operator-feedback-resolve', 'POST', { id: message.id, revision: inbox.revision }, operator)).status).toBe(200)
    const resolved = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    expect(resolved.messages[0]).toEqual({ ...message, resolved: true })
    expect(resolved.messages[1].resolved).toBe(false)
    expect((await call(b.handler, 'operator-feedback-delete', 'POST', { id: message.id, revision: resolved.revision }, operator)).status).toBe(400)
    expect((await call(b.handler, 'operator-feedback-delete', 'POST', { id: message.id, revision: resolved.revision, confirmed: true }, operator)).status).toBe(200)
    const after = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    expect(after.messages).toEqual([inbox.messages[1]])
    expect(b.repo.entries.get(ACCOUNTS_KEY)).toEqual(controlBefore)
  })
  it('rejects feedback management by ordinary users, anonymous or sharing cookies, bad sources, preview, methods and malformed IDs', async () => {
    const b = await active(), user = await b.mode(await b.login()), operator = await b.login('admin')
    await call(b.handler, 'user-feedback', 'POST', { content: 'protected-feedback' }, user)
    const inbox = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    for (const action of ['operator-feedback-resolve', 'operator-feedback-delete']) {
      const body = { id: inbox.messages[0].id, revision: inbox.revision, confirmed: true }
      expect((await call(b.handler, action, 'POST', body, user)).status).toBe(403)
      expect((await call(b.handler, action, 'POST', body)).status).toBe(401)
      expect((await call(b.handler, action, 'POST', body, `${SHARE_COOKIE}=${'a'.repeat(64)}`)).status).toBe(401)
      expect((await call(b.handler, action, 'POST', body, operator, context, 'https://wrong.invalid')).status).toBe(403)
      expect((await call(b.handler, action, 'POST', body, operator, { ...context, production: false })).status).toBe(403)
      expect((await call(b.handler, action, 'GET', undefined, operator)).status).toBe(405)
      expect((await call(b.handler, action, 'POST', { ...body, id: '../invalid' }, operator)).status).toBe(400)
      expect((await call(b.handler, action, 'POST', { ...body, id: '00000000-0000-0000-0000-000000000000' }, operator)).status).toBe(404)
      expect((await b.handler(new Request(`${SITE_ORIGIN}/api/cloud?action=${action}`, { method: 'POST', headers: { origin: SITE_ORIGIN, cookie: operator, 'content-type': 'text/plain' }, body: '{}' }), context)).status).toBe(415)
    }
    expect((await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()).messages).toEqual(inbox.messages)
  })
  it('uses CAS for competing resolve/delete and preserves new feedback instead of overwriting it with a stale list', async () => {
    const b = await active(), user = await b.login(), operator = await b.login('admin')
    await call(b.handler, 'user-feedback', 'POST', { content: 'first-feedback' }, user)
    let inbox = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    await call(b.handler, 'user-feedback', 'POST', { content: 'concurrent-new-feedback' }, user)
    expect((await call(b.handler, 'operator-feedback-resolve', 'POST', { id: inbox.messages[0].id, revision: inbox.revision }, operator)).status).toBe(409)
    inbox = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    expect(inbox.messages).toHaveLength(2)
    const results = await Promise.all(['operator-feedback-resolve', 'operator-feedback-delete'].map(action => call(b.handler, action, 'POST', { id: inbox.messages[0].id, revision: inbox.revision, confirmed: true }, operator)))
    expect(results.map(r => r.status).sort()).toEqual([200, 409])
    const after = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    expect(after.messages.some((m: { content: string }) => m.content === 'first-feedback')).toBe(true)
  })
  it('derives sender from the account session, preserves concurrent messages and exposes only an admin inbox', async () => {
    const b = await active(), user = await b.login(), other = await b.login('test'), operator = await b.login('admin')
    const results = await Promise.all([user, other].map((cookie, n) => call(b.handler, 'user-feedback', 'POST', { content: `private-feedback-${n}`, username: 'admin', accountId: 'forged' }, cookie)))
    expect(results.map(r => r.status)).toEqual([201, 201])
    const inbox = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    expect(inbox.messages).toHaveLength(2)
    expect(inbox.messages.map((m: { username: string }) => m.username).sort()).toEqual(['Kiana', 'test'])
    expect(inbox.messages[0].createdAt).toBe(new Date(b.clock()).toISOString())
    expect(inbox.next).toBeNull()
    expect(JSON.stringify(inbox)).not.toMatch(/credential|tokenHash|epoch/)
    expect((await call(b.handler, 'operator-feedback', 'GET', undefined, user)).status).toBe(403)
    expect((await call(b.handler, 'operator-feedback')).status).toBe(401)
    expect((await call(b.handler, 'user-feedback', 'POST', { content: 'no' }, operator)).status).toBe(403)
    expect((await call(b.handler, 'user-feedback', 'POST', { content: 'no' })).status).toBe(401)
    const admin = await b.mode(user)
    expect(await (await call(b.handler, 'data', 'GET', undefined, admin)).text()).not.toContain('private-feedback')
    expect(await (await call(b.handler, 'share-offers&publicUser=Kiana')).text()).not.toContain('private-feedback')
    expect((await call(b.handler, 'share-user-feedback&publicUser=Kiana', 'POST', {})).status).toBe(404)
  })
  it('validates input, method, JSON, origin, preview, paging and account-scoped rate limits', async () => {
    const b = await active(), user = await b.login(), operator = await b.login('admin')
    for (const content of ['', '  ', 'x'.repeat(4001), null]) expect((await call(b.handler, 'user-feedback', 'POST', { content }, user)).status).toBe(400)
    expect((await call(b.handler, 'user-feedback', 'GET', undefined, user)).status).toBe(405)
    expect((await call(b.handler, 'user-feedback', 'POST', { content: 'no' }, user, context, 'https://wrong.invalid')).status).toBe(403)
    expect((await call(b.handler, 'user-feedback', 'POST', { content: 'no' }, user, { ...context, production: false })).status).toBe(403)
    expect((await b.handler(new Request(`${SITE_ORIGIN}/api/cloud?action=user-feedback`, { method: 'POST', headers: { origin: SITE_ORIGIN, cookie: user, 'content-type': 'text/plain' }, body: '{}' }), context)).status).toBe(415)
    for (let n = 0; n < 20; n++) expect((await call(b.handler, 'user-feedback', 'POST', { content: `item-${n}` }, user)).status).toBe(201)
    expect((await call(b.handler, 'user-feedback', 'POST', { content: 'limited' }, user)).status).toBe(429)
    const inbox = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    const records = Array.from({ length: 55 }, (_, n) => ({ ...inbox.messages[0], content: `page-${n}` }))
    const entry = b.repo.entries.get('feedback-inbox-v1')!
    await b.repo.write('feedback-inbox-v1', { version: 1, messages: records }, entry.etag)
    const first = await (await call(b.handler, 'operator-feedback', 'GET', undefined, operator)).json()
    expect(first.messages).toHaveLength(50); expect(first.next).toBe(50)
    const last = await (await call(b.handler, 'operator-feedback&offset=50', 'GET', undefined, operator)).json()
    expect(last.messages).toHaveLength(5); expect(last.next).toBeNull()
    expect((await call(b.handler, 'operator-feedback&offset=-1', 'GET', undefined, operator)).status).toBe(400)
  })
})

describe('strong self-service account deletion', () => {
  it('requires username, password and two-phase confirmation; cannot delete admin or target another account', async () => {
    const b = await active(), account = await b.login(), user = await b.mode(account), operator = await b.login('admin')
    const body = { username: 'Kiana', password: loginPassword, confirmed: true }
    expect((await call(b.handler, 'account-delete-intent', 'POST', { ...body, username: 'test' }, account)).status).toBe(400)
    expect((await call(b.handler, 'account-delete-intent', 'POST', { ...body, confirmed: false }, account)).status).toBe(400)
    expect((await call(b.handler, 'account-delete-intent', 'POST', { ...body, password: 'wrong-password' }, account)).status).toBe(401)
    expect((await call(b.handler, 'account-delete', 'POST', { ...body }, account)).status).toBe(403)
    for (const action of ['account-delete-intent', 'account-delete']) expect((await call(b.handler, action, 'POST', { ...body, username: 'admin' }, operator)).status).toBe(403)
    const proof = await (await call(b.handler, 'account-delete-intent', 'POST', body, account)).json()
    // First confirmation alone must not revoke anything.
    expect((await call(b.handler, 'data', 'GET', undefined, user)).status).toBe(200)
    const otherSession = await b.login()
    expect((await call(b.handler, 'account-delete', 'POST', { username: 'Kiana', confirmation: proof.confirmation, confirmed: true }, otherSession)).status).toBe(403)
    const deleted = await call(b.handler, 'account-delete', 'POST', { username: 'Kiana', confirmation: proof.confirmation, confirmed: true, accountId: 'test' }, account)
    expect(deleted.status).toBe(200); expect(await deleted.json()).toEqual({ ok: true, cleanupPending: false })
    expect(deleted.headers.getSetCookie()).toHaveLength(3)
    for (const cookie of [user, otherSession]) expect((await call(b.handler, 'data', 'GET', undefined, cookie)).status).toBe(401)
    expect((await call(b.handler, 'share-status&publicUser=Kiana')).status).toBe(404)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'Kiana', password: loginPassword })).status).toBe(401)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'test', password: loginPassword })).status).toBe(200)
    expect((await call(b.handler, 'account-login', 'POST', { username: 'admin', password: operatorPassword })).status).toBe(200)
  })
  it('expires and replaces deletion challenges, rejects wrong source/preview/method and does not purge before CAS succeeds', async () => {
    const b = await active(), account = await b.login(), body = { username: 'Kiana', password: loginPassword, confirmed: true }
    const first = await (await call(b.handler, 'account-delete-intent', 'POST', body, account)).json()
    const second = await (await call(b.handler, 'account-delete-intent', 'POST', body, account)).json()
    const final = { username: 'Kiana', confirmed: true, confirmation: second.confirmation }
    expect((await call(b.handler, 'account-delete', 'POST', { ...final, confirmation: first.confirmation }, account)).status).toBe(403)
    expect((await call(b.handler, 'account-delete', 'POST', final, account, context, 'https://wrong.invalid')).status).toBe(403)
    expect((await call(b.handler, 'account-delete', 'POST', final, account, { ...context, production: false })).status).toBe(403)
    expect((await call(b.handler, 'account-delete', 'GET', undefined, account)).status).toBe(405)
    b.setNow(b.clock() + 300_000)
    expect((await call(b.handler, 'account-delete', 'POST', final, account)).status).toBe(403)
    const proof = await (await call(b.handler, 'account-delete-intent', 'POST', body, account)).json()
    const write = b.repo.write.bind(b.repo)
    b.repo.write = async (key, data, expected) => key === ACCOUNTS_KEY ? { modified: false } : write(key, data, expected)
    expect((await call(b.handler, 'account-delete', 'POST', { ...final, confirmation: proof.confirmation }, account)).status).toBe(409)
    expect(b.repo.entries.has(PLANNER_KEY)).toBe(true)
    expect((await (await call(b.handler, 'account-status', 'GET', undefined, account)).json()).account.username).toBe('Kiana')
  })
  it('keeps all access revoked when archive cleanup fails and lets admin retry without restoring the account', async () => {
    const b = await active(), account = await b.login(), operator = await b.login('admin')
    const proof = await (await call(b.handler, 'account-delete-intent', 'POST', { username: 'Kiana', password: loginPassword, confirmed: true }, account)).json()
    const remove = b.repo.delete.bind(b.repo)
    b.repo.delete = async key => { if (key === PLANNER_KEY) throw new Error('isolated cleanup failure'); await remove(key) }
    const result = await call(b.handler, 'account-delete', 'POST', { username: 'Kiana', confirmation: proof.confirmation, confirmed: true }, account)
    expect(await result.json()).toEqual({ ok: true, cleanupPending: true })
    expect((await call(b.handler, 'data', 'GET', undefined, account)).status).toBe(401)
    expect((await call(b.handler, 'share-offers&publicUser=Kiana')).status).toBe(404)
    const list = await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json(), kiana = list.users.find((u: { username: string }) => u.username === 'Kiana')
    expect(kiana.cleanupPending).toBe(true)
    b.repo.delete = remove
    expect((await call(b.handler, 'operator-delete', 'POST', { accountId: kiana.id, username: 'Kiana', revision: list.revision }, operator)).status).toBe(200)
    expect(b.repo.entries.has(PLANNER_KEY)).toBe(false)
    expect((await (await call(b.handler, 'operator-users', 'GET', undefined, operator)).json()).users).toHaveLength(1)
  })
  it('reminds only new registrations until they explicitly configure viewing access, surviving a fresh login', async () => {
    const b = await active(), operator = await b.login('admin'), activation = await invite(b, operator)
    const result = await call(b.handler, 'account-register', 'POST', { questions, username: 'NeedsSetup', password: loginPassword, activationCode: activation.code })
    const account = cookieOf(result)
    expect((await (await call(b.handler, 'account-status', 'GET', undefined, account)).json()).account.needsSetup).toBe(true)
    // Existing v1.2 registrations have no newRegistration flag. They must not silently miss first-use setup.
    const entry = b.repo.entries.get(ACCOUNTS_KEY)!, raw = structuredClone(entry.data) as { users: { username: string; newRegistration?: boolean }[] }
    delete raw.users.find(u => u.username === 'NeedsSetup')!.newRegistration
    await b.repo.write(ACCOUNTS_KEY, raw, entry.etag)
    const fresh = await b.login('NeedsSetup'), admin = await b.mode(fresh, loginPassword)
    expect((await (await call(b.handler, 'account-status', 'GET', undefined, fresh)).json()).account.needsSetup).toBe(true)
    expect((await call(b.handler, 'detail-password', 'POST', { adminPassword: loginPassword, newPassword: viewingPassword }, admin)).status).toBe(200)
    expect((await (await call(b.handler, 'account-status', 'GET', undefined, fresh)).json()).account.needsSetup).toBe(false)
    expect((await (await call(b.handler, 'account-status', 'GET', undefined, await b.login())).json()).account.needsSetup).toBe(false)
  })
})
