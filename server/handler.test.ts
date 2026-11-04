import { describe, expect, it } from 'vitest'
import { COOKIE_NAME, VIEWER_COOKIE_NAME, createHandler, PLANNER_KEY, SITE_ORIGIN } from './handler'
import { MemoryRepository } from './testing'
import { createInitialData } from '../src/lib/domain'
import { createCredential } from '../src/lib/auth'
import { extended } from '../src/lib/customization'
import { parseBackup } from '../src/lib/domain'
import { selectWaiting } from '../src/lib/waiting'
import { configureMaterials, configureRecommendations } from '../src/lib/recommendations'
import { LEGACY_APPLICATION_OPTIONS, LEGACY_PS_OPTIONS } from '../src/data/stages'
import { SENSITIVE_FIELDS } from '../src/lib/detailAccess'
import { configureSchool, schoolsFor } from '../src/lib/programConfiguration'

const token = 'test-initialization-token-not-production-00001'
const password = 'test-shared-password'
const context = { ip: 'test-ip', production: true }
type Handler = ReturnType<typeof createHandler>
function call(handler: Handler, action: string, method = 'GET', body?: unknown, cookie = '', extraHeaders: Record<string, string> = {}, ctx = context) {
  return handler(new Request(`${SITE_ORIGIN}/api/cloud?action=${action}`, { method, headers: { origin: SITE_ORIGIN, 'content-type': 'application/json', cookie, ...extraHeaders }, body: body === undefined ? undefined : JSON.stringify(body) }), ctx)
}
async function initialized() {
  const repo = new MemoryRepository()
  let now = Date.parse('2026-10-25T00:00:00.000Z')
  const handler = createHandler(repo, { setupToken: token, now: () => now })
  const data = createInitialData('custom')
  data.pinnedIds = ['program-022']
  data.programs[21].stages.admission.status = 'Offer'
  data.programs[21].stages.admission.note = 'private note not for offers API'
  data.programs[0].stages.fee.money!.planned = 1234.56
  const credential = await createCredential(password)
  const response = await call(handler, 'bootstrap', 'POST', { setupToken: token, credential, data, publicReadConfirmed: true })
  expect(response.status).toBe(201)
  const cookie = response.headers.get('set-cookie')!.split(';')[0]
  const snapshot = await response.json()
  return { repo, handler, cookie, credential, snapshot, setNow: (value: number) => { now = value } }
}

describe('云端初始化与公开读取', () => {
  it('round-trips optional university metadata and new currencies, rejects invalid writes atomically and removes the entire private catalog', async () => {
    const b = await initialized(), school = schoolsFor(b.snapshot.data)[0]
    const metadata = { ...school, nameEn: 'private-school-english', otherName: 'private-school-native', country: 'CAN', knowledgeId: 'private-school-identity' }
    const data = configureSchool(extended(b.snapshot.data), school.name, metadata)
    data.programs[0].stages.fee.money!.plannedCurrency = 'CAD'
    expect((await call(b.handler, 'save', 'PUT', { data, revision: b.snapshot.revision }, b.cookie)).status).toBe(200)
    const saved = await (await call(b.handler, 'data', 'GET', undefined, b.cookie)).json()
    expect(saved.data.schools[0]).toEqual(metadata)
    expect(saved.data.programs[0].stages.fee.money.plannedCurrency).toBe('CAD')
    expect(saved.data.programs.map((p: any) => p.stages.deposit)).toEqual(b.snapshot.data.programs.map((p: any) => p.stages.deposit))
    const hidden = await (await call(b.handler, 'data')).json()
    expect(hidden.data).not.toHaveProperty('schools')
    expect(JSON.stringify(hidden)).not.toContain('private-school-')
    expect(await (await call(b.handler, 'offers')).text()).not.toContain('private-school-')
    for (const patch of [{ country: 'XXX' }, { otherName: 123 }, { knowledgeId: '../bad' }]) {
      const invalid = structuredClone(saved.data); Object.assign(invalid.schools[0], patch)
      expect((await call(b.handler, 'save', 'PUT', { data: invalid, revision: saved.revision }, b.cookie)).status).toBe(400)
      expect(await (await call(b.handler, 'data', 'GET', undefined, b.cookie)).json()).toEqual(saved)
    }
  })
  it('upgrades legacy privacy once without rewriting archives, revokes old viewing grants and independently protects notes/preparation', async () => {
    const b = await initialized()
    expect((await call(b.handler, 'detail-password', 'POST', { adminPassword: password, newPassword: 'private-view-password' }, b.cookie)).status).toBe(200)
    const login = await call(b.handler, 'detail-login', 'POST', { password: 'private-view-password' })
    const oldViewer = login.headers.get('set-cookie')!.split(';')[0]
    for (const entry of b.repo.entries.values()) { const raw = entry.data as Record<string, unknown>; if (raw.role === 'detail') delete raw.detailPolicyVersion }
    const entry = b.repo.entries.get(PLANNER_KEY)!, raw = entry.data as Record<string, unknown>
    delete raw.detailPolicyVersion; raw.hiddenFields = ['program']
    const data = raw.data as ReturnType<typeof createInitialData>
    data.preparation = { items: { passport: { status: 'ready', date: '', note: 'sensitive-material-note' } }, selectedExams: ['ielts', 'gmat-focus'], exams: [{ id: 'one', type: 'ielts', variant: 'ielts', date: '2026-01-01', resultDate: '', scores: { total: 7.5 }, note: 'sensitive-exam-note' }, { id: 'two', type: 'gmat-focus', variant: 'gmat-focus', date: '2026-01-02', resultDate: '', scores: { total: 705, 'total-percentile': 99.87, 'di-percentile': 98.76 }, note: '' }] }
    const before = structuredClone(entry)
    const read = await (await call(b.handler, 'data', 'GET', undefined, oldViewer)).json()
    expect(read.detailVisibility).toEqual({ restricted: true, hiddenFields: [...SENSITIVE_FIELDS] })
    expect(read.data).not.toHaveProperty('preparation')
    expect(JSON.stringify(read)).not.toContain('99.87')
    expect(read.data.programs[21].stages.admission.note).toBe('')
    expect((await (await call(b.handler, 'data', 'GET', undefined, b.cookie)).json()).data).toEqual(data)
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(before)
    const renewed = await call(b.handler, 'detail-login', 'POST', { password: 'private-view-password' })
    expect((await (await call(b.handler, 'data', 'GET', undefined, renewed.headers.get('set-cookie')!.split(';')[0])).json()).data).toEqual(data)
    raw.detailPasswordRequired = false
    expect((await (await call(b.handler, 'data')).json()).data).toEqual(data)
    raw.detailPasswordRequired = true
    const status = await (await call(b.handler, 'status', 'GET', undefined, b.cookie)).json()
    expect((await call(b.handler, 'detail-access', 'POST', { adminPassword: password, passwordRequired: true, hiddenFields: ['notes'], revision: status.revision }, b.cookie)).status).toBe(200)
    const after = await (await call(b.handler, 'data')).json()
    expect(after.detailVisibility.hiddenFields).toEqual(['notes'])
    expect(after.data.preparation.exams[0].scores.total).toBe(7.5)
    expect(after.data.preparation.exams[1].scores).toEqual(data.preparation.exams[1].scores)
    expect(after.data.preparation.exams[0].note).toBe('')
    expect(after.data.preparation.items.passport.note).toBe('')
    expect((await (await call(b.handler, 'offers')).json()).data).not.toHaveProperty('preparation')
    const stored = b.repo.entries.get(PLANNER_KEY)!.data as Record<string, unknown>
    expect(stored.detailPolicyVersion).toBe(2); expect(stored.data).toEqual(data)
    expect(stored.credential).toEqual(raw.credential); expect(stored.viewerCredential).toEqual(raw.viewerCredential)
  })
  it('projects paid money to null unless viewing is authorized and never accepts the projection as a replacement archive', async () => {
    const b = await initialized()
    b.snapshot.data.programs[0].stages.fee.status = '已缴费'
    b.snapshot.data.programs[0].stages.fee.money.actual = 6789.12
    const saved = await call(b.handler, 'save', 'PUT', { data: b.snapshot.data, revision: b.snapshot.revision }, b.cookie)
    expect(saved.status).toBe(200)
    const full = await saved.json(), before = structuredClone(b.repo.entries.get(PLANNER_KEY))
    const publicRead = await (await call(b.handler, 'data')).json()
    expect(publicRead.detailVisibility.hiddenFields).toContain('money')
    expect(publicRead.data.programs[0].stages.fee.money).toBeNull()
    expect(publicRead.data.programs[0].stages.fee.status).toBe('已缴费')
    expect(JSON.stringify(publicRead)).not.toContain('6789.12')
    expect((await call(b.handler, 'save', 'PUT', { data: publicRead.data, revision: full.revision }, b.cookie)).status).toBe(400)
    expect((await (await call(b.handler, 'data', 'GET', undefined, b.cookie)).json()).data).toEqual(full.data)
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(before)
  })
  it('reads old PS values and customized colors without rewriting stored business data or credentials', async () => {
    const b = await initialized()
    const entry = b.repo.entries.get(PLANNER_KEY)!
    const document = entry.data as { data: ReturnType<typeof createInitialData> }
    document.data = extended(document.data)
    document.data.customization!.stages.ps = LEGACY_PS_OPTIONS.map(o => ({ ...o, color: '#123456' }))
    document.data.customization!.stages.application = LEGACY_APPLICATION_OPTIONS.map(o => ({ ...o, color: '#654321' }))
    document.data.programs[0].stages.application.status = '计划递交'
    document.data.programs[0].stages.ps.status = 'PS待修改'
    const original = structuredClone(entry)
    const read = await (await call(b.handler, 'data', 'GET', undefined, b.cookie)).json()
    expect(read.data.programs[0].stages.ps.status).toBe('材料欠缺')
    expect(read.data.programs[0].stages.application.status).toBe('填表完成')
    expect(read.data.customization.stages.application.find((o: { value: string }) => o.value === '填表完成')).toMatchObject({ value: '填表完成', color: '#654321', advances: true, complete: false })
    expect(read.data.customization.stages.ps[0]).toMatchObject({ value: '材料未准备', color: '#123456', advances: false })
    expect(read.data.updatedAt).toBe(document.data.updatedAt)
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(original)
  })
  it('persists material options privately, rejects invalid references and denies unauthenticated or preview writes', async () => {
    const b = await initialized()
    b.snapshot.data.programs[21].stages.ps.status = '材料欠缺'
    b.snapshot.data.programs[21].stages.ps.missing = ['CV']
    const next = configureMaterials(b.snapshot.data, [{ previous: 'CV', value: 'private-material-item' }])
    const body = { data: next, revision: b.snapshot.revision }
    expect((await call(b.handler, 'save', 'PUT', body)).status).toBe(401)
    expect((await call(b.handler, 'save', 'PUT', body, b.cookie, {}, { ...context, production: false })).status).toBe(403)
    const result = await call(b.handler, 'save', 'PUT', body, b.cookie)
    expect(result.status).toBe(200)
    const saved = await result.json()
    expect(saved.data.programs[21].stages.ps.missing).toEqual(['private-material-item'])
    const bad = structuredClone(saved.data); bad.customization.materialItems = []
    expect((await call(b.handler, 'save', 'PUT', { data: bad, revision: saved.revision }, b.cookie)).status).toBe(400)
    const safe = await (await call(b.handler, 'offers')).text()
    expect(safe).not.toContain('private-material-item')
    expect(JSON.parse(safe).data.programs[0].stages.ps).toMatchObject({ status: null, missing: [], note: '' })
    expect((b.repo.entries.get(PLANNER_KEY)!.data as { credential: unknown }).credential).toEqual(b.credential)
  })
  it.each([1, 2])('schema %s exposes only Offer duration and never the waiting source or dates', async version => {
    const b = await initialized()
    let data = version === 2 ? extended(b.snapshot.data) : b.snapshot.data
    data.programs[0].stages.application.date = '2026-09-01'
    data.programs[0].stages.application.note = 'private-waiting-source-note'
    data = selectWaiting(data, 'program-001', 'application')
    data.programs[0].stages.admission.status = 'Offer'
    data.programs[0].stages.admission.offerDate = '2026-09-30'
    data.finalDecision = { selectedId: 'program-001', order: ['program-022', 'program-001'], abandoned: ['program-022'] }
    const response = await call(b.handler, 'save', 'PUT', { data, revision: b.snapshot.revision }, b.cookie)
    expect(response.status).toBe(200)
    const saved = await response.json()
    expect(saved.data.programs[0].waiting.frozen).toEqual({ start: '2026-09-01', end: '2026-09-30', recorded: false })
    const safe = await (await call(b.handler, 'offers')).json()
    const offer = safe.data.programs.find((p: { id: string }) => p.id === 'program-001')
    expect(safe.data.finalDecision).toEqual({ selectedId: 'program-001', order: [], abandoned: [] })
    expect(offer.offerWaitDays).toBe(29)
    for (const secret of ['2026-09-01', 'private-waiting-source-note', '"waiting"', '"frozen"']) expect(JSON.stringify(safe)).not.toContain(secret)
    expect(parseBackup(safe.data, true).programs.find(p => p.id === 'program-001')!.offerWaitDays).toBe(29)
    expect(() => parseBackup(safe.data)).toThrow()
    const forged = structuredClone(saved.data); forged.programs[0].offerWaitDays = 123
    expect((await call(b.handler, 'save', 'PUT', { data: forged, revision: saved.revision }, b.cookie)).status).toBe(400)
    // Unrelated edits preserve frozen start even if the original source date changes.
    saved.data.programs[0].stages.application.date = '2026-09-20'
    expect((await call(b.handler, 'save', 'PUT', saved, b.cookie)).status).toBe(200)
    const after = await (await call(b.handler, 'offers')).json()
    expect(after.data.programs.find((p: { id: string }) => p.id === 'program-001').offerWaitDays).toBe(29)
  })
  it('persists missing-option configuration and rejects orphaned references without changing credentials or public catalogs', async () => {
    const b = await initialized()
    b.snapshot.data.programs[0].stages.recommendation.missing = ['WM']
    const next = configureRecommendations(b.snapshot.data, [{ previous: 'WM', value: 'private-recommender-option' }])
    const result = await call(b.handler, 'save', 'PUT', { data: next, revision: b.snapshot.revision }, b.cookie)
    expect(result.status).toBe(200)
    const saved = await result.json()
    expect(saved.data.programs[0].stages.recommendation.missing).toEqual(['private-recommender-option'])
    const bad = structuredClone(saved.data); bad.customization.recommendationItems = []
    expect((await call(b.handler, 'save', 'PUT', { data: bad, revision: saved.revision }, b.cookie)).status).toBe(400)
    expect(await (await call(b.handler, 'offers')).text()).not.toContain('private-recommender-option')
    expect((b.repo.entries.get(PLANNER_KEY)!.data as { credential: unknown }).credential).toEqual(b.credential)
  })
  it('v2 supports dynamic collections with ETag, rejects invalid references and protects public projections', async () => {
    const { handler, cookie, snapshot, setNow } = await initialized()
    const data = extended(snapshot.data)
    data.customization!.priority.push({ id: 'custom-private', label: 'private-tag', color: '#123456' })
    data.programs[0].school = 'private-non-offer-school'
    data.programs[21].id = 'custom-offer'; data.programs[21].priority = 'custom-private'
    data.programs[21].stages.admission.offerDate = '2026-10-20'
    data.pinnedIds = ['custom-offer']
    setNow(Date.parse('2026-10-25T00:05:00.000Z'))
    const save = await call(handler, 'save', 'PUT', { data, revision: snapshot.revision }, cookie)
    expect(save.status).toBe(200)
    const result = await save.json()
    expect(result.data.programs[21].updatedAt).toBe('2026-10-25T00:05:00.000Z')
    expect((await call(handler, 'save', 'PUT', { data, revision: snapshot.revision }, cookie)).status).toBe(409)
    const invalid = structuredClone(data); invalid.programs[0].priority = 'unknown'
    expect((await call(handler, 'save', 'PUT', { data: invalid, revision: result.revision }, cookie)).status).toBe(400)
    expect((await call(handler, 'save', 'PUT', { data, revision: result.revision })).status).toBe(401)
    const safe = await (await call(handler, 'offers')).json()
    expect(() => parseBackup(safe.data)).not.toThrow()
    expect(safe.data.programs).toHaveLength(1)
    expect(safe.data.programs[0].id).toBe('custom-offer')
    expect(safe.data.programs[0].stages.admission.offerDate).toBe('2026-10-20')
    for (const secret of ['private-tag', 'private-non-offer-school', 'private note', '1234.56']) expect(JSON.stringify(safe)).not.toContain(secret)
    const empty = extended(result.data); empty.programs = []; empty.pinnedIds = []
    expect((await call(handler, 'save', 'PUT', { data: empty, revision: result.revision }, cookie)).status).toBe(200)
    expect((await (await call(handler, 'data', 'GET', undefined, cookie)).json()).data.programs).toEqual([])
  })
  it('未初始化不创建数据，不接受任意访客抢先设置密码', async () => {
    const repo = new MemoryRepository()
    const handler = createHandler(repo, { setupToken: token })
    expect(await (await call(handler, 'status')).json()).toEqual({ initialized: false, authenticated: false, detailPasswordSet: false, detailPasswordRequired: true, hiddenFields: SENSITIVE_FIELDS, setupAvailable: true })
    expect((await call(handler, 'data')).status).toBe(409)
    expect(repo.entries.size).toBe(0)
    expect((await call(handler, 'bootstrap', 'POST', { setupToken: 'wrong' })).status).toBe(403)
    expect(await repo.read(PLANNER_KEY)).toBeNull()
    const missingConfig = createHandler(repo)
    expect((await call(missingConfig, 'bootstrap', 'POST', {})).status).toBe(503)
  })
  it('迁移保留全部数据和原密码，公开接口与申请备份均无密码派生值或会话', async () => {
    const { handler, cookie, credential, snapshot } = await initialized()
    const response = await call(handler, 'data', 'GET', undefined, cookie)
    const body = await response.json()
    expect(body.data).toEqual(snapshot.data)
    expect(body.data.programs[0].stages.fee.money.planned).toBe(1234.56)
    expect(body.data.pinnedIds).toEqual(['program-022'])
    expect(JSON.stringify(body)).not.toContain(credential.hash)
    expect(JSON.stringify(body)).not.toContain('credential')
    expect(JSON.stringify(body)).not.toContain(cookie)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect((await call(handler, 'login', 'POST', { password })).status).toBe(200)
    expect((await call(handler, 'login', 'POST', { password: 'incorrect' })).status).toBe(401)
  })
  it('大字 API 不包含备注、金额、日期、全局任务等私有细节', async () => {
    const { handler } = await initialized()
    const body = await (await call(handler, 'offers')).json()
    expect(JSON.stringify(body)).not.toContain('private note')
    expect(JSON.stringify(body)).not.toContain('1234.56')
    expect(body.data.programs.filter((p: { stages: { admission: { status: string } } }) => p.stages.admission.status === 'Offer')).toHaveLength(1)
    expect(Object.values(body.data.globals)).toEqual([false, false, false, false, false, false])
  })
  it('再次迁移拒绝，云端与本地差异不被静默覆盖', async () => {
    const { handler, snapshot, cookie } = await initialized()
    expect((await call(handler, 'bootstrap', 'POST', { setupToken: token, data: createInitialData() })).status).toBe(409)
    expect((await (await call(handler, 'data', 'GET', undefined, cookie)).json()).data).toEqual(snapshot.data)
  })
  it('并发首次初始化只有一个成功，另一请求不得覆盖', async () => {
    const repo = new MemoryRepository()
    const handler = createHandler(repo, { setupToken: token })
    const credential = await createCredential(password)
    const body = { setupToken: token, credential, data: createInitialData(), publicReadConfirmed: true }
    const results = await Promise.all([call(handler, 'bootstrap', 'POST', body), call(handler, 'bootstrap', 'POST', body)])
    expect(results.map(response => response.status).sort()).toEqual([201, 409])
  })
  it('所有者也需确认公开读取，非法数据不得部分迁移', async () => {
    const repo = new MemoryRepository()
    const handler = createHandler(repo, { setupToken: token })
    const credential = await createCredential(password)
    expect((await call(handler, 'bootstrap', 'POST', { setupToken: token, credential, data: createInitialData() })).status).toBe(400)
    expect((await call(handler, 'bootstrap', 'POST', { setupToken: token, credential, data: {}, publicReadConfirmed: true })).status).toBe(400)
    expect(await repo.read(PLANNER_KEY)).toBeNull()
  })
})

describe('详细模式独立密码与角色隔离', () => {
  const viewPassword = 'independent-viewer-password'
  async function withViewer() {
    const base = await initialized()
    const result = await call(base.handler, 'detail-password', 'POST', { adminPassword: password, newPassword: viewPassword }, base.cookie)
    expect(result.status).toBe(200)
    const login = await call(base.handler, 'detail-login', 'POST', { password: viewPassword })
    expect(login.status).toBe(200)
    return { ...base, viewer: login.headers.get('set-cookie')!.split(';')[0] }
  }
  it('independent hidden fields are private settings, CAS protected, revoke old grants and never change business data', async () => {
    const b = await withViewer()
    const before = structuredClone(b.repo.entries.get(PLANNER_KEY)!.data) as Record<string, unknown>
    let status = await (await call(b.handler, 'status', 'GET', undefined, b.cookie)).json()
    const body = { adminPassword: password, passwordRequired: true, hiddenFields: ['school', 'priority'], revision: status.revision }
    for (const hiddenFields of [null, ['school', 'school'], ['unknown'], {}]) expect((await call(b.handler, 'detail-access', 'POST', { ...body, hiddenFields }, b.cookie)).status).toBe(400)
    expect((await call(b.handler, 'detail-access', 'POST', body, b.viewer)).status).toBe(401)
    expect((await call(b.handler, 'detail-access', 'POST', body, b.cookie)).status).toBe(200)
    expect((await call(b.handler, 'detail-access', 'POST', body, b.cookie)).status).toBe(409)
    const read = await (await call(b.handler, 'data', 'GET', undefined, b.viewer)).json()
    expect(read.detailVisibility).toEqual({ restricted: true, hiddenFields: ['school', 'priority'] })
    expect(read.data.programs[0]).toMatchObject({ school: '—', schoolCode: '—', nameZh: b.snapshot.data.programs[0].nameZh, url: '', priority: 'E' })
    expect(parseBackup(read.data)).toEqual(read.data)
    const login = await call(b.handler, 'detail-login', 'POST', { password: viewPassword })
    expect((await (await call(b.handler, 'data', 'GET', undefined, login.headers.get('set-cookie')!.split(';')[0])).json()).data).toEqual(b.snapshot.data)
    status = await (await call(b.handler, 'status', 'GET', undefined, b.cookie)).json()
    expect(status.hiddenFields).toEqual(['school', 'priority'])
    expect((await call(b.handler, 'detail-access', 'POST', { ...body, hiddenFields: [], revision: status.revision }, b.cookie)).status).toBe(200)
    const empty = await (await call(b.handler, 'data')).json()
    expect(empty.detailVisibility).toEqual({ restricted: true, hiddenFields: [] })
    expect(empty.data.programs[0].school).toBe(b.snapshot.data.programs[0].school)
    const after = b.repo.entries.get(PLANNER_KEY)!.data as Record<string, unknown>
    for (const key of ['data', 'credential', 'viewerCredential', 'authEpoch']) expect(after[key]).toEqual(before[key])
  })
  it.each([true, false])('conceal projects at the response boundary even with valid credentials and protection=%s, without rewriting settings', async required => {
    const b = await withViewer()
    const entry = b.repo.entries.get(PLANNER_KEY)!
    const doc = entry.data as any; doc.detailPasswordRequired = required; doc.hiddenFields = ['school', 'priority']
    const before = structuredClone(entry)
    const full = await (await call(b.handler, 'data', 'GET', undefined, b.viewer)).json()
    expect(full.detailVisibility.restricted).toBe(false)
    for (const cookie of [b.viewer, b.cookie]) {
      const hidden = await (await call(b.handler, 'data&conceal=true', 'GET', undefined, cookie)).json()
      expect(hidden.detailVisibility).toEqual({ restricted: true, hiddenFields: ['school', 'priority'] })
      expect(hidden.data.programs[0].school).toBe('—')
      expect(hidden.data.programs[0].nameZh).toBe(full.data.programs[0].nameZh)
      expect(parseBackup(hidden.data)).toEqual(hidden.data)
    }
    expect(b.repo.entries.get(PLANNER_KEY)).toEqual(before)
  })
  it('旧库无查看密码时仅匿名脱敏读取，管理员可设置且数据原文不因读取改写', async () => {
    const { handler, repo, cookie, snapshot } = await initialized()
    const entry = repo.entries.get(PLANNER_KEY)!
    const legacy = structuredClone(entry.data) as Record<string, unknown>
    delete legacy.viewerCredential; delete legacy.viewerEpoch
    delete legacy.detailPasswordRequired
    repo.entries.set(PLANNER_KEY, { ...entry, data: legacy })
    expect((await (await call(handler, 'data')).json()).detailVisibility).toEqual({ restricted: true, hiddenFields: SENSITIVE_FIELDS })
    expect((await call(handler, 'detail-login', 'POST', { password })).status).toBe(403)
    expect((await (await call(handler, 'data', 'GET', undefined, cookie)).json()).data).toEqual(snapshot.data)
    expect(repo.entries.get(PLANNER_KEY)?.data).toEqual(legacy)
    expect((await call(handler, 'detail-password', 'POST', { adminPassword: password, newPassword: viewPassword }, cookie)).status).toBe(200)
    expect((await (await call(handler, 'status')).json()).detailPasswordSet).toBe(true)
  })
  it('管理员可免查看密码降级，但原管理令牌和伪装后的只读令牌均不能写入', async () => {
    const { handler, cookie, snapshot } = await initialized()
    const switched = await call(handler, 'switch-to-detail', 'POST', {}, cookie)
    expect(switched.status).toBe(200)
    const cookies = switched.headers.getSetCookie()
    expect(cookies).toHaveLength(2)
    expect(cookies[0]).toContain(`${COOKIE_NAME}=;`)
    const viewer = cookies[1].split(';')[0]
    expect(viewer).toContain(VIEWER_COOKIE_NAME)
    expect((await (await call(handler, 'data', 'GET', undefined, viewer)).json()).data).toEqual(snapshot.data)
    expect((await (await call(handler, 'data')).json()).detailVisibility.restricted).toBe(true)
    for (const unauthorized of [cookie, viewer, viewer.replace(VIEWER_COOKIE_NAME, COOKIE_NAME)]) {
      expect((await call(handler, 'save', 'PUT', snapshot, unauthorized)).status).toBe(401)
      expect((await call(handler, 'detail-access', 'POST', { adminPassword: password, passwordRequired: false }, unauthorized)).status).toBe(401)
    }
    expect((await call(handler, 'switch-to-detail', 'POST', {}, cookie)).status).toBe(401)
    expect((await call(handler, 'login', 'POST', { password: 'wrong-password' }, viewer)).status).toBe(401)
    expect((await call(handler, 'login', 'POST', { password }, viewer)).status).toBe(200)
  })
  it('过期管理员不能换取查看会话，降级失败不返回虚假会话', async () => {
    const { handler, cookie, setNow, repo } = await initialized()
    repo.failWrites = true
    expect((await call(handler, 'switch-to-detail', 'POST', {}, cookie)).status).toBe(503)
    expect((await (await call(handler, 'status', 'GET', undefined, cookie)).json()).authenticated).toBe(true)
    repo.failWrites = false
    setNow(Date.parse('2026-10-26T00:00:00Z'))
    expect((await call(handler, 'switch-to-detail', 'POST', {}, cookie)).status).toBe(401)
  })
  it('关闭查看保护必须管理认证、正确密码、公开确认与条件版本；只开放读取', async () => {
    const { handler, cookie, snapshot, viewer, repo } = await withViewer()
    const status = await (await call(handler, 'status', 'GET', undefined, cookie)).json()
    const body = { adminPassword: password, passwordRequired: false, revision: status.revision, sharingConfirmed: true }
    for (const unauthorized of ['', viewer]) expect((await call(handler, 'detail-access', 'POST', body, unauthorized)).status).toBe(401)
    expect((await call(handler, 'detail-access', 'POST', { ...body, adminPassword: 'incorrect' }, cookie)).status).toBe(401)
    expect((await call(handler, 'detail-access', 'POST', { ...body, sharingConfirmed: false }, cookie)).status).toBe(400)
    expect((await call(handler, 'detail-access', 'POST', { ...body, revision: 'stale' }, cookie)).status).toBe(409)
    expect((await call(handler, 'detail-access', 'POST', { ...body, passwordRequired: 'false' }, cookie)).status).toBe(400)
    expect((await call(handler, 'detail-access', 'POST', body, cookie, { origin: 'https://wrong.invalid' })).status).toBe(403)
    expect((await call(handler, 'detail-access', 'POST', body, cookie, {}, { ...context, production: false })).status).toBe(403)
    const before = structuredClone(repo.entries.get(PLANNER_KEY)!.data) as Record<string, unknown>
    expect((await call(handler, 'detail-access', 'POST', body, cookie)).status).toBe(200)
    const read = await (await call(handler, 'data')).json()
    expect(read.data).toEqual(snapshot.data)
    expect(read.authenticated).toBe(false)
    expect(read.data).not.toHaveProperty('detailPasswordRequired')
    expect((repo.entries.get(PLANNER_KEY)!.data as Record<string, unknown>).credential).toEqual(before.credential)
    expect((repo.entries.get(PLANNER_KEY)!.data as Record<string, unknown>).viewerCredential).toEqual(before.viewerCredential)
    expect((await call(handler, 'save', 'PUT', snapshot)).status).toBe(401)
    const safe = await (await call(handler, 'offers')).text()
    expect(safe).not.toContain('private note')
    const enabled = { ...body, passwordRequired: true, revision: read.revision }
    expect((await call(handler, 'detail-access', 'POST', enabled, cookie)).status).toBe(200)
    expect((await (await call(handler, 'data')).json()).detailVisibility.restricted).toBe(true)
    expect((await (await call(handler, 'data', 'GET', undefined, viewer)).json()).detailVisibility.restricted).toBe(true)
    expect((await call(handler, 'detail-login', 'POST', { password: viewPassword })).status).toBe(200)
  })
  it('访问设置失败不开放数据，开启前需查看密码，并发设置不会互相覆盖', async () => {
    const { handler, cookie, repo } = await initialized()
    const status = await (await call(handler, 'status', 'GET', undefined, cookie)).json()
    const body = { adminPassword: password, passwordRequired: false, revision: status.revision, sharingConfirmed: true }
    repo.failWrites = true
    expect((await call(handler, 'detail-access', 'POST', body, cookie)).status).toBe(503)
    expect((await (await call(handler, 'data')).json()).detailVisibility.restricted).toBe(true)
    repo.failWrites = false
    const concurrent = await Promise.all([call(handler, 'detail-access', 'POST', body, cookie), call(handler, 'detail-access', 'POST', body, cookie)])
    expect(concurrent.map(r => r.status).sort()).toEqual([200, 409])
    const latest = await (await call(handler, 'status', 'GET', undefined, cookie)).json()
    expect((await call(handler, 'detail-access', 'POST', { ...body, passwordRequired: true, revision: latest.revision }, cookie)).status).toBe(400)
  })
  it('非法保护字段拒绝读取而非免密，管理主页登出同时撤销已有查看会话', async () => {
    const { handler, cookie, viewer, repo } = await withViewer()
    expect((await call(handler, 'logout', 'POST', {}, `${cookie}; ${viewer}`)).headers.getSetCookie()).toHaveLength(2)
    expect((await (await call(handler, 'data', 'GET', undefined, viewer)).json()).detailVisibility.restricted).toBe(true)
    const entry = repo.entries.get(PLANNER_KEY)!
    repo.entries.set(PLANNER_KEY, { ...entry, data: { ...(entry.data as object), detailPasswordRequired: 'false' } })
    expect((await call(handler, 'data')).status).toBe(503)
  })
  it('malformed stored hidden-field settings fail closed without rewriting the archive', async () => {
    const { handler, repo } = await initialized()
    const entry = repo.entries.get(PLANNER_KEY)!
    for (const hiddenFields of [null, ['school', 'school'], ['unknown'], 'school']) {
      const damaged = { ...(entry.data as object), hiddenFields }
      repo.entries.set(PLANNER_KEY, { ...entry, data: damaged })
      expect((await call(handler, 'data')).status).toBe(503)
      expect((await call(handler, 'offers')).status).toBe(503)
      expect(repo.entries.get(PLANNER_KEY)!.data).toEqual(damaged)
    }
  })
  it('两种密码互不通用，查看会话不能编辑／改密，替换 Cookie 名也不能提权', async () => {
    const { handler, viewer, snapshot } = await withViewer()
    expect((await call(handler, 'detail-login', 'POST', { password })).status).toBe(401)
    expect((await call(handler, 'login', 'POST', { password: viewPassword })).status).toBe(401)
    const read = await (await call(handler, 'data', 'GET', undefined, viewer)).json()
    expect(read.data).toEqual(snapshot.data)
    expect(read.authenticated).toBe(false)
    expect((await call(handler, 'save', 'PUT', snapshot, viewer)).status).toBe(401)
    expect((await call(handler, 'password', 'POST', { oldPassword: password, newPassword: viewPassword }, viewer)).status).toBe(401)
    expect((await call(handler, 'detail-password', 'POST', { adminPassword: password, newPassword: 'other-password' }, viewer)).status).toBe(401)
    expect((await call(handler, 'save', 'PUT', snapshot, viewer.replace(VIEWER_COOKIE_NAME, COOKIE_NAME))).status).toBe(401)
  })
  it('只有管理员可设置，不允许查看／管理密码相同；修改查看密码只失效查看角色', async () => {
    const { handler, cookie, viewer, snapshot } = await withViewer()
    expect((await call(handler, 'detail-password', 'POST', { adminPassword: 'wrong-password', newPassword: 'another-viewer-password' }, cookie)).status).toBe(401)
    expect((await call(handler, 'detail-password', 'POST', { adminPassword: password, newPassword: password }, cookie)).status).toBe(400)
    expect((await call(handler, 'password', 'POST', { oldPassword: password, newPassword: viewPassword }, cookie)).status).toBe(400)
    expect((await call(handler, 'detail-password', 'POST', { adminPassword: password, newPassword: 'updated-viewer-password' }, cookie)).status).toBe(200)
    expect((await (await call(handler, 'data', 'GET', undefined, viewer)).json()).detailVisibility.restricted).toBe(true)
    expect((await call(handler, 'detail-login', 'POST', { password: viewPassword })).status).toBe(401)
    expect((await call(handler, 'detail-login', 'POST', { password: 'updated-viewer-password' })).status).toBe(200)
    expect((await (await call(handler, 'data', 'GET', undefined, cookie)).json()).data).toEqual(snapshot.data)
  })
  it('查看登出和过期后只读脱敏，管理员会话不受查看登出影响', async () => {
    const { handler, cookie, viewer, setNow } = await withViewer()
    expect((await call(handler, 'detail-logout', 'POST', {}, `${cookie}; ${viewer}`)).headers.get('set-cookie')).toContain(VIEWER_COOKIE_NAME)
    expect((await (await call(handler, 'data', 'GET', undefined, viewer)).json()).detailVisibility.restricted).toBe(true)
    expect((await call(handler, 'data', 'GET', undefined, cookie)).status).toBe(200)
    const login = await call(handler, 'detail-login', 'POST', { password: viewPassword })
    const next = login.headers.get('set-cookie')!.split(';')[0]
    setNow(Date.parse('2026-10-26T00:00:00.000Z'))
    expect((await (await call(handler, 'data', 'GET', undefined, next)).json()).detailVisibility.restricted).toBe(true)
  })
  it('管理员改密不替换查看密码或查看会话，两角色仍独立', async () => {
    const { handler, cookie, viewer, snapshot } = await withViewer()
    const result = await call(handler, 'password', 'POST', { oldPassword: password, newPassword: 'new-independent-admin-password' }, cookie)
    expect(result.status).toBe(200)
    expect((await (await call(handler, 'data', 'GET', undefined, cookie)).json()).detailVisibility.restricted).toBe(true)
    expect((await (await call(handler, 'data', 'GET', undefined, viewer)).json()).data).toEqual(snapshot.data)
    expect((await call(handler, 'detail-login', 'POST', { password: viewPassword })).status).toBe(200)
  })
  // Twenty real 600k-round PBKDF2 checks can exceed 5s alongside browser tests.
  // Keep every security assertion and production iteration count unchanged.
  it('查看登录也受独立持久限速，凭据不泄露，大字仍可匿名读取', { timeout: 15000 }, async () => {
    const { handler, cookie, viewer, repo } = await withViewer()
    const raw = repo.entries.get(PLANNER_KEY)!.data as { viewerCredential: { hash: string } }
    const data = await (await call(handler, 'data', 'GET', undefined, viewer)).text()
    expect(data).not.toContain(raw.viewerCredential.hash)
    const offers = await call(handler, 'offers')
    expect(offers.status).toBe(200)
    expect(await offers.text()).not.toContain(raw.viewerCredential.hash)
    // One successful detail login already consumed one attempt in this window.
    for (let count = 0; count < 19; count++) expect((await call(handler, 'detail-login', 'POST', { password: 'wrong-view-password' })).status).toBe(401)
    expect((await call(handler, 'detail-login', 'POST', { password: viewPassword })).status).toBe(429)
    expect((await call(handler, 'data', 'GET', undefined, cookie)).status).toBe(200)
  })
  it('录取日期独立于计划日期保存并进入公开 Offer 投影，非法日期拒绝覆盖', async () => {
    const { handler, cookie, snapshot } = await initialized()
    const next = structuredClone(snapshot.data)
    next.programs[21].stages.admission.date = '2027-01-01'
    next.programs[21].stages.admission.offerDate = '2026-10-20'
    const result = await (await call(handler, 'save', 'PUT', { data: next, revision: snapshot.revision }, cookie)).json()
    const safe = await (await call(handler, 'offers')).json()
    expect(safe.data.programs[21].stages.admission.offerDate).toBe('2026-10-20')
    expect(safe.data.programs[21].stages.admission.date).toBe('')
    next.programs[21].stages.admission.offerDate = '2026-02-30'
    expect((await call(handler, 'save', 'PUT', { data: next, revision: result.revision }, cookie)).status).toBe(400)
    expect((await (await call(handler, 'offers')).json()).data.programs[21].stages.admission.offerDate).toBe('2026-10-20')
  })
})

describe('服务端权限与会话', () => {
  it('未登录和伪造 Cookie 不能写入，即使绕过前端只读按钮', async () => {
    const { handler, snapshot } = await initialized()
    const body = { data: createInitialData(), revision: snapshot.revision }
    expect((await call(handler, 'save', 'PUT', body)).status).toBe(401)
    expect((await call(handler, 'save', 'PUT', body, `${COOKIE_NAME}=${'a'.repeat(64)}`)).status).toBe(401)
    expect((await call(handler, 'password', 'POST', { oldPassword: password, newPassword: password })).status).toBe(401)
  })
  it('Cookie 为不透明 Secure HttpOnly SameSite=Strict；服务端仅保留令牌哈希', async () => {
    const { handler, repo } = await initialized()
    const response = await call(handler, 'login', 'POST', { password })
    const header = response.headers.get('set-cookie')!
    expect(header).toContain('HttpOnly'); expect(header).toContain('Secure'); expect(header).toContain('SameSite=Strict')
    const cookie = header.split(';')[0]
    const rawToken = cookie.split('=')[1]
    expect(rawToken).toMatch(/^[a-f0-9]{64}$/)
    expect([...repo.entries.keys()].join()).not.toContain(rawToken)
    expect(JSON.stringify([...repo.entries.values()])).not.toContain(rawToken)
    expect((await (await call(handler, 'status', 'GET', undefined, cookie)).json()).authenticated).toBe(true)
  })
  it('登出后旧令牌不能继续写入；过期也不能写入', async () => {
    const { handler, cookie, snapshot, setNow } = await initialized()
    expect((await call(handler, 'logout', 'POST', {}, cookie)).headers.get('set-cookie')).toContain('Max-Age=0')
    expect((await call(handler, 'save', 'PUT', snapshot, cookie)).status).toBe(401)
    const login = await call(handler, 'login', 'POST', { password })
    const nextCookie = login.headers.get('set-cookie')!.split(';')[0]
    setNow(Date.parse('2026-10-26T00:00:00.000Z'))
    expect((await call(handler, 'save', 'PUT', snapshot, nextCookie)).status).toBe(401)
  })
  it('旧密码错误不改密；改密后所有旧设备会话失效，新密码全站可用', async () => {
    const { handler, cookie, snapshot } = await initialized()
    expect((await call(handler, 'password', 'POST', { oldPassword: 'wrong-password', newPassword: 'new-strong-password' }, cookie)).status).toBe(401)
    const response = await call(handler, 'password', 'POST', { oldPassword: password, newPassword: 'new-strong-password' }, cookie)
    expect(response.status).toBe(200)
    expect((await call(handler, 'save', 'PUT', snapshot, cookie)).status).toBe(401)
    expect((await call(handler, 'login', 'POST', { password })).status).toBe(401)
    expect((await call(handler, 'login', 'POST', { password: 'new-strong-password' })).status).toBe(200)
    const next = await call(handler, 'data', 'GET', undefined, response.headers.get('set-cookie')!.split(';')[0])
    expect((await next.json()).data).toEqual(snapshot.data)
  })
  it('来源、方法、JSON 格式及部署环境均验证，预览不写生产库', async () => {
    const { handler, cookie, snapshot } = await initialized()
    expect((await call(handler, 'save', 'PUT', snapshot, cookie, { origin: 'https://attacker.invalid' })).status).toBe(403)
    expect((await call(handler, 'save', 'PUT', snapshot, cookie, { origin: 'null' })).status).toBe(403)
    expect((await call(handler, 'save', 'POST', snapshot, cookie)).status).toBe(405)
    expect((await call(handler, 'save', 'PUT', snapshot, cookie, { 'content-type': 'text/plain' })).status).toBe(415)
    expect((await call(handler, 'save', 'PUT', snapshot, cookie, {}, { ...context, production: false })).status).toBe(403)
    expect((await call(handler, 'unknown')).status).toBe(404)
    expect((await call(handler, 'login', 'POST', { password }, '', { 'content-length': String(6 * 1024 * 1024) })).status).toBe(413)
  })
  it('登录次数跨 handler 实例持久化并限速，不能用无服务器冷启动绕过', async () => {
    const { handler, repo } = await initialized()
    for (let i = 0; i < 20; i++) expect((await call(handler, 'login', 'POST', { password: 'bad-password' })).status).toBe(401)
    const other = createHandler(repo, { now: () => Date.parse('2026-10-25T00:00:00.000Z') })
    expect((await call(other, 'login', 'POST', { password })).status).toBe(429)
    expect((await call(other, 'login', 'POST', { password }, '', {}, { ...context, ip: 'another-ip' })).status).toBe(200)
  })
})

describe('条件写入与数据保护', () => {
  it('服务端记录真实业务时间，排序／重复保存不更新时间，非法数据不覆盖', async () => {
    const { handler, cookie, snapshot } = await initialized()
    const next = structuredClone(snapshot.data)
    next.programs[0].stages.ps.status = '材料已备全'
    next.programs[0].updatedAt = '2099-01-01T00:00:00.000Z'
    next.updatedAt = '2099-01-01T00:00:00.000Z'
    const saved = await (await call(handler, 'save', 'PUT', { data: next, revision: snapshot.revision }, cookie)).json()
    expect(saved.data.updatedAt).toBe('2026-10-25T00:00:00.000Z')
    expect(saved.data.programs[0].updatedAt).toBe(saved.data.updatedAt)
    expect(saved.data.programs[21].updatedAt).toBeNull()
    const sorted = structuredClone(saved.data); sorted.sortMode = 'difficulty'
    const sortResult = await (await call(handler, 'save', 'PUT', { data: sorted, revision: saved.revision }, cookie)).json()
    expect(sortResult.data.updatedAt).toBe(saved.data.updatedAt)
    const repeat = await (await call(handler, 'save', 'PUT', sortResult, cookie)).json()
    expect(repeat.revision).toBe(sortResult.revision)
    const bad = structuredClone(repeat.data); bad.programs.pop()
    expect((await call(handler, 'save', 'PUT', { data: bad, revision: repeat.revision }, cookie)).status).toBe(400)
    expect((await (await call(handler, 'data', 'GET', undefined, cookie)).json()).data).toEqual(repeat.data)
  })
  it('并发管理员只有一个条件写入成功，导入／清空也不能越过旧版本保护', async () => {
    const { handler, cookie, snapshot } = await initialized()
    const one = structuredClone(snapshot.data); one.globals.housing = true
    const two = structuredClone(snapshot.data); two.globals.visa = true
    const results = await Promise.all([call(handler, 'save', 'PUT', { data: one, revision: snapshot.revision }, cookie), call(handler, 'save', 'PUT', { data: two, revision: snapshot.revision }, cookie)])
    expect(results.map(response => response.status).sort()).toEqual([200, 409])
    expect((await call(handler, 'save', 'PUT', { data: createInitialData(), revision: snapshot.revision, replace: true }, cookie)).status).toBe(409)
  })
  it('损坏存储和服务异常不回退为空库、不返回凭据或 SDK 私密错误', async () => {
    const { repo, handler, cookie, snapshot, credential } = await initialized()
    repo.failWrites = true
    const next = structuredClone(snapshot.data); next.globals.visa = true
    const failed = await call(handler, 'save', 'PUT', { data: next, revision: snapshot.revision }, cookie)
    expect(failed.status).toBe(503)
    expect(await failed.text()).not.toContain(credential.hash)
    const entry = repo.entries.get(PLANNER_KEY)!
    repo.entries.set(PLANNER_KEY, { ...entry, data: { version: 99 } })
    expect((await call(handler, 'data')).status).toBe(503)
    expect((await call(handler, 'bootstrap', 'POST', {})).status).toBe(503)
    expect(repo.entries.get(PLANNER_KEY)?.data).toEqual({ version: 99 })
  })
})
