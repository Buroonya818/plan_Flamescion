import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { QUESTION_ERROR, QUESTION_EXAMPLES } from '../src/lib/securityQuestions'
import type { Credential } from '../src/lib/auth'
import { credentialFrom, HttpError, makeCredential } from './handler'

export interface ProtectedQuestion { question: string; verifier: Credential }
export interface AccountSecret { credential: Credential; epoch: string; recovery?: ProtectedQuestion[] }
const invalid = (): never => { throw new HttpError(400, QUESTION_ERROR) }
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
function text(v: unknown, max: number) {
  if (typeof v !== 'string' || v.length > max || /[\p{Cc}\p{Cf}]/u.test(v)) return invalid()
  const value = v.trim().replace(/\s+/gu, ' ')
  return value && value.length <= max ? value : invalid()
}
export const answerFrom = (v: unknown) => text(v,256).toLowerCase()
function three<T>(value: unknown, read: (row: Record<string, unknown>, question: string) => T): T[] {
  if (!Array.isArray(value) || value.length !== 3) return invalid()
  const seen = new Set<string>()
  return value.map(row => {
    if (!object(row)) return invalid()
    const question = text(row.question,120), key = question.normalize('NFKC').toLowerCase()
    if (seen.has(key)) return invalid()
    seen.add(key); return read(row,question)
  })
}
export function parseRecovery(value: unknown): ProtectedQuestion[] | undefined {
  return value === undefined ? undefined : three(value, (row, question) => ({ question, verifier: credentialFrom(row.verifier) }))
}
export async function protectQuestions(value: unknown): Promise<ProtectedQuestion[]> {
  const rows = three(value, (row, question) => ({ question, answer: answerFrom(row.answer) }))
  return Promise.all(rows.map(async ({ question, answer }) => ({ question, verifier: await makeCredential(answer) })))
}
const TTL = 10 * 60_000
const mac = (secret: AccountSecret, purpose: string, name: string, nonce: string) => createHmac('sha256', Buffer.from(secret.credential.hash,'hex')).update(JSON.stringify([purpose, name, secret.epoch, nonce])).digest('hex')
/** Stateless, short-lived and tied to the current credential epoch; never an authorization by itself. */
export function challenge(secret: AccountSecret, name: string, now: number, questions?: ProtectedQuestion[]) {
  const nonce = `${now + TTL}.${randomBytes(16).toString('hex')}`
  const prompts = questions?.map(q => q.question) ?? [...QUESTION_EXAMPLES].sort((a,b) => mac(secret,'decoy',name,a).localeCompare(mac(secret,'decoy',name,b))).slice(0,3)
  return { questions: prompts, challenge: `${nonce}.${mac(secret,'reset',name,nonce)}` }
}
export function validChallenge(raw: unknown, secret: AccountSecret, name: string, now: number) {
  if (typeof raw !== 'string' || !/^\d{1,16}\.[0-9a-f]{32}\.[0-9a-f]{64}$/.test(raw)) return false
  const [expires, token, proof] = raw.split('.')
  return Number(expires) > now && Number(expires) <= now + TTL && timingSafeEqual(Buffer.from(proof,'hex'),Buffer.from(mac(secret,'reset',name,`${expires}.${token}`),'hex'))
}
