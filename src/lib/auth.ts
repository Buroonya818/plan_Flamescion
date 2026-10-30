import { DETAIL_POLICY_VERSION, upgradeHiddenFields } from './detailAccess'
// 本地防误操作锁，不是服务端身份认证。凭据独立于申请数据及 JSON 备份。
export const AUTH_KEY = 'flamescion.admin.v1'
export const VIEWER_KEY = 'flamescion.viewer.v1'
export const DETAIL_ACCESS_KEY = 'flamescion.detail-access.v1'
export function detailPasswordRequired(storage: Pick<Storage, 'getItem'>): boolean {
  const raw = storage.getItem(DETAIL_ACCESS_KEY)
  if (raw === null) return true
  const value: unknown = JSON.parse(raw)
  if (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1 || !('passwordRequired' in value) || typeof value.passwordRequired !== 'boolean') throw new Error('查看密码设置无效。')
  upgradeHiddenFields('hiddenFields' in value ? value.hiddenFields : undefined, 'policyVersion' in value ? value.policyVersion : undefined)
  return value.passwordRequired
}
export function localHiddenFields(storage: Pick<Storage, 'getItem'>) {
  const raw = storage.getItem(DETAIL_ACCESS_KEY)
  detailPasswordRequired(storage)
  const value = raw === null ? {} : JSON.parse(raw)
  return upgradeHiddenFields(value.hiddenFields, value.policyVersion)
}
// In-memory only: a new mode selection/refresh must unlock again. Compare snapshots
// as well as storage events so concurrent password/access changes invalidate it.
let localGrant: string | null = null
const securitySnapshot = () => JSON.stringify([DETAIL_POLICY_VERSION, localStorage.getItem(VIEWER_KEY), localStorage.getItem(DETAIL_ACCESS_KEY), localStorage.getItem(AUTH_KEY)])
export const grantLocalDetail = () => { localGrant = securitySnapshot() }
export const revokeLocalDetail = () => { localGrant = null }
export const localDetailGranted = () => localGrant !== null && localGrant === securitySnapshot()
const ITERATIONS = 210_000
export interface Credential { version: 1; salt: string; hash: string; iterations: number }
const hex = (bytes: Uint8Array) => [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('')

export function readCredential(storage: Pick<Storage, 'getItem'>, key = AUTH_KEY): Credential | null {
  const raw = storage.getItem(key)
  const label = key === AUTH_KEY ? '管理员' : '详细模式查看'
  if (raw === null) return null
  let value: Credential
  try { value = JSON.parse(raw) as Credential } catch { throw new Error(`${label}密码记录损坏。请按 README 的密码重置说明处理；申请数据不会被清空。`) }
  if (!value || value.version !== 1 || value.iterations !== ITERATIONS || typeof value.salt !== 'string' || !/^[0-9a-f]{32}$/.test(value.salt) || typeof value.hash !== 'string' || !/^[0-9a-f]{64}$/.test(value.hash)) throw new Error(`${label}密码记录无效。请按 README 的密码重置说明处理。`)
  return value
}

async function derive(password: string, salt: string): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error('当前环境不支持密码验证，请使用启动器打开 http://127.0.0.1:5173。')
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const saltBytes = Uint8Array.from(salt.match(/../g)!, pair => parseInt(pair, 16))
  return hex(new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations: ITERATIONS }, key, 256)))
}

export async function createCredential(password: string): Promise<Credential> {
  if (password.length < 6 || password.length > 256 || !password.trim()) throw new Error('密码需为 6–256 位，且不能全部为空格。')
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)))
  return { version: 1, salt, hash: await derive(password, salt), iterations: ITERATIONS }
}

export async function verifyPassword(password: string, credential: Credential): Promise<boolean> {
  const candidate = await derive(password, credential.salt)
  let different = 0
  for (let index = 0; index < credential.hash.length; index++) different |= candidate.charCodeAt(index) ^ credential.hash.charCodeAt(index)
  return different === 0
}
