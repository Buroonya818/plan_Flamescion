// Explicit local production-build test fixture. No real accounts, no Netlify adapter.
import { randomBytes, randomUUID } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createRequire } from 'node:module'
import { ACCOUNTS_KEY, createAccountHandler } from '../../server/accounts'
import { makeCredential } from '../../server/handler'
import { CATALOG } from '../shared'
import type { Publication, SignatureRecord } from '../shared'
import { digest, encryption } from './crypto'
import { normalizedPdf } from './media'
import { createPetitionHandler } from './handler'
import { fileTestStore } from './file-testing'
import { STATE_KEY } from './store'

export async function isolatedRuntime(directory: string, origin: string, count: number) {
  const accounts = await fileTestStore(join(directory, 'accounts.json')), store = await fileTestStore(join(directory, 'petition.json'))
  let key: string
  try { key = (await readFile(join(directory, 'key.txt'), 'utf8')).trim() } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; key = randomBytes(32).toString('hex'); await writeFile(join(directory, 'key.txt'), key, { flag: 'wx', mode: 0o600 }) }
  const cipher = encryption(key)
  if (!await accounts.read(ACCOUNTS_KEY)) await accounts.write(ACCOUNTS_KEY, { version: 1, operator: { credential: await makeCredential('isolated-temp-platform-password'), epoch: randomUUID() }, users: [], invitations: [] }, null)
  if (!await store.read(STATE_KEY)) {
    const original = await readFile('_temp_10043/上书.pdf'), pdf = await normalizedPdf(original.toString('base64'))
    const publication: Publication = { id: randomUUID(), version: 'ISOLATED-1000', sha256: digest(pdf.bytes), sourceSha256: digest(original), pages: pdf.pages, publishedAt: new Date().toISOString() }
    const path = 'pdfs/' + publication.id
    await store.write(path, cipher.seal({ base64: Buffer.from(pdf.bytes).toString('base64') }, path), null)
    await store.write(STATE_KEY, { schema: 1, publication, cleanup: false, leases: {} }, null)
    const { PNG } = createRequire(import.meta.url)('pngjs'), image = new PNG({ width: 200, height: 70 }); image.data.fill(255)
    for (let x = 15; x < 185; x++) { const index = ((25 + Math.floor(Math.sin(x / 12) * 8)) * 200 + x) * 4; image.data[index] = 20; image.data[index + 1] = 20; image.data[index + 2] = 20 }
    const signature = 'data:image/png;base64,' + PNG.sync.write(image).toString('base64')
    // Batch creation is explicit and only within the test store, not a public seed endpoint.
    for (let index = 0; index < count; index++) {
      const id = randomUUID(), kind = index % 2 ? 'blue' : 'green', school = CATALOG[index % CATALOG.length]
      const record: SignatureRecord = { id, kind, publication, submittedAt: new Date().toISOString(), autoConsent: kind === 'green', privacyConsent: true, termsVersion: 1, receiptHash: digest('fixture:' + id), requestHash: digest('fixture:' + id), duplicateKey: null, cohort: index % 7 === 0 ? 'parent' : '24', schoolId: school.id, major: school.majors[index % school.majors.length].code, studentId: index % 7 === 0 ? '' : 'TEST' + String(index).padStart(8, '0'), name: index % 7 === 0 ? '' : 'Audit Person', signature, signatureMethod: 'draw' }
      const path = kind === 'green' ? 'signatures/green/' + id : `signatures/blue/${publication.id}/${id}`
      await store.write(path, cipher.seal(record, path), null)
    }
  }
  const accountHandler = createAccountHandler(accounts, { enabled: true, origin }), petitionHandler = createPetitionHandler(store, accounts, { enabled: true, key, origin })
  return { request: (request: Request) => (new URL(request.url).pathname === '/api/cloud' ? accountHandler : petitionHandler)(request, { production: true, ip: 'isolated-production-preview' }) }
}
