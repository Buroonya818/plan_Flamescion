import type { Publication, SignatureView } from '../shared'

export interface Status { enabled: boolean; publication: Publication | null; revision?: string | null; cleanup?: boolean }
export interface Manifest { publication: Publication | null; keys: string[]; exportedAt: string }
export type ListedSignature = SignatureView & { key: string }
export interface ListedSuggestion { key: string; id: string; content: string; submittedAt: string; publication: Publication }
export class PetitionError extends Error { constructor(message: string, public status: number) { super(message) } }
export async function api<T>(action: string, body?: unknown, query: Record<string, string> = {}): Promise<T> {
  const response = await fetch('/api/temp-10043?' + new URLSearchParams({ ...query, action }), { method: body === undefined ? 'GET' : 'POST', body: body === undefined ? undefined : JSON.stringify(body), headers: body === undefined ? {} : { 'Content-Type': 'application/json' }, credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(45000) })
  const value = await response.json()
  if (!response.ok) throw new PetitionError(value.error || '请求失败，请保留草稿或回执后重试。', response.status)
  return value as T
}
export async function pdfBytes(publication: Publication) {
  const response = await fetch('/api/temp-10043?' + new URLSearchParams({ action: 'pdf', publication: publication.id }), { credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(45000) })
  if (!response.ok || !response.headers.get('content-type')?.startsWith('application/pdf')) throw new Error('此版PDF已更新、撤下或暂不可用，请刷新后重新阅读。')
  const bytes = new Uint8Array(await response.arrayBuffer())
  const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(value => value.toString(16).padStart(2, '0')).join('')
  if (hash !== publication.sha256) throw new Error('PDF摘要与当前发布版本不符，已停止签署。')
  return bytes
}
export function download(bytes: Uint8Array | string, type: string, name: string) {
  const url = URL.createObjectURL(new Blob([typeof bytes === 'string' ? bytes : new Uint8Array(bytes)], { type }))
  const link = document.createElement('a'); link.href = url; link.download = name; link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 15000)
}
export const submissionIdentity = () => ({ id: crypto.randomUUID(), nonce: [...crypto.getRandomValues(new Uint8Array(32))].map(n => n.toString(16).padStart(2, '0')).join('') })
