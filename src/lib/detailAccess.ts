import type { AppData } from '../types'
import { configFor, defaultCustomization, extended } from './customization'
import { finalProgram } from './finalDecision'
import { publicUniversityId } from './schools'

export const DETAIL_POLICY_VERSION = 2
export const SENSITIVE_FIELDS = ['school', 'program', 'difficulty', 'priority', 'money', 'notes', 'preparation'] as const
export type SensitiveField = typeof SENSITIVE_FIELDS[number]
export interface DetailVisibility { restricted: boolean; hiddenFields: SensitiveField[] }
export const FULL_DETAIL: DetailVisibility = { restricted: false, hiddenFields: [] }

/** Validate explicit current selections separately from the one-time policy upgrade. */
export function parseHiddenFields(value: unknown): SensitiveField[] {
  if (value === undefined) return [...SENSITIVE_FIELDS]
  if (!Array.isArray(value) || value.some(field => !SENSITIVE_FIELDS.includes(field)) || new Set(value).size !== value.length) throw new Error('敏感信息选项无效。')
  return SENSITIVE_FIELDS.filter(field => value.includes(field))
}

export function upgradeHiddenFields(value: unknown, version: unknown): SensitiveField[] {
  const fields = parseHiddenFields(value)
  if (version !== undefined && version !== 1 && version !== DETAIL_POLICY_VERSION) throw new Error('敏感信息选项无效。')
  return version === DETAIL_POLICY_VERSION ? fields : [...SENSITIVE_FIELDS]
}

/** Shared read-only projection; never mutate or save it over the private archive. */
export function restrictedDetail(data: AppData, fields: SensitiveField[]): AppData {
  const next = extended(data)
  const hidden = new Set(fields)
  const defaults = defaultCustomization()
  const config = configFor(next)
  // This exception belongs only to the final card, never the ordinary program row.
  delete next.rankingQueues // Queue names and simulated preferences are private, regardless of hidden fields.
  delete next.finalIdentity
  const selected = finalProgram(data)
  if (selected) {
    const school = data.schools?.find(s => s.name === selected.school)
    next.finalIdentity = { programId: `visible-${selected.serial}`, school: selected.school, nameZh: selected.nameZh, nameEn: selected.nameEn,
      ...(school?.nameEn ? { schoolNameEn: school.nameEn } : {}),
      ...(school?.knowledgeId !== undefined ? { schoolId: publicUniversityId(school.knowledgeId) ? school.knowledgeId : null } : {}) }
  }
  if (hidden.has('difficulty')) config.difficulty = defaults.difficulty
  if (hidden.has('priority')) config.priority = defaults.priority
  // Candidate lists and legacy missing entries can contain the same private
  // recommender/material details as notes. Demo access must not expose them.
  if (hidden.has('notes')) { config.recommendationItems = []; config.materialItems = [] }
  // IDs may embed school/program names. Remap every reference in the response.
  const ids = new Map(next.programs.map(p => [p.id, `visible-${p.serial}`]))
  next.programs = next.programs.map(p => ({ ...p, id: ids.get(p.id)!,
    ...(hidden.has('school') ? { school: '—', schoolCode: '—' } : {}),
    ...(hidden.has('program') ? { nameZh: '—', nameEn: '' } : {}),
    ...(hidden.has('school') || hidden.has('program') ? { url: '' } : {}),
    ...(hidden.has('difficulty') ? { difficultyCode: 'D1', difficulty: defaults.difficulty.find(t => t.id === 'D1')!.label } : {}),
    ...(hidden.has('priority') ? { priority: 'E' } : {}),
    stages: Object.fromEntries(Object.entries(p.stages).map(([key, progress]) => {
      const next = { ...progress, ...(hidden.has('notes') ? { note: '', missing: [] } : {}), ...(hidden.has('money') && ['fee', 'deposit'].includes(key) ? { money: null } : {}) }
      if (hidden.has('money')) delete next.materialFees
      if (hidden.has('notes')) { delete next.recommenders; delete next.admissionEvents }
      return [key, next]
    })) as typeof p.stages,
  }))
  if (hidden.has('money')) delete next.expenseSettlement
  if (hidden.has('preparation')) delete next.preparation
  else if (hidden.has('notes') && next.preparation) {
    next.preparation.items = Object.fromEntries(Object.entries(next.preparation.items).map(([key, item]) => [key, { ...item, note: '' }]))
    next.preparation.exams = next.preparation.exams.map(exam => ({ ...exam, note: '' }))
  }
  next.pinnedIds = next.pinnedIds.map(id => ids.get(id)!)
  if (next.waitingOrder) next.waitingOrder = next.waitingOrder.map(id => ids.get(id)!)
  if (next.finalDecision) next.finalDecision = { order: next.finalDecision.order.map(id => ids.get(id)!), abandoned: next.finalDecision.abandoned.map(id => ids.get(id)!), ...(next.finalDecision.selectedId ? { selectedId: ids.get(next.finalDecision.selectedId)! } : {}) }
  // The catalog can contain empty schools not represented by any program.
  if (hidden.has('school')) delete next.schools
  if (hidden.has('priority') && ['priority', 'custom'].includes(next.sortMode) || hidden.has('difficulty') && next.sortMode === 'difficulty') next.sortMode = 'serial'
  return next
}
