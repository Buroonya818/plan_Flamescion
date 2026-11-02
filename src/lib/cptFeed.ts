import type { CptStatus } from './cpt'

export interface LiveCptRecord {
  id: string; nameEn: string; status: CptStatus; initialStatus: CptStatus; basis: 'community' | 'initial'
  votes: Record<CptStatus, number>; latestReport: string | null
  evidence: string; scope: string; note?: string; sourceChecked?: string; summary?: string; summaryUpdatedAt?: string
}
export interface CptFeed { collectedAt: string; attemptedAt: string; stale: boolean; refreshFailed: boolean; sourceUpdated: string; records: LiveCptRecord[] }
export const CPT_STALE_MS = 48 * 60 * 60 * 1000
export const cptTimestamp = (v: unknown): v is string => typeof v === 'string' && v.length <= 50 && Number.isFinite(Date.parse(v))
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const status = (v: unknown): v is CptStatus => v === 'normal' || v === 'review' || v === 'suspend'
const text = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max
/** Public, minimal, explicit schema. No upstream tokens, policy URLs or user posts are accepted. */
export function parseCptFeed(value: unknown): CptFeed {
  if (!object(value) || !cptTimestamp(value.collectedAt) || !cptTimestamp(value.attemptedAt) || typeof value.stale !== 'boolean' || typeof value.refreshFailed !== 'boolean' || !text(value.sourceUpdated, 500) || !Array.isArray(value.records) || !value.records.length || value.records.length > 500) throw new Error('CPT自动更新数据无效。')
  const ids = new Set<string>()
  const records = value.records.map((r: unknown): LiveCptRecord => {
    if (!object(r) || !text(r.id, 200) || !/^usa-[a-z0-9-]+$/.test(r.id) || ids.has(r.id) || !text(r.nameEn, 300) || !r.nameEn.trim() || !status(r.status) || !status(r.initialStatus) || r.basis !== 'community' && r.basis !== 'initial' || !object(r.votes) || ['normal', 'review', 'suspend'].some(k => !Number.isSafeInteger((r.votes as Record<string, unknown>)[k]) || Number((r.votes as Record<string, unknown>)[k]) < 0 || Number((r.votes as Record<string, unknown>)[k]) > 1000) || r.latestReport !== null && !cptTimestamp(r.latestReport) || !text(r.evidence, 5000) || !text(r.scope, 5000) || r.note !== undefined && !text(r.note, 5000) || r.sourceChecked !== undefined && !text(r.sourceChecked, 500) || r.summary !== undefined && (!text(r.summary, 20000) || !cptTimestamp(r.summaryUpdatedAt)) || r.summaryUpdatedAt !== undefined && !cptTimestamp(r.summaryUpdatedAt)) throw new Error('CPT自动更新数据无效。')
    ids.add(r.id)
    return { id: r.id, nameEn: r.nameEn, status: r.status, initialStatus: r.initialStatus, basis: r.basis, votes: { normal: Number(r.votes.normal), review: Number(r.votes.review), suspend: Number(r.votes.suspend) }, latestReport: r.latestReport as string | null, evidence: r.evidence, scope: r.scope, ...(r.note !== undefined ? { note: r.note as string } : {}), ...(r.sourceChecked !== undefined ? { sourceChecked: r.sourceChecked as string } : {}), ...(r.summary !== undefined ? { summary: r.summary as string, summaryUpdatedAt: r.summaryUpdatedAt as string } : {}) }
  })
  return { collectedAt: value.collectedAt, attemptedAt: value.attemptedAt, stale: value.stale, refreshFailed: value.refreshFailed, sourceUpdated: value.sourceUpdated, records }
}
