import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from 'node:crypto'
import { createInitialData, parseBackup } from '../src/lib/domain'
import { withoutPrivateRankings } from '../src/lib/rankingQueues'
import { extended } from '../src/lib/customization'
import type { Credential } from '../src/lib/auth'
import type { Entry, Repository } from './repository'
import { COOKIE_NAME, VIEWER_COOKIE_NAME, PLANNER_KEY, SITE_ORIGIN, createHandler, credentialFrom, HttpError, makeCredential, matches, passwordFrom, readBody, response, serverStamped } from './handler'
import type { CloudContext, Document, Options } from './handler'
import { DETAIL_POLICY_VERSION, upgradeHiddenFields } from '../src/lib/detailAccess'
import type { FeedbackMessage } from '../src/types'
import { changeAnnouncement, readAnnouncements } from './announcements'
import { changeNews, publicNews, readNews, submitNews } from './news'
import { validLocale } from '../src/lib/languages'
import { readCptFeed } from './cptCache'
import { CAPACITY_ERROR, exceedsAccountCapacity } from '../src/lib/accountCapacity'
import type { AccountPlan } from '../src/lib/accountCapacity'
import { LEGACY_COLLISION, NEEDS_QUESTIONS, VIEWER_COLLISION } from '../src/lib/securityQuestions'
import { answerFrom, challenge, parseRecovery, protectQuestions, validChallenge, type AccountSecret } from './recovery'

export const ACCOUNTS_KEY = 'accounts-control-v1'
export const ACCOUNT_COOKIE = 'flamescion_account'
export const SHARE_COOKIE = 'flamescion_shared_viewer'
const SESSION_MS = 8 * 60 * 60 * 1000
const CODE_MS = 60_000
const EDIT_GRANT_MS = 15 * 60_000
const hash = (value: string) => createHash('sha256').update(value).digest('hex')
const same = (a: string, b: string) => timingSafeEqual(Buffer.from(hash(a), 'hex'), Buffer.from(hash(b), 'hex'))
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const hex = (v: unknown, size: number): v is string => typeof v === 'string' && new RegExp(`^[a-f0-9]{${size}}$`).test(v)
const uuid = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9-]{36}$/.test(v)
interface Consent { nonce: string; hash: string; expires: number; attempts: number; redeemedBy?: string }
interface User extends AccountSecret { viewerCredential?: Credential; id: string; username: string; normalized: string; archiveKey: string; deleted: boolean; consent?: Consent; newRegistration?: boolean; cleanupPending?: boolean; operatorNote?: string; plan?: AccountPlan }
interface Invitation { id: string; hash: string; expires: number; maxUses: number; used: number; revoked: boolean }
interface Control { version: 1; operator: AccountSecret; users: User[]; invitations: Invitation[] }
interface AccountSession { role: 'user' | 'operator'; accountId?: string; epoch: string; expires: number; experience?: boolean }
interface Actor { session: AccountSession; tokenHash: string; user?: User }
export interface AccountOptions extends Options { enabled?: boolean; accountSetupToken?: string; allowEmptySetup?: boolean }

export function usernameFrom(value: unknown): { username: string; normalized: string } {
  if (typeof value !== 'string') throw new HttpError(400, '用户名需为3–32位字母、数字、下划线或连字符，并以字母开头。')
  const username = value.trim()
  if (!/^[A-Za-z][A-Za-z0-9_-]{2,31}$/.test(username)) throw new HttpError(400, '用户名需为3–32位字母、数字、下划线或连字符，并以字母开头。')
  return { username, normalized: username.toLowerCase() }
}
const profile = (user: User) => ({ id: user.id, username: user.username })
const archiveKey = (id: string) => `accounts/${id}/planner-v1`
export function accountRepository(repo: Repository, user: Pick<User, 'id' | 'archiveKey' | 'epoch'>): Repository {
  const key = (input: string) => input === PLANNER_KEY ? user.archiveKey : input.startsWith('sessions/') ? `accounts/${user.id}/epochs/${user.epoch}/${input}` : `accounts/${user.id}/${input}`
  return { read: input => repo.read(key(input)), write: (input, data, expected) => repo.write(key(input), data, expected), delete: input => repo.delete(key(input)) }
}
function parseControl(raw: unknown): Control {
  if (!object(raw) || raw.version !== 1 || !object(raw.operator) || !uuid(raw.operator.epoch) || !Array.isArray(raw.users) || raw.users.length > 1000 || !Array.isArray(raw.invitations) || raw.invitations.length > 1000) throw new Error('control')
  const ids = new Set<string>(), names = new Set<string>()
  const users = raw.users.map(value => {
    if (!object(value) || !uuid(value.id) || !uuid(value.epoch) || typeof value.deleted !== 'boolean') throw new Error('user')
    const name = usernameFrom(value.username)
    if (value.normalized !== name.normalized || value.normalized === 'admin' || ids.has(value.id) || names.has(name.normalized) || value.archiveKey !== archiveKey(value.id) && !(name.normalized === 'kiana' && value.archiveKey === PLANNER_KEY)) throw new Error('user scope')
    ids.add(value.id); names.add(name.normalized)
    let consent: Consent | undefined
    if (value.consent !== undefined) {
      const c = value.consent
      if (!object(c) || !hex(c.nonce, 32) || !hex(c.hash, 64) || typeof c.expires !== 'number' || !Number.isFinite(c.expires) || !Number.isInteger(c.attempts) || Number(c.attempts) < 0 || Number(c.attempts) > 5 || c.redeemedBy !== undefined && !hex(c.redeemedBy, 64)) throw new Error('consent')
      consent = { nonce: c.nonce, hash: c.hash, expires: c.expires, attempts: Number(c.attempts), ...(c.redeemedBy ? { redeemedBy: c.redeemedBy } : {}) }
    }
    if (value.newRegistration !== undefined && typeof value.newRegistration !== 'boolean' || value.cleanupPending !== undefined && typeof value.cleanupPending !== 'boolean') throw new Error('user flags')
    if (value.operatorNote !== undefined && (typeof value.operatorNote !== 'string' || value.operatorNote.length > 200)) throw new Error('operator note')
    if (value.plan !== undefined && value.plan !== 'limited' && value.plan !== 'unlimited') throw new Error('account plan')
    return { id: value.id, ...name, epoch: value.epoch, archiveKey: String(value.archiveKey), deleted: value.deleted, credential: credentialFrom(value.credential), recovery: parseRecovery(value.recovery), ...(value.viewerCredential === undefined ? {} : { viewerCredential: credentialFrom(value.viewerCredential) }), ...(consent ? { consent } : {}), ...(value.newRegistration === true ? { newRegistration: true } : {}), ...(value.cleanupPending === true ? { cleanupPending: true } : {}), ...(value.operatorNote !== undefined ? { operatorNote: value.operatorNote as string } : {}), ...(value.plan !== undefined ? { plan: value.plan as AccountPlan } : {}) }
  })
  const invitationIds = new Set<string>()
  const invitations = raw.invitations.map(v => {
    if (!object(v) || !uuid(v.id) || invitationIds.has(v.id) || !hex(v.hash, 64) || typeof v.expires !== 'number' || !Number.isFinite(v.expires) || !Number.isInteger(v.maxUses) || Number(v.maxUses) < 1 || Number(v.maxUses) > 1000 || !Number.isInteger(v.used) || Number(v.used) < 0 || Number(v.used) > Number(v.maxUses) || typeof v.revoked !== 'boolean') throw new Error('invitation')
    invitationIds.add(v.id)
    return { id: v.id, hash: v.hash, expires: v.expires, maxUses: Number(v.maxUses), used: Number(v.used), revoked: v.revoked }
  })
  return { version: 1, operator: { credential: credentialFrom(raw.operator.credential), epoch: raw.operator.epoch, recovery: parseRecovery(raw.operator.recovery) }, users, invitations }
}
function parseArchive(value: unknown): Document {
  if (!object(value) || value.version !== 1 || typeof value.authEpoch !== 'string' || value.authEpoch.length < 16 || value.detailPasswordRequired !== undefined && typeof value.detailPasswordRequired !== 'boolean') throw new Error('archive')
  const viewerCredential = value.viewerCredential == null ? null : credentialFrom(value.viewerCredential)
  if (viewerCredential && (typeof value.viewerEpoch !== 'string' || value.viewerEpoch.length < 16)) throw new Error('viewer epoch')
  return { version: 1, data: parseBackup(value.data), credential: credentialFrom(value.credential), authEpoch: value.authEpoch, viewerCredential, viewerEpoch: typeof value.viewerEpoch === 'string' ? value.viewerEpoch : null, detailPasswordRequired: value.detailPasswordRequired !== false, hiddenFields: upgradeHiddenFields(value.hiddenFields, value.detailPolicyVersion), detailPolicyVersion: DETAIL_POLICY_VERSION }
}
const accountCookie = (token: string, age = SESSION_MS / 1000) => `${ACCOUNT_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`
const clearModes = () => [COOKIE_NAME, VIEWER_COOKIE_NAME].map(name => `${name}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`)
function requestToken(request: Request): string | null {
  const token = request.headers.get('cookie')?.split(';').map(v => v.trim()).find(v => v.startsWith(`${ACCOUNT_COOKIE}=`))?.slice(ACCOUNT_COOKIE.length + 1)
  return hex(token, 64) ? token : null
}

export function createAccountHandler(repo: Repository, options: AccountOptions = {}) {
  const legacy = createHandler(repo, options)
  const now = options.now ?? Date.now
  const origin = new URL(options.origin ?? SITE_ORIGIN).origin
  async function control(): Promise<{ doc: Control; entry: Entry } | null> {
    const entry = await repo.read(ACCOUNTS_KEY)
    if (!entry) return null
    try { return { doc: parseControl(entry.data), entry } } catch { throw new HttpError(503, '账号存储校验失败，已停止操作；请保留数据库，不要重新初始化。') }
  }
  async function rateLimit(key: string, limit = 20) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const path = `account-limits/${hash(key)}`, entry = await repo.read(path), value = entry?.data
      const active = object(value) && typeof value.start === 'number' && now() - value.start < 15 * 60 * 1000 && typeof value.count === 'number'
      const count = active ? Number(value.count) : 0
      if (count >= limit) throw new HttpError(429, '尝试过于频繁，请15分钟后重试。')
      if ((await repo.write(path, { start: active ? value.start : now(), count: count + 1 }, entry?.etag ?? null)).modified) return
    }
    throw new HttpError(429, '请求过于密集，请稍后重试。')
  }
  async function actor(request: Request, doc: Control): Promise<Actor | null> {
    const token = requestToken(request)
    if (!token) return null
    const tokenHash = hash(token), raw = (await repo.read(`account-sessions/${tokenHash}`))?.data
    if (!object(raw) || typeof raw.expires !== 'number' || raw.expires <= now()) return null
    if (raw.experience !== undefined && typeof raw.experience !== 'boolean') return null
    if (raw.role === 'operator' && raw.epoch === doc.operator.epoch && !raw.experience) return { tokenHash, session: raw as unknown as AccountSession }
    const user = doc.users.find(u => !u.deleted && u.id === raw.accountId && u.epoch === raw.epoch)
    return raw.role === 'user' && user && (!raw.experience || user.normalized === 'test') ? { tokenHash, session: raw as unknown as AccountSession, user } : null
  }
  async function session(role: AccountSession['role'], epoch: string, accountId?: string, experience = false) {
    const token = randomBytes(32).toString('hex')
    const result = await repo.write(`account-sessions/${hash(token)}`, { role, epoch, expires: now() + SESSION_MS, ...(accountId ? { accountId } : {}), ...(experience ? { experience: true } : {}) } satisfies AccountSession, null)
    if (!result.modified) throw new HttpError(503, '无法创建账号会话，请重新登录。')
    return accountCookie(token)
  }
  async function storeControl(doc: Control, expected: string) {
    const result = await repo.write(ACCOUNTS_KEY, doc, expected)
    if (!result.modified || !result.etag) throw new HttpError(409, '账号状态已变化，请重新读取后重试；未覆盖其他操作。')
    return result.etag
  }
  // Account password, answer verifiers and any replacement viewer verifier share one CAS.
  // The legacy viewer verifier remains effective until the owner explicitly changes it.
  async function legacyArchive(user: User) {
    const entry = await repo.read(user.archiveKey)
    if (!entry) throw new HttpError(503, '用户档案不可用。')
    return parseArchive(entry.data)
  }
  async function distinctFromViewer(user: User | undefined, password: string) {
    if (!user) return
    const viewer = user.viewerCredential ?? (await legacyArchive(user)).viewerCredential
    if (viewer && await matches(password, viewer)) throw new HttpError(400, VIEWER_COLLISION)
  }
  async function rotate(current: { doc: Control; entry: Entry }, principal: User | 'operator', patch: Partial<Pick<AccountSecret, 'credential' | 'recovery'>>) {
    const epoch = randomUUID(), update = { ...patch, epoch }
    await storeControl(principal === 'operator' ? { ...current.doc, operator: { ...current.doc.operator, ...update } }
      : { ...current.doc, users: current.doc.users.map(u => u.id === principal.id ? { ...u, ...update, consent: undefined } : u) }, current.entry.etag)
    return epoch
  }
  function requireOperator(value: Actor | null): Actor {
    if (value?.session.role !== 'operator') throw new HttpError(403, '此操作需要平台管理账号。')
    return value
  }
  function target(doc: Control, value: unknown): User {
    const user = doc.users.find(u => u.id === value && !u.deleted)
    if (!user) throw new HttpError(404, '用户不存在或已删除。')
    return user
  }

  async function purge(user: User): Promise<boolean> {
    try {
      await repo.delete(user.archiveKey)
      // Deletion has already revoked every epoch. Cleanup bookkeeping must never re-enable the user.
      for (let n = 0; n < 5; n++) {
        const latest = await control()
        if (!latest) return false
        const result = await repo.write(ACCOUNTS_KEY, { ...latest.doc, users: latest.doc.users.map(u => u.id === user.id && u.deleted ? { ...u, cleanupPending: false } : u) }, latest.entry.etag)
        if (result.modified) return true
      }
    } catch { /* Disabled account remains inaccessible; admin can retry physical cleanup. */ }
    return false
  }

  return async (request: Request, context: CloudContext): Promise<Response> => {
    const url = new URL(request.url), action = url.searchParams.get('action') ?? 'status'
    if (action === 'cpt-reference') {
      if (request.method !== 'GET') return response({ error: '请求方法不受支持。' }, 405)
      try { return response({ feed: await readCptFeed(repo, now()) }) }
      catch { return response({ error: 'CPT自动更新暂不可用，保留内置参考。' }, 503) }
    }
    if (action === 'announcements') {
      if (request.method !== 'GET') return response({ error: '请求方法不受支持。' }, 405)
      try { return response({ messages: options.enabled ? (await readAnnouncements(repo)).messages : [] }) }
      catch (failure) { return response({ error: failure instanceof HttpError ? failure.message : '公告读取失败，请稍后重试。' }, 503) }
    }
    if (action === 'news' || action === 'news-status') {
      if (request.method !== 'GET') return response({ error: '请求方法不受支持。' }, 405)
      const language = url.searchParams.get('language') ?? 'zh-CN'
      if (!validLocale(language)) return response({ error: '请选择至少一种有效的动向语言，不能重复。' }, 400)
      try { return response(options.enabled ? await publicNews(repo, action === 'news-status', language) : action === 'news-status' ? { updates: [] } : { articles: [] }) }
      catch (failure) { return response({ error: failure instanceof HttpError ? failure.message : '最新动向暂不可用。' }, 503) }
    }
    if (!options.enabled) return action === 'account-status' ? response({ enabled: false }) : legacy(request, context)
    try {
      const shareActions: Record<string, string> = { 'share-status': 'status', 'share-login': 'detail-login', 'share-logout': 'detail-logout', 'share-data': 'data', 'share-offers': 'offers' }
      const methods: Record<string, string> = { 'share-status': 'GET', 'share-login': 'POST', 'share-logout': 'POST', 'share-data': 'GET', 'share-offers': 'GET', 'account-status': 'GET', 'account-setup': 'POST', 'account-login': 'POST', 'account-register': 'POST', 'account-logout': 'POST', 'account-password': 'POST', 'account-delete-intent': 'POST', 'account-delete': 'POST', 'user-feedback': 'POST', 'operator-feedback': 'GET', 'operator-feedback-resolve': 'POST', 'operator-feedback-delete': 'POST', 'user-code': 'POST', 'operator-users': 'GET', 'operator-invites': 'GET', 'operator-invite': 'POST', 'operator-revoke': 'POST', 'operator-delete': 'POST', 'operator-data': 'GET', 'operator-authorize': 'POST', 'operator-save': 'PUT' }
      Object.assign(methods, { 'operator-announcements': 'GET', 'operator-announcement-send': 'POST', 'operator-announcement-remind': 'POST', 'operator-announcement-delete': 'POST' })
      Object.assign(methods, { 'operator-user-note': 'POST', 'account-experience': 'POST', 'account-register-direct': 'POST', 'account-upgrade': 'POST', 'account-security-setup': 'POST', 'account-recovery-questions': 'POST', 'account-recovery-reset': 'POST' })
      Object.assign(methods, { 'user-news-submit': 'POST', 'operator-news': 'GET', 'operator-news-save': 'POST', 'operator-news-delete': 'POST' })
      const method = methods[action]
      if (method && request.method !== method) throw new HttpError(405, '请求方法不受支持。')
      if (request.method !== 'GET') {
        if (!context.production) throw new HttpError(403, '预览部署禁止写入生产数据库。')
        if (request.headers.get('origin') !== origin) throw new HttpError(403, '请求来源无效。')
      }
      const current = await control(), auth = current ? await actor(request, current.doc) : null
      const secret = auth?.user ?? (auth?.session.role === 'operator' ? current?.doc.operator : undefined)
      const needsRecovery = !!auth && !auth.session.experience && !secret?.recovery
      if (action === 'account-status') {
        let needsSetup = false
        // v1.2 registrations predate newRegistration. Migrated reserved accounts are not new-user targets.
        if (!needsRecovery && auth?.user && (auth.user.newRegistration || !['kiana', 'test'].includes(auth.user.normalized))) {
          const raw = await repo.read(auth.user.archiveKey)
          if (!raw) throw new HttpError(503, '用户档案不可用。')
          const archive = parseArchive(raw.data)
          needsSetup = !auth.user.viewerCredential && !archive.viewerCredential && archive.detailPasswordRequired
        }
        return response({ enabled: true, initialized: !!current, setupAvailable: (options.accountSetupToken?.length ?? 0) >= 32, account: auth?.user ? { ...profile(auth.user), role: 'user', needsSetup, needsRecovery, plan: auth.user.plan ?? 'unlimited', experience: auth.session.experience === true } : auth?.session.role === 'operator' ? { username: 'admin', role: 'operator', needsRecovery } : null })
      }
      if (action === 'account-setup') {
        if (current) throw new HttpError(409, '账号系统已初始化，禁止重复覆盖。')
        await rateLimit(`setup:${context.ip}`)
        const body = await readBody(request)
        if (!options.accountSetupToken || options.accountSetupToken.length < 32 || typeof body.setupToken !== 'string' || body.setupToken.length > 256 || !same(body.setupToken, options.accountSetupToken)) throw new HttpError(403, '账号初始化令牌无效或未配置。')
        if (body.copyConfirmed !== true) throw new HttpError(400, '请确认将现有存档绑定Kiana并复制独立test档案。')
        let source = await repo.read(PLANNER_KEY)
        if (!source && options.allowEmptySetup) {
          // Only the isolated local service opts in. Production never creates a replacement Kiana archive.
          const doc: Document = { version: 1, data: createInitialData(), credential: await makeCredential(passwordFrom(body.sourceAdminPassword)), authEpoch: randomUUID(), viewerCredential: null, viewerEpoch: null, detailPasswordRequired: true }
          await repo.write(PLANNER_KEY, doc, null)
          source = await repo.read(PLANNER_KEY)
        }
        if (!source) throw new HttpError(409, '请先完成原存档初始化，再创建账号；不会自动新建空白Kiana覆盖原数据。')
        const original = parseArchive(source.data)
        if (!await matches(passwordFrom(body.sourceAdminPassword), original.credential)) throw new HttpError(401, '原存档管理员密码不正确。')
        const [kianaCredential, testCredential, operatorCredential] = await Promise.all([body.kianaPassword, body.testPassword, body.operatorPassword].map(v => makeCredential(passwordFrom(v))))
        const kiana: User = { id: randomUUID(), username: 'Kiana', normalized: 'kiana', archiveKey: PLANNER_KEY, credential: kianaCredential, epoch: randomUUID(), deleted: false }
        const test: User = { id: randomUUID(), username: 'test', normalized: 'test', archiveKey: '', credential: testCredential, epoch: randomUUID(), deleted: false }; test.archiveKey = archiveKey(test.id)
        const copied = await repo.write(test.archiveKey, structuredClone(source.data), null)
        if (!copied.modified) throw new HttpError(409, '测试副本创建冲突，请重试。')
        // No rewrite of the legacy document, including unknown future metadata and original credentials.
        const doc: Control = { version: 1, operator: { credential: operatorCredential, epoch: randomUUID() }, users: [kiana, test], invitations: [] }
        if (!(await repo.write(ACCOUNTS_KEY, doc, null)).modified) {
          await repo.delete(test.archiveKey)
          throw new HttpError(409, '另一页面已完成账号初始化，请登录；未覆盖现有账号。')
        }
        return response({ ok: true }, 201)
      }
      if (!current) throw new HttpError(409, '账号系统尚未初始化，请由所有者操作。')
      if (action.startsWith('share-')) {
        const mapped = shareActions[action]
        if (!mapped) throw new HttpError(404, '接口不存在。')
        const { normalized } = usernameFrom(url.searchParams.get('publicUser'))
        const user = current.doc.users.find(u => !u.deleted && u.normalized === normalized)
        if (!user) throw new HttpError(404, '只读分享页面不可用。')
        // Sharing is a separate viewer-only principal. Never forward account/admin/mode cookies.
        const headers = new Headers(request.headers)
        const token = headers.get('cookie')?.split(';').map(v => v.trim()).find(v => v.startsWith(`${SHARE_COOKIE}=`))?.slice(SHARE_COOKIE.length + 1)
        headers.delete('cookie')
        if (hex(token, 64)) headers.set('cookie', `${VIEWER_COOKIE_NAME}=${token}`)
        const sharedUrl = new URL(request.url); sharedUrl.search = new URLSearchParams({ action: mapped, ...(url.searchParams.get('conceal') === 'true' ? { conceal: 'true' } : {}) }).toString()
        const init: RequestInit & { duplex: 'half' } = { method: request.method, headers, body: request.method === 'GET' ? undefined : request.body, duplex: 'half' }
        const scoped = accountRepository(repo, { ...user, id: `${user.id}/sharing` })
        const result = await createHandler(scoped, { ...options, setupToken: undefined, modeAuth: { admin: user.credential, viewer: user.viewerCredential } })(new Request(sharedUrl, init), context)
        if (action === 'share-data' && result.status === 401) return response({ error: '查看会话已失效，请返回模式选择并输入查看密码。' }, 401)
        if (action === 'share-login' && result.status === 403) return response({ error: '尚未设置查看密码，请联系档案所有者。' }, 403)
        if (action === 'share-status' && result.ok) {
          const status = await result.json()
          return response({ initialized: status.initialized, detailPasswordSet: status.detailPasswordSet, detailPasswordRequired: status.detailPasswordRequired, username: user.username })
        }
        const outgoing = new Headers(result.headers); outgoing.delete('set-cookie')
        for (const cookie of result.headers.getSetCookie()) outgoing.append('set-cookie', cookie.replace(`${VIEWER_COOKIE_NAME}=`, `${SHARE_COOKIE}=`))
        return new Response(result.body, { status: result.status, headers: outgoing })
      }
      if (action === 'account-recovery-questions' || action === 'account-recovery-reset') {
        if (auth?.session.experience) throw new HttpError(403, '请退出体验账号后再找回本人的密码。')
        const lookup = action === 'account-recovery-questions'
        await rateLimit(action + ':' + context.ip)
        const body = await readBody(request), { normalized } = usernameFrom(body.username)
        const user = current.doc.users.find(u => !u.deleted && u.normalized === normalized)
        const principal = normalized === 'admin' ? 'operator' : user
        const target = principal === 'operator' ? current.doc.operator : principal
        const signer = target ?? current.doc.operator
        if (lookup) return response(challenge(signer, normalized, now(), target?.recovery))
        await rateLimit('reset-target:' + (target ? normalized : 'unknown:' + hash(normalized).slice(0,2)), 5)
        const index = body.index, valid = validChallenge(body.challenge, signer, normalized, now())
        const row = valid && typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < 3 ? target?.recovery?.[index] : undefined
        const correct = await matches(answerFrom(body.answer), row?.verifier ?? signer.credential)
        if (!principal || !row || !correct) throw new HttpError(401, '无法验证安保答案，请检查账号和答案，或重新获取问题。')
        const next = passwordFrom(body.newPassword)
        await distinctFromViewer(user,next)
        const credential = await makeCredential(next)
        if (!validChallenge(body.challenge, signer, normalized, now())) throw new HttpError(401, '验证已过期，请重新获取问题。')
        await rotate(current,principal,{ credential })
        return response({ ok: true }) // No automatic login or mode grant after recovery.
      }
      if (action === 'account-login') {
        await rateLimit(`login:${context.ip}`)
        const body = await readBody(request), { normalized } = usernameFrom(body.username), password = passwordFrom(body.password)
        const user = current.doc.users.find(u => u.normalized === normalized && !u.deleted)
        const credential = normalized === 'admin' ? current.doc.operator.credential : user?.credential ?? current.doc.operator.credential
        const valid = await matches(password, credential)
        if (!valid || normalized !== 'admin' && !user) throw new HttpError(401, '用户名或登录密码不正确。')
        const cookie = normalized === 'admin' ? await session('operator', current.doc.operator.epoch) : await session('user', user!.epoch, user!.id)
        const previous = requestToken(request)
        if (previous) await repo.delete(`account-sessions/${hash(previous)}`)
        return response({ ok: true }, 200, [cookie, ...clearModes()])
      }
      if (action === 'account-experience') {
        await rateLimit(`experience:${context.ip}`)
        await readBody(request)
        // The target is fixed server-side; never initialize, copy or change this shared account.
        const user = current.doc.users.find(u => u.normalized === 'test' && !u.deleted)
        if (!user || !await repo.read(user.archiveKey)) throw new HttpError(503, '体验账号暂不可用，请稍后重试。')
        const logoutUrl = new URL(request.url); logoutUrl.searchParams.set('action', 'logout')
        const cleared = await createHandler(accountRepository(repo, user), options)(new Request(logoutUrl, { method: 'POST', headers: request.headers, body: '{}' }), context)
        if (!cleared.ok) return cleared
        const cookie = await session('user', user.epoch, user.id, true)
        const previous = requestToken(request)
        if (previous) await repo.delete(`account-sessions/${hash(previous)}`)
        return response({ ok: true }, 200, [cookie, ...clearModes()])
      }
      if (action === 'account-register' || action === 'account-register-direct') {
        await rateLimit(`register:${context.ip}`)
        const direct = action === 'account-register-direct'
        const body = await readBody(request), name = usernameFrom(body.username)
        if (['admin', 'kiana', 'test'].includes(name.normalized) || current.doc.users.some(u => u.normalized === name.normalized) || current.doc.users.length >= 1000) throw new HttpError(400, '用户名不可用或激活码无效。')
        const invitation = !direct && typeof body.activationCode === 'string' && body.activationCode.length <= 256 ? current.doc.invitations.find(i => same(i.hash, hash(String(body.activationCode).trim()))) : undefined
        if (!direct && (!invitation || invitation.revoked || invitation.expires <= now() || invitation.used >= invitation.maxUses)) throw new HttpError(400, '用户名不可用或激活码无效。')
        const password = passwordFrom(body.password), recovery = await protectQuestions(body.questions)
        const credential = await makeCredential(password), id = randomUUID()
        const data = extended(createInitialData()); data.programs = []
        const archive: Document = { version: 1, data, credential, authEpoch: randomUUID(), viewerCredential: null, viewerEpoch: null, detailPasswordRequired: true }
        if (!(await repo.write(archiveKey(id), archive, null)).modified) throw new HttpError(409, '账号创建冲突，请重试。')
        const user: User = { id, ...name, credential, recovery, epoch: randomUUID(), archiveKey: archiveKey(id), deleted: false, newRegistration: true, plan: direct ? 'limited' : 'unlimited' }
        const doc: Control = { ...current.doc, users: [...current.doc.users, user], invitations: current.doc.invitations.map(i => i.id === invitation?.id ? { ...i, used: i.used + 1 } : i) }
        // A rejected/lost storage response does not prove that the CAS failed to commit.
        // Keep the archive: unreferenced drafts are private, whereas deleting here could destroy a committed account.
        if (invitation && invitation.expires <= now()) throw new HttpError(400, '用户名不可用或激活码无效。')
        await storeControl(doc, current.entry.etag)
        return response({ ok: true, account: profile(user) }, 201, [await session('user', user.epoch, user.id), ...clearModes()])
      }
      if (action === 'account-logout') {
        await readBody(request)
        const token = requestToken(request)
        if (token) await repo.delete(`account-sessions/${hash(token)}`)
        if (auth?.user) {
          const logoutUrl = new URL(request.url); logoutUrl.searchParams.set('action', 'logout')
          const result = await createHandler(accountRepository(repo, auth.user), options)(new Request(logoutUrl, { method: 'POST', headers: request.headers, body: '{}' }), context)
          if (!result.ok) return result
        }
        return response({ ok: true }, 200, [accountCookie('', 0), ...clearModes()])
      }
      if (action === 'offers' && request.method === 'GET' && url.searchParams.has('publicUser')) {
        const { normalized } = usernameFrom(url.searchParams.get('publicUser'))
        const user = current.doc.users.find(u => u.normalized === normalized && !u.deleted)
        if (!user) throw new HttpError(404, '公开录取页面不可用。')
        return createHandler(accountRepository(repo, user), options)(request, context)
      }
      if (!auth) throw new HttpError(401, '账号会话已失效，请重新登录。')
      const requireLiveSession = async () => {
        const latest = await control(), still = latest && await actor(request,latest.doc)
        if (!still || still.tokenHash !== auth.tokenHash || still.session.epoch !== auth.session.epoch) throw new HttpError(401, '账号会话已失效，请重新登录。')
      }
      if (action === 'account-security-setup') {
        if (auth.session.experience || !secret) throw new HttpError(403, '请使用本人的登录密码设置安保问题。')
        if (secret.recovery) throw new HttpError(409, '安保问题已设置，请勿重复提交。')
        await rateLimit('security-setup:' + auth.session.epoch)
        const body = await readBody(request), password = passwordFrom(body.password)
        if (!await matches(password,secret.credential)) throw new HttpError(401, '用户名或登录密码不正确。')
        let next = password
        if (auth.user) {
          const archive = await legacyArchive(auth.user), viewer = auth.user.viewerCredential ?? archive.viewerCredential
          // Some old accounts reused a shared viewer password for sign-in. Knowledge of that
          // shared password alone must not grant ownership during the migration.
          if (viewer && await matches(password,viewer)) {
            if (!body.newPassword || !body.legacyAdminPassword || !await matches(passwordFrom(body.legacyAdminPassword),archive.credential)) throw new HttpError(400, LEGACY_COLLISION)
            next = passwordFrom(body.newPassword)
            if (await matches(next,viewer)) throw new HttpError(400, VIEWER_COLLISION)
          }
        }
        const recovery = await protectQuestions(body.questions)
        const patch = { recovery, ...(next !== password ? { credential: await makeCredential(next) } : {}) }
        await requireLiveSession()
        const epoch = await rotate(current,auth.session.role === 'operator' ? 'operator' : auth.user!,patch)
        return response({ ok: true }, 200, [await session(auth.session.role,epoch,auth.user?.id), ...clearModes()])
      }
      if (needsRecovery) throw new HttpError(403, NEEDS_QUESTIONS)
      if (auth.session.experience && !auth.user?.recovery && !['status','data','offers','detail-login','detail-logout','logout'].includes(action)) throw new HttpError(403, '请由体验账号所有者先登录并设置安保问题。')
      if (auth.session.experience && ['password', 'detail-password', 'detail-access', 'account-password', 'account-delete-intent', 'account-delete', 'user-code', 'account-upgrade', 'user-feedback', 'user-news-submit'].includes(action)) throw new HttpError(403, '体验会话仅供浏览；请登录自己的账号使用此功能。管理员模式仍需管理密码。')
      if (action === 'account-upgrade') {
        if (!auth.user) throw new HttpError(403, '仅普通账号可以兑换扩容。')
        await rateLimit(`upgrade:${auth.user.id}:${context.ip}`)
        const body = await readBody(request)
        // An already-unlimited account must not consume another invitation on retries.
        if (auth.user.plan !== 'limited') return response({ ok: true, plan: 'unlimited' })
        const invitation = typeof body.activationCode === 'string' && body.activationCode.length <= 256 ? current.doc.invitations.find(i => same(i.hash, hash(String(body.activationCode).trim()))) : undefined
        if (!invitation || invitation.revoked || invitation.expires <= now() || invitation.used >= invitation.maxUses) throw new HttpError(400, '激活码无效、已用完或已过期。')
        await storeControl({ ...current.doc, users: current.doc.users.map(u => u.id === auth.user!.id ? { ...u, plan: 'unlimited' } : u), invitations: current.doc.invitations.map(i => i.id === invitation.id ? { ...i, used: i.used + 1 } : i) }, current.entry.etag)
        return response({ ok: true, plan: 'unlimited' })
      }
      if (['user-news-submit', 'operator-news', 'operator-news-save', 'operator-news-delete'].includes(action)) {
        const submitting = action === 'user-news-submit'
        if (submitting ? !auth.user : auth.session.role !== 'operator') throw new HttpError(403, submitting ? '仅登录用户可以投稿。' : '此操作需要平台管理账号。')
        if (action === 'operator-news') return response(await readNews(repo))
        const body = await readBody(request)
        await rateLimit(`news:${auth.user?.id ?? auth.tokenHash}`)
        const authorize = async () => {
          const latest = await control(), still = latest ? await actor(request, latest.doc) : null
          if (submitting ? !still?.user || still.user.id !== auth.user!.id : still?.session.role !== 'operator') throw new HttpError(401, '账号会话已失效，请重新登录。')
        }
        await authorize()
        return submitting ? await submitNews(repo, body, auth.user!, now(), authorize) : await changeNews(repo, action, body, now(), authorize)
      }
      if (['operator-announcements', 'operator-announcement-send', 'operator-announcement-remind', 'operator-announcement-delete'].includes(action)) {
        requireOperator(auth)
        if (action === 'operator-announcements') return response(await readAnnouncements(repo))
        const body = await readBody(request)
        await rateLimit(`announcements:${auth.tokenHash}`)
        // Revalidate the operator session immediately before the CAS mutation.
        const latest = await control()
        requireOperator(latest ? await actor(request, latest.doc) : null)
        return await changeAnnouncement(repo, action, body, now())
      }
      if (action === 'account-delete-intent' || action === 'account-delete') {
        if (!auth.user) throw new HttpError(403, 'admin账号不可注销。')
        const body = await readBody(request)
        await rateLimit(`delete:${auth.user.id}:${context.ip}`)
        if (body.username !== auth.user.username || body.confirmed !== true) throw new HttpError(400, '账号身份或注销确认不匹配，请重新打开注销窗口。')
        const path = `account-deletions/${auth.tokenHash}`
        const entry = await repo.read(path)
        if (action === 'account-delete-intent') {
          if (!await matches(passwordFrom(body.password), auth.user.credential)) throw new HttpError(401, '登录密码不正确，账号未注销。')
          const confirmation = randomBytes(32).toString('hex')
          const result = await repo.write(path, { hash: hash(confirmation), accountId: auth.user.id, epoch: auth.user.epoch, expires: now() + 300_000, used: false }, entry?.etag ?? null)
          if (!result.modified) throw new HttpError(409, '注销确认已变化，请重新验证。')
          return response({ confirmation })
        }
        const proof = entry?.data
        if (!entry || !object(proof) || proof.used !== false || proof.accountId !== auth.user.id || proof.epoch !== auth.user.epoch || typeof proof.expires !== 'number' || proof.expires <= now() || !hex(proof.hash, 64) || !hex(body.confirmation, 64) || !same(proof.hash, hash(body.confirmation))) throw new HttpError(403, '注销确认已失效，请重新验证登录密码。')
        if (!(await repo.write(path, { ...proof, used: true }, entry.etag)).modified) throw new HttpError(409, '注销确认已使用，请重新验证。')
        const latest = await control(), still = latest ? await actor(request, latest.doc) : null
        if (!latest || !still?.user || still.user.id !== auth.user.id) throw new HttpError(401, '账号会话已失效，请重新登录。')
        await storeControl({ ...latest.doc, users: latest.doc.users.map(u => u.id === auth.user!.id ? { ...u, deleted: true, cleanupPending: true, recovery: undefined, viewerCredential: undefined, epoch: randomUUID(), consent: undefined } : u) }, latest.entry.etag)
        const cleaned = await purge(auth.user)
        return response({ ok: true, cleanupPending: !cleaned }, 200, [accountCookie('', 0), ...clearModes()])
      }
      if (['user-feedback', 'operator-feedback', 'operator-feedback-resolve', 'operator-feedback-delete'].includes(action)) {
        if (action !== 'user-feedback') requireOperator(auth)
        else if (!auth.user) throw new HttpError(403, '仅普通用户可以提交反馈。')
        const key = 'feedback-inbox-v1'
        const readInbox = async () => {
          const entry = await repo.read(key), raw = entry?.data
          if (entry && (!object(raw) || raw.version !== 1 || !Array.isArray(raw.messages) || raw.messages.length > 5000)) throw new HttpError(503, '反馈存储暂不可用。')
          const messages = (object(raw) ? raw.messages : []) as FeedbackMessage[]
          if (messages.some(m => !object(m) || !uuid(m.id) || !uuid(m.accountId) || typeof m.username !== 'string' || typeof m.content !== 'string' || m.content.length > 4000 || typeof m.createdAt !== 'string' || !Number.isFinite(Date.parse(m.createdAt)) || m.resolved !== undefined && typeof m.resolved !== 'boolean')) throw new HttpError(503, '反馈存储暂不可用。')
          return { entry, messages }
        }
        if (action === 'operator-feedback') {
          const offset = Number(url.searchParams.get('offset') ?? 0)
          if (!Number.isSafeInteger(offset) || offset < 0 || offset > 5000) throw new HttpError(400, '反馈分页参数无效。')
          const { entry, messages } = await readInbox(), newest = [...messages].reverse()
          return response({ messages: newest.slice(offset, offset + 50).map(m => ({ ...m, resolved: m.resolved === true })), next: offset + 50 < newest.length ? offset + 50 : null, revision: entry?.etag ?? null })
        }
        const body = await readBody(request)
        if (action !== 'user-feedback') {
          const { entry, messages } = await readInbox()
          if (!uuid(body.id)) throw new HttpError(400, '反馈标识无效。')
          if (!entry || body.revision !== entry.etag) throw new HttpError(409, '反馈列表已变化，请刷新后重试。')
          if (!messages.some(m => m.id === body.id)) throw new HttpError(404, '反馈不存在或已删除。')
          if (action === 'operator-feedback-delete' && body.confirmed !== true) throw new HttpError(400, '请确认永久删除这条反馈。')
          const updated = action === 'operator-feedback-delete' ? messages.filter(m => m.id !== body.id) : messages.map(m => m.id === body.id ? { ...m, resolved: true } : m)
          if (!(await repo.write(key, { version: 1, messages: updated }, entry.etag)).modified) throw new HttpError(409, '反馈列表已变化，请刷新后重试。')
          return response({ ok: true })
        }
        if (typeof body.content !== 'string' || !body.content.trim() || body.content.length > 4000) throw new HttpError(400, '反馈请输入1–4000字。')
        await rateLimit(`feedback:${auth.user!.id}`)
        const message: FeedbackMessage = { id: randomUUID(), accountId: auth.user!.id, username: auth.user!.username, createdAt: new Date(now()).toISOString(), content: body.content.trim() }
        for (let n = 0; n < 5; n++) {
          const { entry, messages } = await readInbox()
          if (messages.length >= 5000) throw new HttpError(409, '反馈箱已满，请联系管理员。')
          const latest = await control()
          if (!latest || !(await actor(request, latest.doc))?.user) throw new HttpError(401, '账号会话已失效，请重新登录。')
          if ((await repo.write(key, { version: 1, messages: [...messages, message] }, entry?.etag ?? null)).modified) return response({ ok: true }, 201)
        }
        throw new HttpError(409, '反馈提交冲突，请保留内容后重试。')
      }
      if (action === 'account-password') {
        if (!auth.user) throw new HttpError(403, '平台密码请由所有者在服务端维护。')
        const body = await readBody(request)
        await rateLimit(`password:${auth.user.id}:${context.ip}`)
        if (!await matches(passwordFrom(body.oldPassword), auth.user.credential)) throw new HttpError(401, '原登录密码不正确。')
        const next = passwordFrom(body.newPassword)
        await distinctFromViewer(auth.user,next)
        const credential = await makeCredential(next)
        await requireLiveSession()
        const epoch = await rotate(current,auth.user,{ credential })
        return response({ ok: true }, 200, [await session('user', epoch, auth.user.id), ...clearModes()])
      }
      if (action === 'user-code') {
        if (!auth.user) throw new HttpError(403, '只有用户本人可生成动态验证码。')
        await readBody(request)
        const scoped = createHandler(accountRepository(repo, auth.user), options)
        const status = await scoped(new Request(new URL('/api/cloud?action=status', origin), { headers: request.headers }), context)
        if (!(await status.json()).authenticated) throw new HttpError(403, '请先进入管理员模式，再生成动态验证码。')
        await rateLimit(`code:${auth.user.id}:${context.ip}`)
        const code = String(randomInt(1_000_000)).padStart(6, '0'), nonce = randomBytes(16).toString('hex'), expires = now() + CODE_MS
        const consent: Consent = { nonce, hash: hash(`${nonce}:${code}`), expires, attempts: 0 }
        await storeControl({ ...current.doc, users: current.doc.users.map(u => u.id === auth.user!.id ? { ...u, consent } : u) }, current.entry.etag)
        return response({ code, expires, serverNow: now() })
      }
      if (action.startsWith('operator-')) {
        requireOperator(auth)
        if (action === 'operator-users') return response({ users: current.doc.users.filter(u => !u.deleted || u.cleanupPending).map(u => ({ ...profile(u), operatorNote: u.operatorNote ?? '', ...(u.deleted ? { cleanupPending: true } : {}) })), revision: current.entry.etag })
        if (action === 'operator-invites') return response({ invitations: current.doc.invitations.map(({ hash: _hash, ...safe }) => safe), revision: current.entry.etag })
        const body = request.method === 'GET' ? {} : await readBody(request)
        if (action === 'operator-user-note') {
          if (typeof body.note !== 'string' || body.note.length > 200) throw new HttpError(400, '账号备注最多200字。')
          await rateLimit(`user-note:${auth.tokenHash}`)
          const latest = await control()
          requireOperator(latest ? await actor(request, latest.doc) : null)
          if (!latest || body.revision !== latest.entry.etag) throw new HttpError(409, '账号状态已变化，请重新读取后重试；未覆盖其他操作。')
          const user = target(latest.doc, body.accountId), note = body.note.trim()
          if ((user.operatorNote ?? '') === note) return response({ ok: true, revision: latest.entry.etag })
          const revision = await storeControl({ ...latest.doc, users: latest.doc.users.map(u => u.id === user.id ? { ...u, operatorNote: note } : u) }, latest.entry.etag)
          return response({ ok: true, revision })
        }
        if (action === 'operator-invite') {
          if (current.doc.invitations.length >= 1000 || body.revision !== current.entry.etag) throw new HttpError(409, '请刷新激活码列表后重试。')
          const maxUses = body.maxUses ?? 1, hours = body.hours ?? 24
          if (!Number.isInteger(maxUses) || Number(maxUses) < 1 || Number(maxUses) > 1000 || typeof hours !== 'number' || !Number.isFinite(hours) || hours <= 0 || hours > 8760) throw new HttpError(400, '激活码次数或有效期无效。')
          const code = randomBytes(24).toString('hex'), invite: Invitation = { id: randomUUID(), hash: hash(code), expires: now() + hours * 3600_000, maxUses: Number(maxUses), used: 0, revoked: false }
          const revision = await storeControl({ ...current.doc, invitations: [...current.doc.invitations, invite] }, current.entry.etag)
          return response({ code, id: invite.id, revision }, 201)
        }
        if (action === 'operator-revoke') {
          if (body.revision !== current.entry.etag || !current.doc.invitations.some(i => i.id === body.id)) throw new HttpError(409, '请刷新激活码列表后重试。')
          await storeControl({ ...current.doc, invitations: current.doc.invitations.map(i => i.id === body.id ? { ...i, revoked: true } : i) }, current.entry.etag)
          return response({ ok: true })
        }
        const user = action === 'operator-delete' ? current.doc.users.find(u => u.id === body.accountId) : target(current.doc, request.method === 'GET' ? url.searchParams.get('accountId') : body.accountId)
        if (!user) throw new HttpError(404, '用户不存在或已删除。')
        if (action === 'operator-delete') {
          if (body.username !== user.username || body.revision !== current.entry.etag) throw new HttpError(409, '删除确认或账号版本不匹配，请重新读取。')
          if (!user.deleted) await storeControl({ ...current.doc, users: current.doc.users.map(u => u.id === user.id ? { ...u, deleted: true, cleanupPending: true, recovery: undefined, viewerCredential: undefined, epoch: randomUUID(), consent: undefined } : u) }, current.entry.etag)
          if (!await purge(user)) throw new HttpError(503, '账号已禁用，档案清理未完成；请重试清理。')
          return response({ ok: true })
        }
        if (action === 'operator-authorize') {
          await rateLimit(`redeem:${context.ip}:${auth.tokenHash}`)
          const c = user.consent
          if (!c || c.expires <= now() || c.redeemedBy || c.attempts >= 5) throw new HttpError(403, '验证码无效、已使用或已过期。')
          if (typeof body.code !== 'string' || !/^\d{6}$/.test(body.code) || !same(c.hash, hash(`${c.nonce}:${body.code}`))) {
            await storeControl({ ...current.doc, users: current.doc.users.map(u => u.id === user.id ? { ...u, consent: { ...c, attempts: c.attempts + 1 } } : u) }, current.entry.etag)
            throw new HttpError(403, '验证码无效、已使用或已过期。')
          }
          const expires = now() + EDIT_GRANT_MS
          await storeControl({ ...current.doc, users: current.doc.users.map(u => u.id === user.id ? { ...u, consent: { ...c, expires, redeemedBy: auth.tokenHash } } : u) }, current.entry.etag)
          return response({ expires, serverNow: now() })
        }
        const entry = await repo.read(user.archiveKey)
        if (!entry) throw new HttpError(404, '用户档案不可用。')
        const archive = parseArchive(entry.data)
        const consent = user.consent, editable = !!consent && consent.expires > now() && consent.redeemedBy === auth.tokenHash
        if (action === 'operator-data') return response({ data: editable ? archive.data : withoutPrivateRankings(archive.data), revision: entry.etag, editable, expires: editable ? consent!.expires : null, serverNow: now() })
        if (action !== 'operator-save') throw new HttpError(404, '接口不存在。')
        if (!editable) throw new HttpError(403, '用户授权已过期或尚未提供，请保持只读。')
        if (body.revision !== entry.etag) throw new HttpError(409, '用户档案已变化，草稿未保存，请先复制内容再重新读取。')
        const data = serverStamped(archive.data, parseBackup(body.data), now())
        // Recheck the user's consent/deletion immediately before the conditional archive write.
        const latest = await control(), latestUser = latest?.doc.users.find(u => u.id === user.id && !u.deleted)
        if (!latestUser?.consent || latestUser.consent.nonce !== consent!.nonce || latestUser.consent.expires <= now() || latestUser.consent.redeemedBy !== auth.tokenHash) throw new HttpError(403, '用户授权已过期或尚未提供，请保持只读。')
        if (exceedsAccountCapacity(data, latestUser.plan)) throw new HttpError(403, CAPACITY_ERROR)
        if (JSON.stringify(data) === JSON.stringify(archive.data)) return response({ data, revision: entry.etag })
        const saved = await repo.write(user.archiveKey, { ...(entry.data as object), data }, entry.etag)
        if (!saved.modified) throw new HttpError(409, '用户档案已变化，草稿未保存，请先复制内容再重新读取。')
        return response({ data, revision: saved.etag })
      }
      if (!auth.user) throw new HttpError(403, '平台管理账号不能直接进入用户管理模式。')
      // Never trust a caller-supplied accountId. Mode credentials and tokens live in this account namespace.
      return createHandler(accountRepository(repo, auth.user), { ...options, modeAuth: {
        admin: auth.user.credential, viewer: auth.user.viewerCredential, requireLiveSession,
        viewerOnly: auth.session.experience && !auth.user.recovery,
        setViewer: async verifier => { await requireLiveSession(); await storeControl({ ...current.doc, users: current.doc.users.map(u => u.id === auth.user!.id ? { ...u, viewerCredential: verifier } : u) },current.entry.etag) },
      }, validateSave: async data => {
        const latest = await control(), still = latest ? await actor(request, latest.doc) : null
        if (!still?.user || still.user.id !== auth.user!.id) throw new HttpError(401, '账号会话已失效，请重新登录。')
        if (exceedsAccountCapacity(data, still.user.plan)) throw new HttpError(403, CAPACITY_ERROR)
      } })(request, context)
    } catch (failure) {
      if (failure instanceof HttpError) return response({ error: failure.message }, failure.status)
      return response({ error: '账号服务暂不可用，操作未确认；请保留草稿，不要重新初始化。' }, 503)
    }
  }
}
