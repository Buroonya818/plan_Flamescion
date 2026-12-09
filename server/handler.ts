import { createHash, pbkdf2, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { createInitialData, createProgram, parseBackup } from '../src/lib/domain'
import { defaultCustomization } from '../src/lib/customization'
import type { AppData, Program } from '../src/types'
import type { Credential } from '../src/lib/auth'
import type { Entry, Repository } from './repository'
import { settleWaiting, waitingResult } from '../src/lib/waiting'
import { DETAIL_POLICY_VERSION, FULL_DETAIL, parseHiddenFields, restrictedDetail, upgradeHiddenFields } from '../src/lib/detailAccess'
import type { SensitiveField } from '../src/lib/detailAccess'
import { withoutPrivateRankings } from '../src/lib/rankingQueues'
import { publicUniversityId } from '../src/lib/schools'

export const SITE_ORIGIN = 'https://kiana-planflamescion-applymaster.netlify.app'
export const COOKIE_NAME = 'flamescion_session'
export const VIEWER_COOKIE_NAME = 'flamescion_viewer'
export const PLANNER_KEY = 'planner-v1'
const MAX_BODY = 5 * 1024 * 1024
const SESSION_MS = 8 * 60 * 60 * 1000
const derive = promisify(pbkdf2)
const digest = (value: string) => createHash('sha256').update(value).digest('hex')
const equal = (a: string, b: string) => timingSafeEqual(Buffer.from(digest(a), 'hex'), Buffer.from(digest(b), 'hex'))
const object = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

type Role = 'admin' | 'detail'
export interface Document { version: 1; data: AppData; credential: Credential; authEpoch: string; viewerCredential: Credential | null; viewerEpoch: string | null; detailPasswordRequired: boolean; hiddenFields?: SensitiveField[]; detailPolicyVersion?: number }
interface Session { epoch: string; expires: number; role: Role; detailPolicyVersion?: number }
export interface CloudContext { ip: string; production: boolean }
/** In account mode credentials change under the account-control CAS. Legacy archives remain readable without rewriting business data. */
export interface ModeAuth { viewerOnly?: boolean; requireLiveSession?: () => Promise<void>; admin: Credential; viewer?: Credential; setViewer?: (verifier: Credential) => Promise<void> }
export interface Options { modeAuth?: ModeAuth; setupToken?: string; origin?: string; now?: () => number; validateSave?: (data: AppData) => Promise<void> }
export class HttpError extends Error { constructor(public status: number, message: string) { super(message) } }

export function credentialFrom(value: unknown): Credential {
  if (!object(value) || value.version !== 1 || ![210_000, 600_000].includes(Number(value.iterations)) || typeof value.iterations !== 'number' || typeof value.salt !== 'string' || !/^[a-f0-9]{32}$/.test(value.salt) || typeof value.hash !== 'string' || !/^[a-f0-9]{64}$/.test(value.hash)) throw new HttpError(400, '密码派生记录格式无效。')
  return { version: 1, salt: value.salt, hash: value.hash, iterations: value.iterations }
}
export function passwordFrom(value: unknown): string {
  if (typeof value !== 'string' || value.length < 6 || value.length > 256 || !value.trim()) throw new HttpError(400, '密码需为 6–256 位，建议使用至少 12 位的独立强密码。')
  return value
}
export async function makeCredential(password: string): Promise<Credential> {
  const salt = randomBytes(16).toString('hex')
  const hash = (await derive(password, Buffer.from(salt, 'hex'), 600_000, 32, 'sha256')).toString('hex')
  return { version: 1, salt, hash, iterations: 600_000 }
}
export async function matches(password: string, credential: Credential) {
  const hash = await derive(password, Buffer.from(credential.salt, 'hex'), credential.iterations, 32, 'sha256')
  return timingSafeEqual(hash, Buffer.from(credential.hash, 'hex'))
}
export function response(body: unknown, status = 200, cookies: string | string[] = []): Response {
  const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' })
  for (const cookie of typeof cookies === 'string' ? [cookies] : cookies) headers.append('Set-Cookie', cookie)
  return new Response(JSON.stringify(body), { status, headers })
}
function sessionToken(request: Request, role: Role = 'admin'): string | null {
  const name = role === 'admin' ? COOKIE_NAME : VIEWER_COOKIE_NAME
  const value = request.headers.get('cookie')?.split(';').map(pair => pair.trim()).find(pair => pair.startsWith(`${name}=`))?.slice(name.length + 1)
  return value && /^[a-f0-9]{64}$/.test(value) ? value : null
}
const cookieFor = (token: string, age = SESSION_MS / 1000, role: Role = 'admin') => `${role === 'admin' ? COOKIE_NAME : VIEWER_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`

export async function readBody(request: Request): Promise<Record<string, unknown>> {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) throw new HttpError(415, '请使用 JSON 请求。')
  if (Number(request.headers.get('content-length')) > MAX_BODY) throw new HttpError(413, '请求不能超过 5 MB。')
  const reader = request.body?.getReader()
  if (!reader) throw new HttpError(400, '请求缺少 JSON 数据。')
  const chunks: Uint8Array[] = []
  let length = 0
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    length += value.byteLength
    if (length > MAX_BODY) { await reader.cancel(); throw new HttpError(413, '请求不能超过 5 MB。') }
    chunks.push(value)
  }
  try {
    const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!object(value)) throw new Error('object')
    return value
  } catch { throw new HttpError(400, '不是有效的 JSON 对象。') }
}
function inputData(value: unknown): AppData {
  try { return parseBackup(value) } catch (error) { throw new HttpError(400, error instanceof Error ? error.message : '申请数据无效。') }
}

// Server clock is authoritative; client timestamps cannot forge modification history.
export function serverStamped(previous: AppData, input: AppData, now: number): AppData {
  const at = new Date(now).toISOString()
  const byId = new Map(previous.programs.map(program => [program.id, program]))
  let changed = previous.finalDecision?.selectedId !== input.finalDecision?.selectedId || JSON.stringify(previous.preparation) !== JSON.stringify(input.preparation) || JSON.stringify(previous.globals) !== JSON.stringify(input.globals) || JSON.stringify(previous.pinnedIds) !== JSON.stringify(input.pinnedIds) || JSON.stringify(previous.customization) !== JSON.stringify(input.customization) || JSON.stringify(previous.schools) !== JSON.stringify(input.schools) || previous.programs.length !== input.programs.length
  const programs = input.programs.map(raw => {
    const before = byId.get(raw.id)
    const program = settleWaiting(raw, before, at.slice(0, 10))
    const business = (value: Program) => ({ ...value, updatedAt: null, ...(value.waiting ? { waiting: { source: value.waiting.source, ...(value.waiting.frozen ? { frozen: value.waiting.frozen } : {}) } } : {}) })
    const stageChanged = !before || JSON.stringify(business(before)) !== JSON.stringify(business(program))
    changed ||= stageChanged
    return { ...program, updatedAt: stageChanged ? at : before!.updatedAt }
  })
  return { ...input, programs, updatedAt: changed ? at : previous.updatedAt }
}
function publicData(data: AppData, large: boolean): AppData {
  if (!large) return data
  if (data.schemaVersion === 2) {
    // Never expose catalogs (which may contain private labels), non-Offer schools, or custom progress.
    const safe = createInitialData()
    return { ...safe, schemaVersion: 2, customization: defaultCustomization(), updatedAt: data.updatedAt,
      ...(data.finalDecision?.selectedId ? { finalDecision: { order: [], abandoned: [], selectedId: data.finalDecision.selectedId } } : {}),
      pinnedIds: data.pinnedIds.filter(id => data.programs.some(p => p.id === id && p.stages.admission.status === 'Offer')),
      programs: data.programs.filter(p => p.stages.admission.status === 'Offer').map(p => {
        const blank = createProgram({ ...p, priority: 'E', difficulty: 'D1稳妥', difficultyCode: 'D1', url: '' })
        blank.stages.admission.status = 'Offer'; blank.stages.admission.offerDate = p.stages.admission.offerDate ?? ''
        const days = waitingResult(p)?.days
        const schoolId = data.schools?.find(s => s.name === p.school)?.knowledgeId
        return { ...blank, updatedAt: p.updatedAt, ...(typeof days === 'number' ? { offerWaitDays: days } : {}), ...(publicUniversityId(schoolId) ? { offerSchoolId: schoolId } : {}) }
      }),
    }
  }
  const safe = createInitialData(data.sortMode)
  safe.updatedAt = data.updatedAt
  if (data.finalDecision?.selectedId) safe.finalDecision = { order: [], abandoned: [], selectedId: data.finalDecision.selectedId }
  const offers = new Set(data.programs.filter(program => program.stages.admission.status === 'Offer').map(program => program.id))
  safe.pinnedIds = data.pinnedIds.filter(id => offers.has(id))
  for (const program of safe.programs) if (offers.has(program.id)) {
    program.stages.admission.status = 'Offer'
    program.stages.admission.offerDate = data.programs.find(item => item.id === program.id)!.stages.admission.offerDate ?? ''
    program.updatedAt = data.programs.find(item => item.id === program.id)!.updatedAt
    const days = waitingResult(data.programs.find(item => item.id === program.id)!)?.days
    if (typeof days === 'number') program.offerWaitDays = days
  }
  return safe
}

export function createHandler(repo: Repository, options: Options = {}) {
  const now = options.now ?? Date.now
  const origin = new URL(options.origin ?? SITE_ORIGIN).origin

  async function planner(): Promise<{ doc: Document; entry: Entry } | null> {
    const entry = await repo.read(PLANNER_KEY)
    if (!entry) return null
    try {
      const raw = entry.data
      if (!object(raw) || raw.version !== 1 || typeof raw.authEpoch !== 'string' || raw.authEpoch.length < 16) throw new Error('schema')
      const viewerCredential = raw.viewerCredential === undefined || raw.viewerCredential === null ? null : credentialFrom(raw.viewerCredential)
      if (viewerCredential && (typeof raw.viewerEpoch !== 'string' || raw.viewerEpoch.length < 16)) throw new Error('viewer epoch')
      if (raw.detailPasswordRequired !== undefined && typeof raw.detailPasswordRequired !== 'boolean') throw new Error('access setting')
      if (raw.viewerEpoch != null && (typeof raw.viewerEpoch !== 'string' || raw.viewerEpoch.length < 16)) throw new Error('viewer epoch')
      return { entry, doc: { version: 1, authEpoch: raw.authEpoch, credential: credentialFrom(raw.credential), data: parseBackup(raw.data), viewerCredential, viewerEpoch: typeof raw.viewerEpoch === 'string' ? raw.viewerEpoch : null, detailPasswordRequired: raw.detailPasswordRequired !== false, hiddenFields: upgradeHiddenFields(raw.hiddenFields, raw.detailPolicyVersion), detailPolicyVersion: DETAIL_POLICY_VERSION } }
    } catch { throw new HttpError(503, '云端存档无法校验，已停止写入。请在 Netlify 备份数据库后检查，不要重新初始化。') }
  }
  const viewerOf = (doc: Document) => options.modeAuth?.viewer ?? doc.viewerCredential
  const epochFor = (doc: Document, role: Role) => role === 'admin' ? doc.authEpoch : (doc.viewerEpoch ?? doc.authEpoch) + (options.modeAuth?.viewer ? ':' + options.modeAuth.viewer.salt : '')
  async function authenticated(request: Request, doc: Document, role: Role = 'admin'): Promise<boolean> {
    if (role === 'admin' && options.modeAuth?.viewerOnly) return false
    const token = sessionToken(request, role)
    if (!token) return false
    const session = await repo.read(`sessions/${digest(token)}`)
    const value = session?.data
    // Only old administrator sessions may omit role; a detail session can never upgrade itself.
    return object(value) && (value.role === role || role === 'admin' && value.role === undefined) && (role === 'admin' || value.detailPolicyVersion === DETAIL_POLICY_VERSION) && typeof value.expires === 'number' && value.expires > now() && value.epoch === epochFor(doc,role)
  }
  async function newSession(doc: Document, role: Role = 'admin'): Promise<string> {
    const token = randomBytes(32).toString('hex')
    const result = await repo.write(`sessions/${digest(token)}`, { epoch: epochFor(doc,role), expires: now() + SESSION_MS, role, ...(role === 'detail' ? { detailPolicyVersion: DETAIL_POLICY_VERSION } : {}) } satisfies Session, null)
    if (!result.modified) throw new HttpError(503, '无法创建登录会话，请重试。')
    return cookieFor(token, SESSION_MS / 1000, role)
  }
  async function rateLimit(ip: string, action: string) {
    const key = `limits/${digest(`${action}:${ip || 'unknown'}`)}`
    for (let attempt = 0; attempt < 5; attempt++) {
      const entry = await repo.read(key)
      const value = entry?.data
      const active = object(value) && typeof value.start === 'number' && now() - value.start < 15 * 60 * 1000 && typeof value.count === 'number'
      const count = active ? value.count as number : 0
      if (count >= 20) throw new HttpError(429, '尝试过于频繁，请 15 分钟后重试。')
      const result = await repo.write(key, { start: active ? value.start : now(), count: count + 1 }, entry?.etag ?? null)
      if (result.modified) return
    }
    throw new HttpError(429, '请求过于密集，请稍后重试。')
  }

  return async (request: Request, context: CloudContext): Promise<Response> => {
    try {
      const url = new URL(request.url)
      const action = url.searchParams.get('action') ?? 'status'
      const method = ({ status: 'GET', data: 'GET', offers: 'GET', save: 'PUT', bootstrap: 'POST', login: 'POST', logout: 'POST', password: 'POST', 'detail-login': 'POST', 'detail-logout': 'POST', 'detail-password': 'POST', 'detail-access': 'POST', 'switch-to-detail': 'POST' } as Record<string, string>)[action]
      if (!method) throw new HttpError(404, '接口不存在。')
      if (request.method !== method) throw new HttpError(405, '请求方法不受支持。')
      if (method !== 'GET') {
        if (!context.production) throw new HttpError(403, '预览部署禁止写入生产数据库，请使用正式站点。')
        if (request.headers.get('origin') !== origin) throw new HttpError(403, '请求来源无效，请从正式网站操作。')
      }
      const current = await planner()
      if (action === 'status') {
        const admin = current ? await authenticated(request, current.doc) : false
        return response({ initialized: current !== null, authenticated: admin, detailPasswordSet: Boolean(current && viewerOf(current.doc)), detailPasswordRequired: current?.doc.detailPasswordRequired ?? true, hiddenFields: parseHiddenFields(current?.doc.hiddenFields), setupAvailable: (options.setupToken?.length ?? 0) >= 32, ...(admin ? { revision: current!.entry.etag } : {}) })
      }
      if (action === 'data' || action === 'offers') {
        if (!current) throw new HttpError(409, '云端尚未初始化，请先从原本机迁移存档。')
        const admin = await authenticated(request, current.doc)
        const restricted = action === 'data' && (url.searchParams.get('conceal') === 'true' || current.doc.detailPasswordRequired && !admin && !await authenticated(request, current.doc, 'detail'))
        const hiddenFields = parseHiddenFields(current.doc.hiddenFields)
        return response({ data: restricted ? restrictedDetail(current.doc.data, hiddenFields) : action === 'data' && !admin ? withoutPrivateRankings(current.doc.data) : publicData(current.doc.data, action === 'offers'), detailVisibility: restricted ? { restricted: true, hiddenFields } : FULL_DETAIL, revision: current.entry.etag, authenticated: admin })
      }
      if (action === 'logout' || action === 'detail-logout') {
        await readBody(request)
        const role = action === 'logout' ? 'admin' : 'detail'
        const token = sessionToken(request, role)
        if (token) await repo.delete(`sessions/${digest(token)}`)
        if (role === 'admin') {
          const viewerToken = sessionToken(request, 'detail')
          if (viewerToken) await repo.delete(`sessions/${digest(viewerToken)}`)
          return response({ ok: true }, 200, [cookieFor('', 0), cookieFor('', 0, 'detail')])
        }
        return response({ ok: true }, 200, cookieFor('', 0, role))
      }
      if (action === 'bootstrap') {
        if (current) throw new HttpError(409, '云端已有存档，禁止重复初始化。请登录云端管理员并明确导入备份。')
        if (!options.setupToken || options.setupToken.length < 32) throw new HttpError(503, '站点所有者尚未配置 CLOUD_SETUP_TOKEN，请先按 CLOUD_DEPLOY.md 设置并重新部署。')
        await rateLimit(context.ip, 'bootstrap')
        const body = await readBody(request)
        if (typeof body.setupToken !== 'string' || body.setupToken.length > 256 || !equal(body.setupToken, options.setupToken)) throw new HttpError(403, '站点初始化令牌不正确。')
        if (body.sharingConfirmed !== true && body.publicReadConfirmed !== true) throw new HttpError(400, '请确认数据上云，以及录取模式会公开 Offer 名称与录取日期。')
        const data = inputData(body.data)
        const credential = body.credential !== undefined ? credentialFrom(body.credential) : await makeCredential(passwordFrom(body.password))
        const viewerCredential = body.viewerCredential === undefined || body.viewerCredential === null ? null : credentialFrom(body.viewerCredential)
        if (viewerCredential && equal(viewerCredential.hash, credential.hash) && viewerCredential.salt === credential.salt) throw new HttpError(400, '查看密码必须独立于管理员密码。')
        const doc: Document = { version: 1, data, credential, authEpoch: randomUUID(), viewerCredential, viewerEpoch: viewerCredential ? randomUUID() : null, detailPasswordRequired: true, detailPolicyVersion: DETAIL_POLICY_VERSION }
        const result = await repo.write(PLANNER_KEY, doc, null)
        if (!result.modified || !result.etag) throw new HttpError(409, '另一页面已初始化云端，请刷新并登录；未覆盖已有数据。')
        // If session creation fails the database still exists; a normal login can recover safely.
        return response({ ok: true, data, revision: result.etag }, 201, await newSession(doc))
      }
      if (!current) throw new HttpError(409, '云端尚未初始化，请先迁移本机存档。')
      if (action === 'login' || action === 'detail-login') {
        const role = action === 'login' ? 'admin' : 'detail'
        await rateLimit(context.ip, action)
        const body = await readBody(request)
        const password = passwordFrom(body.password)
        const credential = role === 'admin' ? options.modeAuth?.admin ?? current.doc.credential : viewerOf(current.doc)
        if (!credential) throw new HttpError(403, '尚未设置详细模式查看密码，请联系管理员在管理员模式中设置。')
        if (!await matches(password, credential)) throw new HttpError(401, '密码不正确，请重试。')
        return response({ ok: true }, 200, await newSession(current.doc, role))
      }
      if (!await authenticated(request, current.doc)) throw new HttpError(401, '管理员会话已失效，请返回模式选择重新登录。')
      const body = await readBody(request)
      if (action === 'switch-to-detail') {
        const viewerCookie = await newSession(current.doc, 'detail')
        const token = sessionToken(request)!
        await repo.delete(`sessions/${digest(token)}`)
        const previousViewer = sessionToken(request, 'detail')
        if (previousViewer) await repo.delete(`sessions/${digest(previousViewer)}`)
        // Clear both privileges in the browser; the old administrator token is revoked server-side.
        return response({ ok: true }, 200, [cookieFor('', 0), viewerCookie])
      }
      if (action === 'detail-access') {
        await rateLimit(context.ip, action)
        if (!await matches(passwordFrom(body.adminPassword), options.modeAuth?.admin ?? current.doc.credential)) throw new HttpError(401, '管理员密码不正确。')
        if (typeof body.passwordRequired !== 'boolean') throw new HttpError(400, '查看密码设置无效。')
        let hiddenFields: SensitiveField[]
        try { hiddenFields = parseHiddenFields(body.hiddenFields === undefined ? current.doc.hiddenFields : body.hiddenFields) } catch { throw new HttpError(400, '敏感信息选项无效。') }
        if (body.revision !== current.entry.etag) throw new HttpError(409, '访问设置已变化，请重新打开设置后重试。')
        if (!body.passwordRequired && body.sharingConfirmed !== true) throw new HttpError(400, '关闭密码将公开全部详细数据，请先确认。')
        if (body.passwordRequired && !viewerOf(current.doc)) throw new HttpError(400, '请先设置查看密码，再开启密码保护。')
        if (body.passwordRequired === current.doc.detailPasswordRequired && JSON.stringify(hiddenFields) === JSON.stringify(current.doc.hiddenFields)) return response({ ok: true, revision: current.entry.etag })
        await options.modeAuth?.requireLiveSession?.()
        const next: Document = { ...current.doc, detailPasswordRequired: body.passwordRequired, hiddenFields, viewerEpoch: randomUUID() }
        const result = await repo.write(PLANNER_KEY, next, current.entry.etag)
        if (!result.modified) throw new HttpError(409, '访问设置已变化，请重新打开设置后重试。')
        return response({ ok: true, revision: result.etag })
      }
      if (action === 'detail-password') {
        await rateLimit(context.ip, action)
        if (!await matches(passwordFrom(body.adminPassword), options.modeAuth?.admin ?? current.doc.credential)) throw new HttpError(401, '管理员密码不正确。')
        const password = passwordFrom(body.newPassword)
        if (await matches(password, options.modeAuth?.admin ?? current.doc.credential)) throw new HttpError(400, '查看密码不能与管理员密码相同。')
        const verifier = await makeCredential(password)
        if (options.modeAuth) {
          if (!options.modeAuth.setViewer) throw new HttpError(403, '此操作需要档案所有者。')
          await options.modeAuth.setViewer(verifier)
          return response({ ok: true })
        }
        const next: Document = { ...current.doc, viewerCredential: verifier, viewerEpoch: randomUUID() }
        const result = await repo.write(PLANNER_KEY, next, current.entry.etag)
        if (!result.modified) throw new HttpError(409, '云端状态已改变，请刷新后重试，查看密码未修改。')
        return response({ ok: true })
      }
      if (action === 'password') {
        if (options.modeAuth) throw new HttpError(403, '请通过账号栏修改登录密码，管理员模式使用同一个密码。')
        await rateLimit(context.ip, 'password')
        if (!await matches(passwordFrom(body.oldPassword), current.doc.credential)) throw new HttpError(401, '原密码不正确。')
        const password = passwordFrom(body.newPassword)
        if (current.doc.viewerCredential && await matches(password, current.doc.viewerCredential)) throw new HttpError(400, '管理员密码不能与查看密码相同。')
        const next: Document = { ...current.doc, credential: await makeCredential(password), authEpoch: randomUUID() }
        const result = await repo.write(PLANNER_KEY, next, current.entry.etag)
        if (!result.modified) throw new HttpError(409, '云端状态已改变，请刷新后重试，密码尚未变更。')
        return response({ ok: true }, 200, await newSession(next))
      }
      if (typeof body.revision !== 'string' || body.revision !== current.entry.etag) throw new HttpError(409, '另一设备已修改云端存档。当前修改未保存，请导出或保留草稿，再载入最新数据。')
      const data = serverStamped(current.doc.data, inputData(body.data), now())
      await options.validateSave?.(data)
      if (JSON.stringify(data) === JSON.stringify(current.doc.data)) return response({ data, revision: current.entry.etag })
      const result = await repo.write(PLANNER_KEY, { ...current.doc, data }, current.entry.etag)
      if (!result.modified || !result.etag) throw new HttpError(409, '保存期间另一设备已更新数据，当前修改未覆盖云端，请载入最新数据后重试。')
      return response({ data, revision: result.etag })
    } catch (failure) {
      if (failure instanceof HttpError) return response({ error: failure.message }, failure.status)
      // Never return SDK details, environment variables, credential records, or request bodies.
      return response({ error: '云端服务暂不可用，无法确认保存结果。请保留草稿并检查 Netlify Functions／Blobs 配置后重试。' }, 503)
    }
  }
}
