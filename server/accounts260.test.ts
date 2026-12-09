import { enrolledFixture, questions } from './testing-recovery'
import { beforeAll, describe, expect, it } from 'vitest'
import { ACCOUNTS_KEY, createAccountHandler } from './accounts'
import { createHandler, PLANNER_KEY, SITE_ORIGIN } from './handler'
import { MemoryRepository } from './testing'
import { createInitialData } from '../src/lib/domain'
import { extended } from '../src/lib/customization'
import type { AppData } from '../src/types'

const password = 'isolated-260-password-only', setupToken = 'isolated-260-owner-token-never-production'
const ctx = { production: true, ip: 'capacity-test' }
const options = { enabled: true, setupToken, accountSetupToken: setupToken }
const cookieOf = (r: Response) => r.headers.getSetCookie()[0].split(';')[0]
type Handler = ReturnType<typeof createAccountHandler>
function call(handler: Handler, action: string, body?: unknown, cookie = '', context = ctx, origin = SITE_ORIGIN, method = body === undefined ? 'GET' : action === 'save' || action === 'operator-save' ? 'PUT' : 'POST') {
  return handler(new Request(`${SITE_ORIGIN}/api/cloud?action=${action}`, { method, headers: { origin, cookie, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) }), context)
}
let fixture: MemoryRepository['entries']
beforeAll(async () => {
  const repo = new MemoryRepository()
  expect((await call(createHandler(repo, options), 'bootstrap', { setupToken, password, data: createInitialData(), sharingConfirmed: true })).status).toBe(201)
  expect((await call(createAccountHandler(repo, options), 'account-setup', { setupToken, sourceAdminPassword: password, kianaPassword: password, testPassword: password, operatorPassword: password, copyConfirmed: true })).status).toBe(201)
  await enrolledFixture(repo)
  fixture = structuredClone(repo.entries)
})
function fresh() {
  const repo = new MemoryRepository(); repo.entries = structuredClone(fixture); repo.counter = 100
  let now = Date.parse('2026-11-15T12:00:00Z')
  const handler = createAccountHandler(repo, { ...options, now: () => now })
  const send = (action: string, body?: unknown, cookie = '') => call(handler, action, body, cookie)
  const login = async (username = 'admin') => { const r = await send('account-login', { username, password }); expect(r.status).toBe(200); return cookieOf(r) }
  const direct = async (username = 'Limited') => { const r = await send('account-register-direct', { questions, username, password, plan: 'unlimited' }); expect(r.status).toBe(201); return cookieOf(r) }
  const mode = async (account: string) => { const r = await send('login', { password }, account); expect(r.status).toBe(200); return `${account}; ${cookieOf(r)}` }
  const invite = async (operator: string, maxUses = 1) => { const list = await (await send('operator-invites', undefined, operator)).json(); const r = await send('operator-invite', { revision: list.revision, hours: 1, maxUses }, operator); expect(r.status).toBe(201); return r.json() }
  return { repo, handler, send, login, direct, mode, invite, clock: () => now, advance: (ms: number) => { now += ms } }
}
function plan(schools: number, programs: number, catalog = true): AppData {
  const data = extended(createInitialData()), template = data.programs[0]
  data.programs = Array.from({ length: programs }, (_, i) => ({ ...structuredClone(template), id: `custom-${i + 1}`, serial: i + 1, school: `School ${i % schools}`, schoolCode: `S${i % schools}` }))
  if (catalog) data.schools = Array.from({ length: schools }, (_, i) => ({ name: `School ${i}`, code: `S${i}` }))
  return data
}

describe('2.6.0 direct registration and existing activation capacity', () => {
  it('starts empty, rejects reserved usernames and server-side forged plan, and preserves existing unlimited accounts', async () => {
    const b = fresh(), before = structuredClone(b.repo.entries.get(PLANNER_KEY)), account = await b.direct()
    const status = await (await b.send('account-status', undefined, account)).json()
    expect(status.account).toMatchObject({ username: 'Limited', plan: 'limited', needsSetup: true })
    expect((await (await b.send('data', undefined, await b.mode(account))).json()).data.programs).toEqual([])
    for (const username of ['admin', 'Kiana', 'TEST', 'limited']) expect((await b.send('account-register-direct', { questions, username, password })).status).toBe(400)
    expect((await (await b.send('account-status', undefined, await b.login('Kiana'))).json()).account.plan).toBe('unlimited')
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(before)
  })
  it('accepts exactly 5 schools and 15 programs; rejects catalog, inferred, forged metadata and import bypasses atomically', async () => {
    const b = fresh(), account = await b.direct(), admin = await b.mode(account)
    let snapshot = await (await b.send('data', undefined, admin)).json()
    expect((await b.send('save', { revision: snapshot.revision, data: plan(5, 15) }, admin)).status).toBe(200)
    snapshot = await (await b.send('data', undefined, admin)).json()
    for (const data of [plan(6, 1), plan(1, 16), plan(6, 6, false), createInitialData()]) {
      const r = await b.send('save', { revision: snapshot.revision, data, plan: 'unlimited', accountId: 'forged' }, admin)
      expect(r.status).toBe(403); expect((await r.json()).error).toContain('反馈与充电')
      expect(await (await b.send('data', undefined, admin)).json()).toEqual(snapshot)
    }
    expect((await b.send('save', { revision: snapshot.revision, data: plan(1, 1) }, admin)).status).toBe(200)
    expect((await b.send('save', { revision: snapshot.revision, data: plan(5, 15) }, admin)).status).toBe(409)
  })
  it('upgrades with the SAME admin activation, consumes one use, leaves archive/password/times untouched and survives a new handler', async () => {
    const b = fresh(), account = await b.direct(), operator = await b.login(), activation = await b.invite(operator, 2)
    const control = await b.repo.read(ACCOUNTS_KEY), id = (control!.data as { users: { username: string; archiveKey: string }[] }).users.find(u => u.username === 'Limited')!.archiveKey
    const before = structuredClone(b.repo.entries.get(id))
    expect((await b.send('account-upgrade', { activationCode: ` ${activation.code} ` }, account)).status).toBe(200)
    expect((await b.send('account-upgrade', { activationCode: activation.code }, account)).status).toBe(200)
    expect(b.repo.entries.get(id)).toEqual(before)
    const second = createAccountHandler(b.repo, { ...options, now: b.clock })
    expect((await (await call(second, 'account-status', undefined, account)).json()).account.plan).toBe('unlimited')
    const reg = await b.send('account-register', { questions, username: 'Invited', password, activationCode: activation.code }); expect(reg.status).toBe(201)
    expect((await (await b.send('account-status', undefined, cookieOf(reg))).json()).account.plan).toBe('unlimited')
    expect((await (await b.send('operator-invites', undefined, operator)).json()).invitations[0].used).toBe(2)
    const admin = await b.mode(account), snapshot = await (await b.send('data', undefined, admin)).json()
    expect((await b.send('save', { revision: snapshot.revision, data: plan(6, 16) }, admin)).status).toBe(200)
  })
  it('rejects wrong, revoked and expired codes without upgrading or spending uses', async () => {
    const b = fresh(), account = await b.direct(), operator = await b.login(), revoked = await b.invite(operator)
    expect((await b.send('operator-revoke', { id: revoked.id, revision: revoked.revision }, operator)).status).toBe(200)
    const expired = await b.invite(operator); b.advance(3600_000)
    for (const activationCode of ['invalid', revoked.code, expired.code]) expect((await b.send('account-upgrade', { activationCode }, account)).status).toBe(400)
    expect((await (await b.send('account-status', undefined, account)).json()).account.plan).toBe('limited')
    expect((await (await b.send('operator-invites', undefined, operator)).json()).invitations.every((i: { used: number }) => i.used === 0)).toBe(true)
  })
  it('races registration against expansion for one last use without overspending', async () => {
    const b = fresh(), account = await b.direct(), operator = await b.login(), activation = await b.invite(operator)
    const results = await Promise.all([b.send('account-upgrade', { activationCode: activation.code }, account), b.send('account-register', { questions, username: 'Competing', password, activationCode: activation.code })])
    expect(results.filter(r => r.ok)).toHaveLength(1)
    expect(results.filter(r => r.status === 409 || r.status === 400)).toHaveLength(1)
    expect((await (await b.send('operator-invites', undefined, operator)).json()).invitations[0].used).toBe(1)
  })
  it('keeps committed expansion after a lost acknowledgement and does not spend again on retry', async () => {
    const b = fresh(), account = await b.direct(), operator = await b.login(), activation = await b.invite(operator, 2), write = b.repo.write.bind(b.repo)
    b.repo.write = async (key, data, expected) => { const r = await write(key, data, expected); if (key === ACCOUNTS_KEY && r.modified) throw new Error('lost acknowledgement'); return r }
    expect((await b.send('account-upgrade', { activationCode: activation.code }, account)).status).toBe(503)
    b.repo.write = write
    expect((await b.send('account-upgrade', { activationCode: activation.code }, account)).status).toBe(200)
    expect((await (await b.send('operator-invites', undefined, operator)).json()).invitations[0].used).toBe(1)
  })
  it('enforces capacity during consented platform editing too', async () => {
    const b = fresh(), account = await b.direct(), admin = await b.mode(account), operator = await b.login()
    const accountId = (await (await b.send('account-status', undefined, account)).json()).account.id
    const { code } = await (await b.send('user-code', {}, admin)).json()
    expect((await b.send('operator-authorize', { accountId, code }, operator)).status).toBe(200)
    const snapshot = await (await b.send(`operator-data&accountId=${accountId}`, undefined, operator)).json()
    expect((await b.send('operator-save', { accountId, revision: snapshot.revision, data: plan(6, 16) }, operator)).status).toBe(403)
    expect((await (await b.send(`operator-data&accountId=${accountId}`, undefined, operator)).json()).data).toEqual(snapshot.data)
  })
})

describe('2.6.0 fixed test experience principal', () => {
  it('keeps candidate directories and legacy missing details behind the original notes protection during passwordless experience', async () => {
    const b = fresh(), admin = await b.mode(await b.login('test')), data = plan(1, 1)
    data.customization!.recommendationItems = ['private-candidate-260']; data.customization!.materialItems = ['private-material-260']
    data.programs[0].stages.recommendation.missing = ['private-candidate-260']; data.programs[0].stages.ps.missing = ['private-material-260']
    data.programs[0].stages.recommendation.recommenders = [{ name: 'private-candidate-260', communicated: true, submitted: false }]
    const snapshot = await (await b.send('data', undefined, admin)).json()
    expect((await b.send('save', { revision: snapshot.revision, data }, admin)).status).toBe(200)
    expect((await b.send('detail-password', { adminPassword: password, newPassword: 'private-view-password-260' }, admin)).status).toBe(200)
    const status = await (await b.send('status', undefined, admin)).json()
    expect((await b.send('detail-access', { adminPassword: password, passwordRequired: true, hiddenFields: ['notes'], revision: status.revision }, admin)).status).toBe(200)
    const before = await (await b.send('data', undefined, admin)).json()
    const demo = cookieOf(await b.send('account-experience', {}, admin))
    const projected = await (await b.send('data', undefined, demo)).json(), text = JSON.stringify(projected)
    expect(projected.detailVisibility).toEqual({ restricted: true, hiddenFields: ['notes'] })
    expect(text).not.toContain('private-candidate-260'); expect(text).not.toContain('private-material-260')
    expect(projected.data.programs[0].school).toBe('School 0')
    const unlock = await b.send('detail-login', { password: 'private-view-password-260' }, demo)
    expect(unlock.status).toBe(200)
    const verified = await (await b.send('data', undefined, `${demo}; ${cookieOf(unlock)}`)).json()
    expect(verified.data).toEqual(before.data)
    expect((await (await b.send('data', undefined, await b.mode(demo))).json()).data).toEqual(before.data)
  })
  it('never targets another user or grants admin, clears previous modes and still requires the original management password', async () => {
    const b = fresh(), old = await b.mode(await b.login('test')), before = structuredClone(await b.repo.read(ACCOUNTS_KEY))
    const r = await b.send('account-experience', { username: 'admin', accountId: 'forged', role: 'operator' }, old)
    expect(r.status).toBe(200); expect(r.headers.getSetCookie().filter(c => c.includes('Max-Age=0'))).toHaveLength(2)
    const account = cookieOf(r)
    expect((await (await b.send('account-status', undefined, account)).json()).account).toMatchObject({ username: 'test', role: 'user', experience: true })
    expect((await (await b.send('status', undefined, `${account}; ${old.split('; ')[1]}`)).json()).authenticated).toBe(false)
    expect((await b.send('save', { data: plan(1, 1) }, account)).status).toBe(401)
    expect((await b.send('login', { password: 'incorrect-password' }, account)).status).toBe(401)
    const admin = await b.mode(account); expect((await (await b.send('status', undefined, admin)).json()).authenticated).toBe(true)
    for (const action of ['account-password', 'account-delete-intent', 'account-delete', 'user-code', 'account-upgrade', 'user-feedback', 'user-news-submit']) expect((await b.send(action, {}, admin)).status).toBe(403)
    expect((await b.send('operator-users', undefined, account)).status).toBe(403)
    expect(await b.repo.read(ACCOUNTS_KEY)).toEqual(before)
    expect((await b.send('account-logout', {}, account)).status).toBe(200)
    expect((await b.send('data', undefined, account)).status).toBe(401)
  })
  it('retains same-origin, method, preview, JSON and account-availability boundaries for all new endpoints', async () => {
    const b = fresh(), account = await b.direct()
    for (const action of ['account-experience', 'account-register-direct', 'account-upgrade']) {
      expect((await b.send(action)).status).toBe(405)
      expect((await call(b.handler, action, {}, '', { ...ctx, production: false })).status).toBe(403)
      expect((await call(b.handler, action, {}, '', ctx, 'https://foreign.invalid')).status).toBe(403)
      expect((await b.handler(new Request(`${SITE_ORIGIN}/api/cloud?action=${action}`, { method: 'POST', headers: { origin: SITE_ORIGIN, cookie: account }, body: '{}' }), ctx)).status).toBe(415)
    }
    const current = await b.repo.read(ACCOUNTS_KEY), raw = current!.data as { users: { normalized: string; deleted: boolean }[] }
    raw.users.find(u => u.normalized === 'test')!.deleted = true
    await b.repo.write(ACCOUNTS_KEY, raw, current!.etag)
    expect((await b.send('account-experience', {})).status).toBe(503)
    expect(((await b.repo.read(ACCOUNTS_KEY))!.data as typeof raw).users.find(u => u.normalized === 'test')!.deleted).toBe(true)
  })
})
