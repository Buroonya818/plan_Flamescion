import { beforeAll, describe, expect, it } from 'vitest'
import { ACCOUNTS_KEY, createAccountHandler } from './accounts'
import { makeCredential, PLANNER_KEY, SITE_ORIGIN, type Document } from './handler'
import { MemoryRepository } from './testing'
import { questions } from './testing-recovery'
import { LEGACY_COLLISION } from '../src/lib/securityQuestions'

const password = 'isolated-account-280', oldMode = 'isolated-archive-280', viewer = 'isolated-readonly-280', next = 'isolated-replaced-280'
const options = { enabled:true, allowEmptySetup:true, accountSetupToken:'isolated-development-owner-token-280-only' }
let fixture: MemoryRepository['entries']
function isolated() {
  const repo = new MemoryRepository(); if (fixture) repo.entries = structuredClone(fixture); repo.counter = 100
  let now = Date.UTC(2026,11,9)
  const handler = createAccountHandler(repo,{ ...options, now: () => now })
  const send = (action:string, body?:unknown, cookie='', ip='isolated', origin=SITE_ORIGIN, production=true) => handler(new Request(`${SITE_ORIGIN}/api/cloud?action=${action}`, { method:body === undefined ? 'GET':'POST', headers:{ origin,cookie,'content-type':'application/json' },body: body === undefined ? undefined : JSON.stringify(body) }),{ ip,production })
  const cookie = async (r: Promise<Response>, status=200) => { const res = await r; expect(res.status).toBe(status); return res.headers.getSetCookie()[0].split(';')[0] }
  const login = (username:string, pass=password) => cookie(send('account-login',{username,password:pass}))
  const enroll = (account:string) => cookie(send('account-security-setup',{password,questions},account))
  const register = (username='Student') => cookie(send('account-register-direct',{ username,password,questions }),201)
  const lookup = async (username:string) => { const res = await send('account-recovery-questions',{username}); expect(res.status).toBe(200); return res.json() as Promise<{ challenge:string; questions:string[] }> }
  return { repo,send,cookie,login,enroll,register,lookup, tick: (delta:number) => { now+=delta } }
}
beforeAll(async () => {
  const b=isolated(); expect((await b.send('account-setup',{ setupToken:options.accountSetupToken,sourceAdminPassword:oldMode,kianaPassword:password,testPassword:password,operatorPassword:password,copyConfirmed:true })).status).toBe(201)
  fixture=structuredClone(b.repo.entries)
})

describe('2.8.0 recovery and credential authority', () => {
  it.each(['Kiana','test','admin'])('gates legacy %s until password-confirmed enrollment, invalidates earlier sessions and leaves archives alone', async username => {
    const b=isolated(), archive=await b.repo.read(PLANNER_KEY), pending=await b.login(username)
    expect((await (await b.send('account-status',undefined,pending)).json()).account.needsRecovery).toBe(true)
    const action=username==='admin'?'operator-users':'data'; expect((await b.send(action,undefined,pending)).status).toBe(403)
    expect((await b.send('account-security-setup',{password:oldMode,questions},pending)).status).toBe(401)
    const session=await b.enroll(pending)
    expect((await b.send(action,undefined,pending)).status).toBe(401); expect((await b.send(action,undefined,session)).status).toBe(200)
    expect((await b.send('account-security-setup',{password,questions},session)).status).toBe(409)
    if (username!=='admin') { expect((await b.send('login',{password:oldMode},session)).status).toBe(401); expect((await b.send('login',{password},session)).status).toBe(200) }
    expect(await b.repo.read(PLANNER_KEY)).toEqual(archive)
    expect((await (await b.send('account-status',undefined,await b.login(username))).json()).account.needsRecovery).toBe(false)
  })
  it('keeps anonymous experience read-only during migration and never lets it enroll', async () => {
    const b=isolated(), guest=await b.cookie(b.send('account-experience',{})); expect((await b.send('data',undefined,guest)).status).toBe(200)
    expect((await b.send('login',{password},guest)).status).toBe(403)
    expect((await b.send('account-security-setup',{password,questions},guest)).status).toBe(403)
    expect((await b.lookup('test')).questions).not.toEqual(questions.map(q=>q.question))
  })
  it('handles a legacy login/viewer collision without granting a viewer ownership or changing the viewer password', async () => {
    const b=isolated(), entry=(await b.repo.read(PLANNER_KEY))!
    await b.repo.write(PLANNER_KEY,{ ...entry.data as Document,viewerCredential:await makeCredential(password),viewerEpoch:'isolated-viewer-epoch' },entry.etag)
    const original=await b.repo.read(PLANNER_KEY), pending=await b.login('Kiana'), body={password,questions,newPassword:next}
    expect((await (await b.send('account-security-setup',body,pending)).json()).error).toBe(LEGACY_COLLISION)
    const account=await b.cookie(b.send('account-security-setup',{...body,legacyAdminPassword:oldMode},pending))
    expect((await b.send('login',{password},account)).status).toBe(401); expect((await b.send('detail-login',{password},account)).status).toBe(200)
    expect((await b.send('login',{password:next},account)).status).toBe(200); expect(await b.repo.read(PLANNER_KEY)).toEqual(original)
  })
  it('requires exactly three different bounded nonempty prompts and answers before either registration consumes anything', async () => {
    const b=isolated(), operator=await b.enroll(await b.login('admin')), invites=await (await b.send('operator-invites',undefined,operator)).json()
    const {code}=await (await b.send('operator-invite',{revision:invites.revision},operator)).json(), before=await b.repo.read(ACCOUNTS_KEY)
    for (const action of ['account-register','account-register-direct']) for (const bad of [undefined,[],questions.slice(0,2),[...questions,questions[0]], [questions[0],questions[1],questions[1]], [questions[0],questions[1],{question:'custom',answer:'   '}], [questions[0],questions[1],{question:'x'.repeat(121),answer:'private'}]]) {
      expect((await b.send(action,{ username:'Candidate',password,activationCode:code,questions:bad })).status).toBe(400)
    }
    expect(await b.repo.read(ACCOUNTS_KEY)).toEqual(before)
  })
  it.each([0,1,2])('accepts only the answer to selected question %i; keeps private data and viewing access intact', async index => {
    const b=isolated(), account=await b.register(), mode=await b.cookie(b.send('login',{password},account)), admin=account+'; '+mode
    expect((await b.send('detail-password',{adminPassword:password,newPassword:viewer},admin)).status).toBe(200)
    const before=await (await b.send('data',undefined,admin)).json(), lookup=await b.lookup('sTudent')
    expect(lookup.questions).toEqual(questions.map(q=>q.question)); expect(Object.keys(lookup).sort()).toEqual(['challenge','questions'])
    const ctrl=await b.repo.read(ACCOUNTS_KEY); expect(JSON.stringify(ctrl)).not.toContain('Fixture answer'); expect(new Set((ctrl!.data as {users:{recovery?:{verifier:{salt:string}}[]}[]}).users.at(-1)!.recovery!.map(q=>q.verifier.salt)).size).toBe(3)
    const body={username:'Student',challenge:lookup.challenge,index,answer:questions[index].answer.toUpperCase(),newPassword:next}
    expect((await b.send('account-recovery-reset',{...body,answer:questions[(index+1)%3].answer})).status).toBe(401)
    expect((await b.send('account-recovery-reset',{...body,newPassword:viewer})).status).toBe(400)
    const result=await b.send('account-recovery-reset',body); expect(result.status).toBe(200); expect(result.headers.getSetCookie()).toHaveLength(0)
    expect((await b.send('account-recovery-reset',{...body,newPassword:password})).status).toBe(401)
    expect((await b.send('data',undefined,admin)).status).toBe(401); expect((await b.send('account-login',{username:'Student',password})).status).toBe(401)
    const fresh=await b.login('Student',next); expect((await b.send('login',{password},fresh)).status).toBe(401)
    const after=await (await b.send('data',undefined,fresh+'; '+await b.cookie(b.send('login',{password:next},fresh)))).json(); expect(after).toEqual(before)
    for(const s of [JSON.stringify(after),JSON.stringify((await (await b.send('account-status',undefined,fresh)).json())),await (await b.send('share-data&publicUser=Student')).text()]) expect(s).not.toMatch(/Fixture prompt|verifier|Fixture answer/)
    expect((await b.send('share-login&publicUser=Student',{password:next})).status).toBe(401); expect((await b.send('share-login&publicUser=Student',{password:viewer})).status).toBe(200)
  })
  it('rejects wrong-account, expired, duplicate and unknown-account challenges and throttles across sources', async () => {
    const b=isolated(); await b.register(); await b.register('Different')
    const challenge=(await b.lookup('Student')).challenge, body={username:'Different',challenge,index:0,answer:questions[0].answer,newPassword:next}
    expect((await b.send('account-recovery-reset',body)).status).toBe(401); b.tick(600001)
    expect((await b.send('account-recovery-reset',{...body,username:'Student'})).status).toBe(401)
    const missing=await b.lookup('Missing'); expect(missing.questions).toHaveLength(3)
    for(let n=0;n<6;n++) expect((await b.send('account-recovery-reset',{...body,username:'Missing',challenge:missing.challenge},'',`source-${n}`)).status).toBe(n===5?429:401)
    const current={...body,username:'Student',challenge:(await b.lookup('Student')).challenge}
    expect((await Promise.all([b.send('account-recovery-reset',current),b.send('account-recovery-reset',current)])).map(r=>r.status).sort()).toEqual([200,409])
  })
  it('resets the enrolled platform login without changing a user account or granting a session', async () => {
    const b=isolated(), session=await b.enroll(await b.login('admin')), before=await b.repo.read(PLANNER_KEY)
    const result=await b.send('account-recovery-reset',{username:'admin',challenge:(await b.lookup('admin')).challenge,index:1,answer:questions[1].answer,newPassword:next})
    expect(result.status).toBe(200); expect(result.headers.getSetCookie()).toEqual([])
    expect((await b.send('operator-users',undefined,session)).status).toBe(401)
    expect((await b.send('operator-users',undefined,await b.login('admin',next))).status).toBe(200)
    expect((await b.send('account-login',{username:'Kiana',password:next})).status).toBe(401); expect(await b.repo.read(PLANNER_KEY)).toEqual(before)
  })
  it('prevents concurrent login and viewer changes from converging on the same password', async () => {
    const b=isolated(), account=await b.register(), admin=account+'; '+await b.cookie(b.send('login',{password},account))
    const results=await Promise.all([b.send('detail-password',{adminPassword:password,newPassword:next},admin),b.send('account-password',{oldPassword:password,newPassword:next},account)])
    expect(results.filter(r=>r.ok)).toHaveLength(1)
    expect([401,409]).toContain(results.find(r=>!r.ok)!.status) // revoked account session or stale control CAS
    const active=await b.login('Student',results[1].ok ? next : password)
    expect((await b.send('login',{password:next},active)).ok).toBe(results[1].ok)
    expect((await b.send('share-login&publicUser=Student',{password:next})).ok).toBe(results[0].ok)
  })
  it('preserves POST, origin and preview protections and requires a password-backed account for enrollment', async () => {
    const b=isolated()
    for (const action of ['account-recovery-questions','account-recovery-reset','account-security-setup']) {
      expect((await b.send(action)).status).toBe(405); expect((await b.send(action,{},'','ip','https://other.invalid')).status).toBe(403); expect((await b.send(action,{},'','ip',SITE_ORIGIN,false)).status).toBe(403)
    }
    expect((await b.send('account-security-setup',{password,questions})).status).toBe(401)
  })
})
