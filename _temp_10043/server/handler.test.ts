import { describe, expect, it } from 'vitest'
import { randomBytes, randomUUID } from 'node:crypto'
import { createRequire } from 'node:module'
import { PDFDocument } from 'pdf-lib'
import { MemoryRepository } from '../../server/testing'
import { ACCOUNT_COOKIE, ACCOUNTS_KEY } from '../../server/accounts'
import { SITE_ORIGIN } from '../../server/handler'
import { createPetitionHandler } from './handler'
import { digest, encryption } from './crypto'
import { normalizedPdf, normalizedSignature } from './media'
import { STATE_KEY } from './store'
import { CATALOG, effective, maskId, maskName } from '../shared'
import type { Publication } from '../shared'

const { PNG } = createRequire(import.meta.url)('pngjs')
class Store extends MemoryRepository { async keys(prefix: string): Promise<string[]> { return [...this.entries.keys()].filter(key => key.startsWith(prefix)).sort() } }
const key = randomBytes(32).toString('hex')
function ink() { const image = new PNG({ width: 160, height: 60 }); image.data.fill(255); for (let x = 20; x < 130; x++) { const index = (30 * 160 + x) * 4; image.data[index] = 0; image.data[index + 1] = 0; image.data[index + 2] = 0 }; return 'data:image/png;base64,' + PNG.sync.write(image).toString('base64') }
async function pdf() { const doc = await PDFDocument.create(); doc.addPage(); return Buffer.from(await doc.save()).toString('base64') }
async function fixture() {
  const store = new Store(), accounts = new MemoryRepository(), token = randomBytes(32).toString('hex'), epoch = randomUUID()
  let now = Date.parse('2026-11-07T00:00:00.000Z')
  await accounts.write(ACCOUNTS_KEY, { version: 1, operator: { epoch } }, null)
  await accounts.write('account-sessions/' + digest(token), { role: 'operator', epoch, expires: now + 3600000 }, null)
  const cookie = ACCOUNT_COOKIE + '=' + token
  const handler = createPetitionHandler(store, accounts, { enabled: true, key, now: () => now })
  const call = (action: string, method = 'GET', body?: unknown, admin = false, extra: { origin?: string; production?: boolean; cookie?: string; ip?: string } = {}) => handler(new Request(SITE_ORIGIN + '/api/temp-10043?action=' + action, { method, headers: { origin: extra.origin ?? SITE_ORIGIN, 'content-type': 'application/json', cookie: extra.cookie ?? (admin ? cookie : '') }, body: body === undefined ? undefined : JSON.stringify(body) }), { production: extra.production ?? true, ip: extra.ip ?? 'isolated-test' })
  async function publish(version = '1.0', upload = true) { const status = await (await call('admin', 'GET', undefined, true)).json(); const response = await call('publish', 'POST', { version, revision: status.revision, ...(upload ? { pdf: await pdf() } : {}) }, true); expect(response.status).toBe(200); return (await response.json()).publication as Publication }
  const signBody = (publication: Publication, kind: 'green' | 'blue' = 'green') => ({ publication: publication.id, id: randomUUID(), nonce: randomBytes(32).toString('hex'), kind, cohort: '24', schoolId: CATALOG[0].id, major: CATALOG[0].majors[0].code, studentId: '24001234', name: 'Audit Student', signature: ink(), signatureMethod: 'draw', autoConsent: kind === 'green', privacyConsent: true, termsVersion: 1, confirmed: true })
  return { store, accounts, token, epoch, handler, call, publish, signBody, tick: (ms: number) => { now += ms } }
}

describe('TEMP-10043 isolated boundary', () => {
  it('extracts exactly 12 schools/52 majors, orders literal English labels, and masks Unicode-safe identities', () => {
    expect(CATALOG).toHaveLength(12); expect(CATALOG.flatMap(s => s.majors)).toHaveLength(52)
    expect(CATALOG.map(s => s.en.toLowerCase())).toEqual(CATALOG.map(s => s.en.toLowerCase()).sort())
    for (const school of CATALOG) expect(school.majors.map(m => m.code.toLowerCase())).toEqual(school.majors.map(m => m.code.toLowerCase()).sort())
    expect(maskId('24001234')).toBe('2******4'); expect(maskName('Audit Middle Student')).toBe('A**** ****** ******t'); expect(maskId('1')).toBe('*')
  })
  it('uses randomized authenticated encryption bound to the storage path and independent keyed fingerprints', () => {
    const crypto = encryption(key), first = crypto.seal({ name: 'AUDIT_PRIVATE' }, 'one'), second = crypto.seal({ name: 'AUDIT_PRIVATE' }, 'one')
    expect(first).not.toEqual(second); expect(JSON.stringify(first)).not.toContain('AUDIT_PRIVATE'); expect(crypto.open(first, 'one')).toEqual({ name: 'AUDIT_PRIVATE' })
    expect(() => crypto.open(first, 'two')).toThrow(); expect(() => encryption('b'.repeat(64)).open(first, 'one')).toThrow()
    expect(() => crypto.open({ ...first, tag: '0'.repeat(32) }, 'one')).toThrow(); expect(() => encryption('default')).toThrow()
    expect(crypto.hmac('private')).not.toBe(digest('private'))
  })
  it('normalizes visible PNG signatures and rejects blanks, vectors and invalid images; validates real PDFs', async () => {
    expect(normalizedSignature(ink())).toMatch(/^data:image\/png;base64,/)
    const blank = new PNG({ width: 160, height: 60 }); blank.data.fill(255)
    for (const value of ['', 'data:image/svg+xml;base64,PHN2Zz4=', 'data:image/png;base64,' + PNG.sync.write(blank).toString('base64')]) expect(() => normalizedSignature(value)).toThrow()
    expect((await normalizedPdf(await pdf())).pages).toBe(1)
    await expect(normalizedPdf(Buffer.from('<script>not pdf</script>').toString('base64'))).rejects.toThrow()
  })
  it('fails closed without a key or enable switch and creates no feature data on public reads', async () => {
    const b = await fixture()
    for (const options of [{ enabled: true }, { enabled: true, key: 'invalid' }, { enabled: false, key }]) {
      const handler = createPetitionHandler(b.store, b.accounts, options)
      const response = await handler(new Request(SITE_ORIGIN + '/api/temp-10043'), { production: true, ip: 'test' })
      expect(await response.json()).toEqual({ enabled: false, publication: null })
    }
    expect((await b.call('status')).status).toBe(200); expect(b.store.entries.size).toBe(0)
  })
  it('requires the existing live platform principal, same-origin JSON and production writes', async () => {
    const b = await fixture()
    for (const action of ['admin', 'list-signatures', 'list-suggestions', 'export-manifest']) expect((await b.call(action)).status).toBe(401)
    expect((await b.call('publish', 'POST', {}, true, { origin: 'https://wrong.invalid' })).status).toBe(403)
    expect((await b.call('publish', 'POST', {}, true, { production: false })).status).toBe(403)
    expect((await b.call('status', 'POST', {})).status).toBe(405)
    const entry = b.accounts.entries.get('account-sessions/' + digest(b.token))!
    ;(entry.data as { role: string }).role = 'user'
    expect((await b.call('admin', 'GET', undefined, true)).status).toBe(401)
    ;(entry.data as { role: string }).role = 'operator'; b.tick(3600001)
    expect((await b.call('admin', 'GET', undefined, true)).status).toBe(401)
  })
  it('publishes only public metadata/PDF, encrypts identities and signatures, and never alters the account store', async () => {
    const b = await fixture(), accounts = structuredClone([...b.accounts.entries]), publication = await b.publish()
    const result = await b.call('sign', 'POST', b.signBody(publication)); expect(result.status).toBe(201)
    const serialized = JSON.stringify([...b.store.entries])
    expect(serialized).not.toContain('Audit Student'); expect(serialized).not.toContain('24001234'); expect(serialized).not.toContain('data:image')
    const publicStatus = await (await b.call('status')).text(); expect(publicStatus).not.toMatch(/Student|signature|receipt|schoolId/)
    expect((await b.call('pdf&publication=' + publication.id)).headers.get('content-type')).toBe('application/pdf')
    expect([...b.accounts.entries]).toEqual(accounts)
  })
  it('binds consent to the exact publication, requires explicit future authorization and validates parent exemption', async () => {
    const b = await fixture(), publication = await b.publish(), input = b.signBody(publication)
    for (const bad of [{ ...input, autoConsent: false }, { ...input, privacyConsent: false }, { ...input, confirmed: false }, { ...input, schoolId: 'wrong' }, { ...input, major: 'not-in-school' }, { ...input, name: 'OneName' }]) expect((await b.call('sign', 'POST', bad)).status).toBe(400)
    expect((await b.call('sign', 'POST', { ...input, cohort: 'parent' })).status).toBe(400)
    expect((await b.call('sign', 'POST', { ...input, id: randomUUID(), cohort: 'parent', studentId: '', name: '' })).status).toBe(201)
    await b.publish('2.0', false)
    expect((await b.call('sign', 'POST', input)).status).toBe(409)
  })
  it('preserves both duplicate submissions, only reports possible duplication after commit and handles network retry idempotently', async () => {
    const b = await fixture(), publication = await b.publish(), input = b.signBody(publication)
    const first = await (await b.call('sign', 'POST', input)).json()
    expect(first.possibleDuplicate).toBe(false)
    const retry = await (await b.call('sign', 'POST', input)).json(); expect(retry.receipt).toBe(first.receipt)
    const second = await b.call('sign', 'POST', { ...input, id: randomUUID(), nonce: randomBytes(32).toString('hex') })
    expect(second.status).toBe(201); expect((await second.json()).possibleDuplicate).toBe(true)
    expect((await b.store.keys('signatures/green/')).length).toBe(2)
    expect((await b.call('sign', 'POST', { ...input, name: 'Different Name' })).status).toBe(409)
  })
  it('expires blue on content/display-version change, carries green explicitly and omits all private proof fields from admin', async () => {
    const b = await fixture(), publication = await b.publish()
    await b.call('sign', 'POST', b.signBody(publication)); await b.call('sign', 'POST', b.signBody(publication, 'blue'))
    const next = await b.publish('2.0', false); expect(next.id).not.toBe(publication.id); expect(next.sha256).toBe(publication.sha256)
    const list = await (await b.call('list-signatures', 'GET', undefined, true)).json()
    expect(list.records).toHaveLength(2); expect(list.records.find((r: { kind: string }) => r.kind === 'blue').effective).toBe(false)
    expect(list.records.find((r: { kind: string }) => r.kind === 'green').effective).toBe(true)
    expect(JSON.stringify(list)).not.toMatch(/receiptHash|requestHash|duplicateKey/)
    expect((await (await b.call('export-manifest', 'GET', undefined, true)).json()).keys).toHaveLength(1)
  })
  it('withdraws only the receipt owner, clears duplicate indexes and rejects replay resurrection', async () => {
    const b = await fixture(), publication = await b.publish(), input = b.signBody(publication)
    const result = await (await b.call('sign', 'POST', input)).json()
    expect((await b.call('withdraw', 'POST', { receipt: result.receipt.slice(0, -1) + (result.receipt.endsWith('a') ? 'b' : 'a'), confirmed: true })).status).toBe(404)
    expect((await b.call('withdraw', 'POST', { receipt: result.receipt, confirmed: true })).status).toBe(200)
    expect(await b.store.keys('signatures/')).toHaveLength(0); expect(await b.store.keys('duplicates/')).toHaveLength(0)
    expect((await b.call('sign', 'POST', input)).status).toBe(409)
  })
  it('removes PDF immediately, physically purges blue and its index but preserves green, then permits republishing', async () => {
    const b = await fixture(), publication = await b.publish()
    await b.call('sign', 'POST', b.signBody(publication)); await b.call('sign', 'POST', b.signBody(publication, 'blue'))
    const status = await (await b.call('admin', 'GET', undefined, true)).json()
    expect((await b.call('remove-pdf', 'POST', { revision: status.revision, confirmed: true }, true)).status).toBe(200)
    expect((await b.call('pdf&publication=' + publication.id)).status).toBe(404)
    expect((await b.call('sign', 'POST', b.signBody(publication))).status).toBe(409)
    expect((await b.call('publish', 'POST', { version: 'new', revision: (await (await b.call('admin', 'GET', undefined, true)).json()).revision, pdf: await pdf() }, true)).status).toBe(409)
    expect((await (await b.call('cleanup', 'POST', {}, true)).json()).cleanup).toBe(false)
    expect(await b.store.keys('signatures/blue/')).toHaveLength(0); expect(await b.store.keys('signatures/green/')).toHaveLength(1); expect(await b.store.keys('pdfs/')).toHaveLength(0); expect(await b.store.keys('duplicates/')).toHaveLength(1)
    expect((await b.publish('3.0')).version).toBe('3.0')
  })
  it('does not claim cleanup finished while a submission lease is active and supports expiry recovery', async () => {
    const b = await fixture(); await b.publish()
    const entry = b.store.entries.get(STATE_KEY)!, value = entry.data as { leases: Record<string, number> }
    value.leases = { [randomUUID()]: Date.parse('2026-11-07T00:01:00Z') }
    await b.call('remove-pdf', 'POST', { revision: entry.etag, confirmed: true }, true)
    expect((await (await b.call('cleanup', 'POST', {}, true)).json()).busy).toBe(true)
    b.tick(61000)
    expect((await (await b.call('cleanup', 'POST', {}, true)).json()).cleanup).toBe(false)
  })
  it('stores suggestions as private plain-text content inside encrypted storage, requires platform deletion and rejects stale versions', async () => {
    const b = await fixture(), publication = await b.publish(), content = '<script>AUDIT_ONLY_SUGGESTION</script>'
    const response = await b.call('suggest', 'POST', { ...b.signBody(publication), content }); expect(response.status).toBe(201)
    expect(JSON.stringify([...b.store.entries])).not.toContain(content)
    expect((await b.call('list-suggestions')).status).toBe(401)
    const record = (await (await b.call('list-suggestions', 'GET', undefined, true)).json()).records[0]
    expect(record.content).toBe(content)
    expect((await b.call('delete', 'POST', { key: record.key, confirmed: true })).status).toBe(401)
    expect((await b.call('delete', 'POST', { key: record.key, confirmed: true }, true)).status).toBe(200)
    expect(await b.store.keys('suggestions/')).toHaveLength(0)
    expect(effective({ kind: 'green', publication }, null)).toBe(false)
  })
  it('permits only one competing administrator publication with the same CAS revision', async () => {
    const b = await fixture(); await b.publish()
    const current = await (await b.call('admin', 'GET', undefined, true)).json()
    const results = await Promise.all(['2-A', '2-B'].map(version => b.call('publish', 'POST', { revision: current.revision, version }, true)))
    expect(results.map(result => result.status).sort()).toEqual([200, 409])
    const state = await (await b.call('status')).json()
    expect(['2-A', '2-B']).toContain(state.publication.version)
  })
  it('coordinates in-flight PDF publication with removal so no late PDF survives completed cleanup', async () => {
    const b = await fixture(); await b.publish()
    const current = await (await b.call('admin', 'GET', undefined, true)).json()
    let reached!: () => void, resume!: () => void
    const arrived = new Promise<void>(resolve => { reached = resolve }), gate = new Promise<void>(resolve => { resume = resolve })
    const original = b.store.write.bind(b.store)
    b.store.write = async (path, data, expected) => { if (path.startsWith('pdfs/')) { reached(); await gate }; return original(path, data, expected) }
    const publishing = b.call('publish', 'POST', { revision: current.revision, version: 'late-publication' }, true)
    await arrived
    const latest = await (await b.call('admin', 'GET', undefined, true)).json()
    await b.call('remove-pdf', 'POST', { revision: latest.revision, confirmed: true }, true)
    let cleanup: { cleanup: boolean; busy?: boolean }
    try { cleanup = await (await b.call('cleanup', 'POST', {}, true)).json() } finally { resume() }
    expect((await publishing).status).toBe(409)
    if (cleanup.cleanup) expect((await (await b.call('cleanup', 'POST', {}, true)).json()).cleanup).toBe(false)
    expect(await b.store.keys('pdfs/')).toHaveLength(0)
    expect(cleanup.busy).toBe(true)
  })
  it('does not resurrect a blue or green submission that races removal, and waits for the actual in-flight lease', async () => {
    for (const kind of ['green', 'blue'] as const) {
      const b = await fixture(), publication = await b.publish(), input = b.signBody(publication, kind)
      let reached!: () => void, resume!: () => void
      const arrived = new Promise<void>(resolve => { reached = resolve }), gate = new Promise<void>(resolve => { resume = resolve })
      const original = b.store.write.bind(b.store)
      b.store.write = async (path, data, expected) => { if (path.startsWith('signatures/')) { reached(); await gate }; return original(path, data, expected) }
      const signing = b.call('sign', 'POST', input)
      await arrived
      const status = await (await b.call('admin', 'GET', undefined, true)).json()
      expect((await b.call('remove-pdf', 'POST', { revision: status.revision, confirmed: true }, true)).status).toBe(200)
      expect((await (await b.call('cleanup', 'POST', {}, true)).json()).busy).toBe(true)
      resume()
      expect((await signing).status).toBe(409)
      expect(await b.store.keys('signatures/')).toHaveLength(0); expect(await b.store.keys('duplicates/')).toHaveLength(0)
      expect((await (await b.call('cleanup', 'POST', {}, true)).json()).cleanup).toBe(false)
    }
  })
  it('keeps removal fail-closed on a storage deletion failure and recovers without deleting green identities', async () => {
    const b = await fixture(), publication = await b.publish()
    await b.call('sign', 'POST', b.signBody(publication, 'green')); await b.call('sign', 'POST', b.signBody(publication, 'blue'))
    const status = await (await b.call('admin', 'GET', undefined, true)).json()
    await b.call('remove-pdf', 'POST', { revision: status.revision, confirmed: true }, true)
    const original = b.store.delete.bind(b.store)
    b.store.delete = async () => { throw new Error('isolated deletion failure') }
    expect((await b.call('cleanup', 'POST', {}, true)).status).toBe(503)
    const active = await (await b.call('status')).json(); expect(active.publication).toBeNull()
    const records = (await (await b.call('list-signatures', 'GET', undefined, true)).json()).records
    expect(records).toHaveLength(1); expect(records[0].kind).toBe('green')
    b.store.delete = original
    expect((await (await b.call('cleanup', 'POST', {}, true)).json()).cleanup).toBe(false)
    expect(await b.store.keys('signatures/blue/')).toHaveLength(0); expect(await b.store.keys('signatures/green/')).toHaveLength(1)
  })
  it('rejects late publication-bound exports, arbitrary storage paths, and altered ciphertext without exposing details', async () => {
    const b = await fixture(), publication = await b.publish()
    await b.call('sign', 'POST', b.signBody(publication, 'blue'))
    const manifest = await (await b.call('export-manifest', 'GET', undefined, true)).json()
    expect((await b.call('export-records', 'POST', { publication: publication.id, keys: ['accounts-control-v1'] }, true)).status).toBe(400)
    const path = manifest.keys[0], entry = b.store.entries.get(path)!
    ;(entry.data as { tag: string }).tag = '0'.repeat(32)
    const corrupted = await b.call('list-signatures', 'GET', undefined, true)
    expect(corrupted.status).toBe(503); expect(await corrupted.text()).not.toMatch(/ciphertext|24001234|Audit Student|OpenSSL/i)
    await b.publish('new', false)
    expect((await b.call('export-records', 'POST', { publication: publication.id, keys: manifest.keys }, true)).status).toBe(409)
  })
})
