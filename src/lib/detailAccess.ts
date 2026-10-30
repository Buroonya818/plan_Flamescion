import type { AppData } from '../types'
import { configFor, defaultCustomization, extended } from './customization'

export const SENSITIVE_FIELDS = ['school', 'program', 'difficulty', 'priority', 'money'] as const
export type SensitiveField = typeof SENSITIVE_FIELDS[number]
export interface DetailVisibility { restricted: boolean; hiddenFields: SensitiveField[] }
export const FULL_DETAIL: DetailVisibility = { restricted: false, hiddenFields: [] }

/** Missing settings protect every field; existing explicit selections remain unchanged. */
export function parseHiddenFields(value: unknown): SensitiveField[] {
  if (value === undefined) return [...SENSITIVE_FIELDS]
  if (!Array.isArray(value) || value.some(field => !SENSITIVE_FIELDS.includes(field)) || new Set(value).size !== value.length) throw new Error('敏感信息选项无效。')
  return SENSITIVE_FIELDS.filter(field => value.includes(field))
}

/** Shared read-only projection; never mutate or save it over the private archive. */
export function restrictedDetail(data: AppData, fields: SensitiveField[]): AppData {
  const next = extended(data)
  const hidden = new Set(fields)
  const defaults = defaultCustomization()
  const config = configFor(next)
  if (hidden.has('difficulty')) config.difficulty = defaults.difficulty
  if (hidden.has('priority')) config.priority = defaults.priority
  // IDs may embed school/program names. Remap every reference in the response.
  const ids = new Map(next.programs.map(p => [p.id, `visible-${p.serial}`]))
  next.programs = next.programs.map(p => ({ ...p, id: ids.get(p.id)!,
    ...(hidden.has('school') ? { school: '—', schoolCode: '—' } : {}),
    ...(hidden.has('program') ? { nameZh: '—', nameEn: '' } : {}),
    ...(hidden.has('school') || hidden.has('program') ? { url: '' } : {}),
    ...(hidden.has('difficulty') ? { difficultyCode: 'D', difficulty: defaults.difficulty.find(t => t.id === 'D')!.label } : {}),
    ...(hidden.has('priority') ? { priority: 'E' } : {}),
    ...(hidden.has('money') ? { stages: { ...p.stages, fee: { ...p.stages.fee, money: null }, deposit: { ...p.stages.deposit, money: null } } } : {}),
  }))
  next.pinnedIds = next.pinnedIds.map(id => ids.get(id)!)
  if (next.waitingOrder) next.waitingOrder = next.waitingOrder.map(id => ids.get(id)!)
  // The catalog can contain empty schools not represented by any program.
  if (hidden.has('school')) delete next.schools
  if (hidden.has('priority') && ['priority', 'custom'].includes(next.sortMode) || hidden.has('difficulty') && next.sortMode === 'difficulty') next.sortMode = 'serial'
  return next
}
