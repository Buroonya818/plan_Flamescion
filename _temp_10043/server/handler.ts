import { randomUUID } from 'node:crypto'
import type { Repository } from '../../server/repository'
import { HttpError, SITE_ORIGIN } from '../../server/handler'
import { COHORTS, effective, schoolFor } from '../shared'
import type { Publication, Signer, SignatureRecord, Suggestion, Support } from '../shared'
import { digest, encryption, secureEqual } from './crypto'
import { isOperator } from './auth'
import { normalizedPdf, normalizedSignature } from './media'
import { STATE_KEY } from './store'
import type { PetitionStore } from './store'

interface State { schema: 1; publication: Publication | null; cleanup: boolean; leases?: Record<string, number> }
interface Options { enabled: boolean; key?: string; origin?: string; now?: () => number }
interface Context { production: boolean; ip: string }
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const uuid = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value)
const hex = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)
const recordPath = (kind: Support, publication: string, id: string) => kind === 'green' ? `signatures/green/${id}` : `signatures/blue/${publication}/${id}`
const validRecordPath = (value: unknown): value is string => typeof value === 'string' && (/^signatures\/green\/[a-f0-9-]{36}$/.test(value) || /^signatures\/blue\/[a-f0-9-]{36}\/[a-f0-9-]{36}$/.test(value))
const headers = { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' }
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers })
async function bodyFrom(request: Request): Promise<Record<string, unknown>> {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) throw new HttpError(415, '请使用JSON请求。')
  if (Number(request.headers.get('content-length')) > 6_000_000) throw new HttpError(413, '请求过大。')
  const reader = request.body?.getReader()
  if (!reader) throw new HttpError(400, '请求为空。')
  let length = 0; const chunks: Uint8Array[] = []
  while (true) { const { done, value } = await reader.read(); if (done) break; length += value.byteLength; if (length > 6_000_000) { await reader.cancel(); throw new HttpError(413, '请求过大。') }; chunks.push(value) }
  try { const value: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!object(value)) throw new Error(); return value } catch { throw new HttpError(400, 'JSON格式无效。') }
}
function signerFrom(body: Record<string, unknown>): Signer {
  const school = schoolFor(String(body.schoolId))
  if (!COHORTS.includes(body.cohort as Signer['cohort']) || !school || !school.majors.some(major => major.code === body.major)) throw new HttpError(400, '请选择有效的年级、学院及专业。')
  if (!['draw', 'text', 'image'].includes(String(body.signatureMethod))) throw new HttpError(400, '签名方式无效。')
  if (typeof body.studentId !== 'string' || typeof body.name !== 'string') throw new HttpError(400, '身份信息格式无效。')
  const studentId = body.studentId.trim(), name = body.name.trim().replace(/\s+/gu, ' ')
  if (body.cohort === 'parent' ? studentId !== '' || name !== '' : !/^[A-Za-z0-9-]{3,40}$/.test(studentId) || name.length > 120 || !/^[A-Za-z][A-Za-z .'-]*\s[A-Za-z .'-]*[A-Za-z]$/.test(name)) throw new HttpError(400, '请填写学号及英文姓名（名在前、姓在后）；家长不填写这两项。')
  let signature: string
  try { signature = normalizedSignature(body.signature) } catch (error) { throw new HttpError(400, error instanceof Error ? error.message : '签名无效。') }
  return { cohort: body.cohort as Signer['cohort'], schoolId: school.id, major: String(body.major), studentId, name, signature, signatureMethod: body.signatureMethod as Signer['signatureMethod'] }
}

export function createPetitionHandler(store: PetitionStore, accounts: Repository, options: Options) {
  const now = options.now ?? Date.now, origin = new URL(options.origin ?? SITE_ORIGIN).origin
  const cipher = options.key && /^[a-f0-9]{64}$/i.test(options.key) ? encryption(options.key) : null
  async function state() {
    const entry = await store.read(STATE_KEY)
    if (!entry) return { doc: { schema: 1, publication: null, cleanup: false } as State, etag: null }
    const value = entry.data as State
    const p = value?.publication
    if (value?.schema !== 1 || typeof value.cleanup !== 'boolean' || value.leases !== undefined && (!object(value.leases) || Object.entries(value.leases).some(([id, expires]) => !uuid(id) || typeof expires !== 'number' || !Number.isFinite(expires))) || p !== null && (!p || !uuid(p.id) || !hex(p.sha256) || !hex(p.sourceSha256) || typeof p.version !== 'string' || !p.version || p.version.length > 60 || !Number.isInteger(p.pages) || p.pages < 1 || p.pages > 40 || !Number.isFinite(Date.parse(p.publishedAt)))) throw new Error('Invalid petition state; do not reinitialize')
    return { doc: value, etag: entry.etag }
  }
  async function admin(request: Request) { if (!await isOperator(request, accounts, now())) throw new HttpError(401, '仅平台admin可以管理此临时模块。') }
  async function limit(ip: string, action: string) {
    const path = 'limits/' + cipher!.hmac(action + ':' + ip)
    for (let n = 0; n < 5; n++) {
      const entry = await store.read(path), value = entry?.data as { start: number; count: number } | undefined
      const active = value && Number.isFinite(value.start) && now() - value.start < 900000 && Number.isSafeInteger(value.count)
      if (active && value.count >= 12) throw new HttpError(429, '提交过于频繁，请15分钟后重试。')
      if ((await store.write(path, { start: active ? value.start : now(), count: active ? value.count + 1 : 1 }, entry?.etag ?? null)).modified) return
    }
    throw new HttpError(429, '请求过于密集，请稍后重试。')
  }
  async function stored<T>(path: string) { const entry = await store.read(path); if (!entry) throw new HttpError(409, '记录已变化，请刷新后重试。'); return cipher!.open<T>(entry.data, path) }
  async function erase(path: string) {
    const entry = await store.read(path)
    if (!entry) return
    const record = cipher!.open<SignatureRecord>(entry.data, path)
    await store.write('removed/' + path, { removed: true }, null)
    if (record.duplicateKey) await store.delete(`duplicates/${record.duplicateKey}/${record.id}`)
    await store.delete(path)
  }
  async function stillPublished(id: unknown) {
    const latest = await state()
    if (latest.doc.cleanup || !latest.doc.publication || latest.doc.publication.id !== id) throw new HttpError(409, '上书版本已更新或已撤下，请重新阅读，尚未接受本次签名。')
    return latest.doc.publication
  }
  const liveLeases = (doc: State) => Object.fromEntries(Object.entries(doc.leases ?? {}).filter(([, expires]) => expires > now()))
  async function reserve(publicationId: unknown, id: string) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const current = await state(), leases = liveLeases(current.doc)
      if (!current.doc.publication || current.doc.cleanup || current.doc.publication.id !== publicationId) throw new HttpError(409, '上书版本已更新或已撤下，请重新阅读。')
      if (leases[id] || Object.keys(leases).length >= 100) throw new HttpError(409, '提交正在处理中，请保留内容稍后重试。')
      if ((await store.write(STATE_KEY, { ...current.doc, leases: { ...leases, [id]: now() + 120000 } }, current.etag)).modified) return
    }
    throw new HttpError(409, '提交繁忙，请保留内容后重试。')
  }
  async function release(id: string) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const current = await state(), leases = liveLeases(current.doc)
      if (!Object.hasOwn(current.doc.leases ?? {}, id)) return
      delete leases[id]
      if ((await store.write(STATE_KEY, { ...current.doc, leases }, current.etag)).modified) return
    }
    // Expiring leases keep cleanup fail-closed if concurrent writes prevent acknowledgement.
    throw new HttpError(503, '提交结果待确认，请保留内容并重试，不要重复新建记录。')
  }
  async function signatureKeys(publication: Publication | null, currentOnly: boolean) {
    if (currentOnly && !publication) return []
    const greens = await store.keys('signatures/green/')
    const blues = await store.keys(currentOnly ? `signatures/blue/${publication!.id}/` : 'signatures/blue/')
    return [...greens, ...blues].sort()
  }
  return async (request: Request, context: Context): Promise<Response> => {
    try {
      const url = new URL(request.url), action = url.searchParams.get('action') ?? 'status'
      const methods: Record<string, string> = { status: 'GET', pdf: 'GET', sign: 'POST', suggest: 'POST', withdraw: 'POST', admin: 'GET', publish: 'POST', 'remove-pdf': 'POST', cleanup: 'POST', 'list-signatures': 'GET', 'list-suggestions': 'GET', delete: 'POST', 'export-manifest': 'GET', 'export-records': 'POST' }
      if (!Object.hasOwn(methods, action)) throw new HttpError(404, '接口不存在。')
      if (request.method !== methods[action]) throw new HttpError(405, '请求方法不受支持。')
      if (request.method !== 'GET' && (!context.production || request.headers.get('origin') !== origin)) throw new HttpError(403, '预览禁写或请求来源无效。')
      if (action === 'status' && (!options.enabled || !cipher)) return reply({ enabled: false, publication: null })
      if (!options.enabled || !cipher) throw new HttpError(503, '临时联名尚未启用加密收集，请联系维护者。')
      const isAdmin = ['admin', 'publish', 'remove-pdf', 'cleanup', 'list-signatures', 'list-suggestions', 'delete', 'export-manifest', 'export-records'].includes(action)
      if (isAdmin) await admin(request)
      const current = await state(), publication = current.doc.publication
      if (action === 'status' || action === 'admin') return reply({ enabled: true, publication, ...(isAdmin ? { revision: current.etag, cleanup: current.doc.cleanup } : {}) })
      if (action === 'pdf') {
        if (!publication || url.searchParams.get('publication') !== publication.id) throw new HttpError(404, '此版上书已撤下或更新。')
        const record = await stored<{ base64: string }>('pdfs/' + publication.id)
        await stillPublished(publication.id)
        return new Response(new Uint8Array(Buffer.from(record.base64, 'base64')), { headers: { ...headers, 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline; filename="petition.pdf"', 'Content-Security-Policy': "sandbox; default-src 'none'" } })
      }
      if (action === 'list-signatures' || action === 'list-suggestions' || action === 'export-manifest') {
        const keys = action === 'list-suggestions' ? await store.keys('suggestions/') : (await signatureKeys(publication, action === 'export-manifest')).filter(path => !current.doc.cleanup || !path.startsWith('signatures/blue/'))
        if (action === 'export-manifest') { if (Object.keys(liveLeases(current.doc)).length) throw new HttpError(409, '仍有签名正在提交，请稍后生成导出快照。'); await admin(request); return reply({ publication, keys, exportedAt: new Date(now()).toISOString() }) }
        const after = url.searchParams.get('after') ?? ''
        if (after.length > 200) throw new HttpError(400, '分页无效。')
        const remaining = keys.filter(key => key > after), slice = remaining.slice(0, 10)
        const records = await Promise.all(slice.map(async key => {
          if (action === 'list-suggestions') return { key, ...await stored<Suggestion>(key) }
          const record = await stored<SignatureRecord>(key)
          const { receiptHash: _receipt, requestHash: _request, duplicateKey: _duplicate, ...safe } = record
          return { key, ...safe, effective: effective(record, publication) }
        }))
        await admin(request)
        return reply({ publication, records, next: remaining.length > slice.length ? slice.at(-1) : null })
      }
      const body = await bodyFrom(request)
      if (action === 'sign' || action === 'suggest') {
        await limit(context.ip, 'submission')
        const active = await stillPublished(body.publication)
        if (body.privacyConsent !== true || body.termsVersion !== 1 || body.confirmed !== true || !uuid(body.id) || !hex(body.nonce)) throw new HttpError(400, '请阅读声明、确认用途并进行二次确认。')
        await reserve(active.id, body.id)
        try {
        if (action === 'suggest') {
          if (typeof body.content !== 'string' || !body.content.trim() || body.content.length > 4000) throw new HttpError(400, '修改建议请输入1–4000字。')
          const path = 'suggestions/' + body.id
          const record: Suggestion = { id: body.id, publication: active, submittedAt: new Date(now()).toISOString(), content: body.content.trim() }
          const saved = await store.write(path, cipher.seal(record, path), null)
          if (!saved.modified) throw new HttpError(409, '该建议已提交，请勿重复点击。')
          try { await stillPublished(active.id) } catch (error) { await store.delete(path); throw error }
          return reply({ ok: true }, 201)
        }
        if (!['green', 'blue'].includes(String(body.kind)) || body.kind === 'green' && body.autoConsent !== true || body.kind === 'blue' && body.autoConsent !== false) throw new HttpError(400, '请明确选择当前版本或跨版本授权。')
        const signer = signerFrom(body), kind = body.kind as Support, path = recordPath(kind, active.id, body.id)
        if (await store.read('removed/' + path)) throw new HttpError(409, '此提交已撤回，请重新开始。')
        const secret = cipher.hmac(`receipt:${kind}:${active.id}:${body.id}:${body.nonce}`), receipt = `${kind}.${active.id}.${body.id}.${secret}`
        const requestHash = cipher.hmac(JSON.stringify({ signer, kind, publication: active.id, nonce: body.nonce }))
        const previous = await store.read(path)
        if (previous) {
          const old = cipher.open<SignatureRecord>(previous.data, path)
          if (!secureEqual(old.requestHash, requestHash)) throw new HttpError(409, '提交标识已使用，请重新开始。')
          return reply({ ok: true, receipt, possibleDuplicate: old.duplicateKey ? (await store.keys(`duplicates/${old.duplicateKey}/`)).length > 1 : false })
        }
        const duplicateKey = signer.cohort === 'parent' ? null : cipher.hmac(`${signer.studentId.toLowerCase()}|${signer.name.toLowerCase()}`)
        const record: SignatureRecord = { ...signer, id: body.id, kind, publication: active, submittedAt: new Date(now()).toISOString(), autoConsent: kind === 'green', privacyConsent: true, termsVersion: 1, receiptHash: digest(secret), requestHash, duplicateKey }
        if (!(await store.write(path, cipher.seal(record, path), null)).modified) throw new HttpError(409, '提交冲突，请保留内容后重试。')
        try { await stillPublished(active.id); if (await store.read('removed/' + path)) throw new HttpError(409, '记录已撤回。') } catch (error) { await erase(path); throw error }
        if (duplicateKey) await store.write(`duplicates/${duplicateKey}/${record.id}`, { present: true }, null)
        // A publication removal can race the duplicate index write too. Never leave a private index behind.
        try { await stillPublished(active.id); if (!await store.read(path)) throw new HttpError(409, '记录已撤回。') } catch (error) { await erase(path); if (duplicateKey) await store.delete(`duplicates/${duplicateKey}/${record.id}`); throw error }
        return reply({ ok: true, receipt, possibleDuplicate: duplicateKey ? (await store.keys(`duplicates/${duplicateKey}/`)).length > 1 : false }, 201)
        } finally { await release(body.id) }
      }
      if (action === 'withdraw') {
        await limit(context.ip, 'withdrawal')
        if (typeof body.receipt !== 'string' || body.receipt.length > 200 || body.confirmed !== true) throw new HttpError(400, '请提供提交回执并确认撤回。')
        const [kind, published, id, secret, extra] = body.receipt.split('.')
        if (!['green', 'blue'].includes(kind) || !uuid(published) || !uuid(id) || !hex(secret) || extra !== undefined) throw new HttpError(404, '回执无效或记录已移除。')
        const path = recordPath(kind as Support, published, id), entry = await store.read(path)
        if (!entry || !secureEqual(cipher.open<SignatureRecord>(entry.data, path).receiptHash, digest(secret))) throw new HttpError(404, '回执无效或记录已移除。')
        await erase(path)
        return reply({ ok: true })
      }
      await admin(request)
      if (action === 'publish') {
        if (body.revision !== current.etag || current.doc.cleanup) throw new HttpError(409, '版本已变化或清理未完成，请刷新后重试。')
        if (typeof body.version !== 'string' || !body.version.trim() || body.version.length > 60 || /[\u0000-\u001f\u007f]/.test(body.version)) throw new HttpError(400, '版本号需为1–60字。')
        let bytes: Uint8Array, pages: number, sourceSha256: string
        if (body.pdf !== undefined) {
          try { const normalized = await normalizedPdf(body.pdf); bytes = normalized.bytes; pages = normalized.pages; sourceSha256 = digest(normalized.sourceBytes) } catch { throw new HttpError(400, 'PDF无效：仅支持未加密、1–40页、4MB以内的PDF。') }
        } else {
          if (!publication) throw new HttpError(400, '请先上传PDF。')
          bytes = Buffer.from((await stored<{ base64: string }>('pdfs/' + publication.id)).base64, 'base64'); pages = publication.pages; sourceSha256 = publication.sourceSha256
        }
        const version = body.version.trim(), sha256 = digest(bytes)
        if (publication?.version === version && publication.sha256 === sha256) return reply({ ok: true, publication, revision: current.etag, unchanged: true })
        const next: Publication = { id: randomUUID(), version, sha256, sourceSha256, pages, publishedAt: new Date(now()).toISOString() }
        // Uploads need the same in-flight fence as signatures: cleanup must not finish
        // before an older administrator request can still write its PDF object.
        const leaseId = randomUUID(), path = 'pdfs/' + next.id
        const leased: State = { ...current.doc, leases: { ...liveLeases(current.doc), [leaseId]: now() + 120000 } }
        const reserved = await store.write(STATE_KEY, leased, current.etag)
        if (!reserved.modified) throw new HttpError(409, '另一页面已修改状态，请刷新后重新发布。')
        let committed = false
        try {
          await store.write(path, cipher.seal({ base64: Buffer.from(bytes).toString('base64') }, path), null)
          await admin(request)
          const saved = await store.write(STATE_KEY, { ...leased, publication: next, cleanup: false } satisfies State, reserved.etag!)
          if (!saved.modified) throw new HttpError(409, '另一页面已发布新版或撤下上书，请重新读取，未覆盖。')
          committed = true
          return reply({ ok: true, publication: next, revision: saved.etag })
        } finally {
          try { if (!committed) await store.delete(path) } finally { await release(leaseId) }
        }
      }
      if (action === 'remove-pdf') {
        if (body.confirmed !== true || body.revision !== current.etag) throw new HttpError(409, '删除确认或版本不匹配。')
        if (!(await store.write(STATE_KEY, { ...current.doc, schema: 1, publication: null, cleanup: true } satisfies State, current.etag)).modified) throw new HttpError(409, '状态已改变，请刷新。')
        return reply({ ok: true, cleanup: true })
      }
      if (action === 'cleanup') {
        if (!current.doc.cleanup || publication) throw new HttpError(409, '当前不需要清理。')
        if (Object.keys(liveLeases(current.doc)).length) return reply({ ok: true, cleanup: true, busy: true })
        const blue = (await store.keys('signatures/blue/')).slice(0, 20)
        for (const key of blue) { await admin(request); await erase(key) }
        const pdfs = (await store.keys('pdfs/')).slice(0, 20)
        for (const key of pdfs) { await admin(request); await store.delete(key) }
        const pending = (await store.keys('signatures/blue/')).length > 0 || (await store.keys('pdfs/')).length > 0
        if (!pending) { await admin(request); if (!(await store.write(STATE_KEY, { ...current.doc, cleanup: false }, current.etag)).modified) throw new HttpError(409, '清理状态已变化，请刷新。') }
        return reply({ ok: true, cleanup: pending })
      }
      if (action === 'delete') {
        if (body.confirmed !== true) throw new HttpError(400, '请二次确认删除。')
        if (validRecordPath(body.key)) await erase(body.key)
        else if (typeof body.key === 'string' && /^suggestions\/[a-f0-9-]{36}$/.test(body.key)) await store.delete(body.key)
        else throw new HttpError(400, '记录标识无效。')
        return reply({ ok: true })
      }
      if (action === 'export-records') {
        await stillPublished(body.publication)
        if (!Array.isArray(body.keys) || body.keys.length > 10 || new Set(body.keys).size !== body.keys.length || body.keys.some(key => !validRecordPath(key))) throw new HttpError(400, '导出批次无效，最多10条。')
        const records = await Promise.all((body.keys as string[]).map(async key => { const record = await stored<SignatureRecord>(key); if (!effective(record, publication)) throw new HttpError(409, '导出包含已过期签名，请刷新。'); const { receiptHash: _receipt, requestHash: _request, duplicateKey: _duplicate, ...safe } = record; return { ...safe, effective: true } }))
        await stillPublished(body.publication); await admin(request)
        return reply({ records })
      }
      throw new HttpError(404, '接口不存在。')
    } catch (error) {
      if (error instanceof HttpError) return reply({ error: error.message }, error.status)
      return reply({ error: '临时联名服务暂不可用，未确认操作结果。请保留回执或草稿；不要重新初始化或更换加密密钥。' }, 503)
    }
  }
}
