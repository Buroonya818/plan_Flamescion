import type { AppData, FinalDecision, FinalIdentity, Program } from '../types'
import { publicUniversityId } from './schools'

/** Only the validated restricted-response path accepts this minimal identity. */
export function parseFinalIdentity(raw: unknown, selectedId?: string): FinalIdentity | undefined {
  if (raw === undefined) return
  const fail = (): never => { throw new Error('最终专业公开身份无效，不能导入私人存档。') }
  if (!selectedId || !raw || typeof raw !== 'object' || Array.isArray(raw)) return fail()
  const value = raw as Record<string, unknown>
  const text = (v: unknown, max: number, blank = false): v is string => typeof v === 'string' && v.length <= max && (blank || !!v.trim())
  if (Object.keys(value).some(key => !['programId', 'school', 'schoolNameEn', 'nameZh', 'nameEn', 'schoolId'].includes(key)) || value.programId !== selectedId || !text(value.school, 200) || !text(value.nameZh, 500) || !text(value.nameEn, 500, true) || value.schoolNameEn !== undefined && !text(value.schoolNameEn, 500) || value.schoolId !== undefined && value.schoolId !== null && !publicUniversityId(value.schoolId)) return fail()
  return { programId: selectedId, school: value.school, nameZh: value.nameZh, nameEn: value.nameEn, ...(value.schoolNameEn !== undefined ? { schoolNameEn: value.schoolNameEn as string } : {}), ...(value.schoolId !== undefined ? { schoolId: value.schoolId as string | null } : {}) }
}

export const finalProgram = (data: AppData) => data.programs.find(p => p.id === data.finalDecision?.selectedId && p.stages.admission.status === 'Offer' && !data.finalDecision.abandoned.includes(p.id))

export function decisionPrograms(data: AppData, decision = data.finalDecision): Program[] {
  const positions = new Map(decision?.order.map((id, i) => [id, i]) ?? [])
  return data.programs.filter(p => p.stages.admission.status === 'Offer').sort((a, b) =>
    Number(b.id === decision?.selectedId) - Number(a.id === decision?.selectedId) ||
    Number(decision?.abandoned.includes(a.id) ?? false) - Number(decision?.abandoned.includes(b.id) ?? false) ||
    (positions.get(a.id) ?? Infinity) - (positions.get(b.id) ?? Infinity) || a.serial - b.serial)
}

/** A strict optional extension: invalid references must fail an entire import/save. */
export function parseFinalDecision(raw: unknown, programs: Program[]): FinalDecision | undefined {
  if (raw === undefined) return
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('最终决策设置无效。')
  const value = raw as Record<string, unknown>, offers = new Set(programs.filter(p => p.stages.admission.status === 'Offer').map(p => p.id))
  const valid = (ids: unknown): ids is string[] => Array.isArray(ids) && ids.length <= offers.size && ids.every(id => typeof id === 'string' && offers.has(id)) && new Set(ids).size === ids.length
  if (Object.keys(value).some(key => !['order', 'abandoned', 'selectedId'].includes(key)) || !valid(value.order) || !valid(value.abandoned) || value.selectedId !== undefined && (typeof value.selectedId !== 'string' || !offers.has(value.selectedId) || value.abandoned.includes(value.selectedId))) throw new Error('最终决策只能引用未重复的真实 Offer，最终专业不能标记放弃。')
  return { order: [...value.order], abandoned: [...value.abandoned], ...(value.selectedId !== undefined ? { selectedId: value.selectedId as string } : {}) }
}

/** Real status/deletion edits clean up invalid references; reads never pick a replacement. */
export function reconcileFinalDecision(data: AppData): AppData {
  if (!data.finalDecision) return data
  const ids = new Set(data.programs.filter(p => p.stages.admission.status === 'Offer').map(p => p.id))
  const { selectedId, order, abandoned } = data.finalDecision
  return { ...data, finalDecision: { order: order.filter(id => ids.has(id)), abandoned: abandoned.filter(id => ids.has(id)), ...(selectedId && ids.has(selectedId) && !abandoned.includes(selectedId) ? { selectedId } : {}) } }
}

export function chooseFinalProgram(data: AppData, id: string | null): AppData {
  if (id !== null && (!data.programs.some(p => p.id === id && p.stages.admission.status === 'Offer') || data.finalDecision?.abandoned.includes(id))) throw new Error('只能选定未放弃的 Offer。')
  if ((data.finalDecision?.selectedId ?? null) === id) return data
  const { selectedId: _selected, ...decision } = data.finalDecision ?? { order: [], abandoned: [] }
  return { ...data, updatedAt: new Date().toISOString(), finalDecision: { ...decision, ...(id ? { selectedId: id } : {}) } }
}
