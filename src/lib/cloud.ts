import { parseBackup } from './domain'
import type { AppData } from '../types'
import { FULL_DETAIL, parseHiddenFields } from './detailAccess'
import type { DetailVisibility, SensitiveField } from './detailAccess'

export const CLOUD_SITE = 'https://kiana-planflamescion-applymaster.netlify.app'
export const CHANNEL_KEY = 'flamescion.storage-channel.v1'
export const isLoopback = () => ['127.0.0.1', 'localhost', '[::1]'].includes(window.location.hostname)
/** Wait for mounted cloud stores to refresh credential-only revisions before closing setup. */
export async function refreshCloudSecurity() {
  const pending: Promise<void>[] = []
  window.dispatchEvent(new CustomEvent('flamescion-security-changed', { detail: { pending } }))
  await Promise.all(pending)
}
export function initialCloudMode(): boolean {
  if (!isLoopback()) return true
  try { return localStorage.getItem(CHANNEL_KEY) === 'cloud' } catch { return false }
}
export class CloudError extends Error { constructor(message: string, public status = 0) { super(message) } }

export async function cloudRequest<T>(action: string, method = 'GET', body?: unknown, query: Record<string, string> = {}): Promise<T> {
  let result: Response
  try {
    result = await fetch(`/api/cloud?${new URLSearchParams({ ...query, action })}`, { method, credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000), headers: body === undefined ? {} : { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
  } catch { throw new CloudError('无法连接云端，无法确认保存结果。请保留草稿并检查网络；不会改为离线保存。') }
  let value: Record<string, unknown>
  try { value = await result.json() as Record<string, unknown> }
  catch { throw new CloudError('云端接口尚不可用。请按 CLOUD_DEPLOY.md 部署 Netlify Functions，不能仅上传 dist。', result.status) }
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new CloudError('云端接口返回了无效数据，已停止操作。', result.status)
  if (!result.ok) throw new CloudError(typeof value.error === 'string' ? value.error : '云端请求失败，请稍后重试。', result.status)
  return value as T
}

export interface CloudStatus { initialized: boolean; authenticated: boolean; setupAvailable: boolean; detailPasswordSet: boolean; detailPasswordRequired: boolean; hiddenFields?: SensitiveField[]; revision?: string }
export interface CloudSnapshot { data: AppData; revision: string; authenticated?: boolean; detailVisibility?: DetailVisibility }
export function parseSnapshot(value: CloudSnapshot, publicProjection = false): CloudSnapshot {
  if (typeof value.revision !== 'string' || !value.revision) throw new CloudError('云端版本标识无效，已停止写入。')
  const visibility = value.detailVisibility
  if (visibility !== undefined && (!visibility || typeof visibility.restricted !== 'boolean')) throw new CloudError('敏感信息选项无效。')
  const hiddenFields = visibility?.restricted ? parseHiddenFields(visibility.hiddenFields) : []
  if (hiddenFields.includes('notes') && (value.data.customization?.recommendationItems?.length || value.data.customization?.materialItems?.length || value.data.programs.some(p => Object.values(p.stages).some(s => s.recommenders !== undefined || s.missing?.length || s.admissionEvents !== undefined)))) throw new CloudError('受限视图包含受保护内容，已停止读取。')
  if (hiddenFields.includes('preparation') && value.data.preparation !== undefined || hiddenFields.includes('notes') && (value.data.programs.some(p => Object.values(p.stages).some(s => s.note !== '')) || value.data.preparation && (Object.values(value.data.preparation.items).some(i => i.note !== '') || value.data.preparation.exams.some(e => e.note !== '')))) throw new CloudError('受限视图包含受保护内容，已停止读取。')
  const data = parseBackup(value.data, publicProjection, hiddenFields.includes('money'), visibility?.restricted === true)
  if (hiddenFields.includes('notes') && data.programs.some(p => p.stages.admission.admissionEvents !== undefined)) throw new CloudError('受限视图包含受保护内容，已停止读取。')
  return { ...value, data, detailVisibility: visibility ? { restricted: visibility.restricted, hiddenFields } : FULL_DETAIL }
}
