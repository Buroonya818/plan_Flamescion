import { EXAM_TYPES, EXAM_VARIANTS, PREPARATION_ITEMS, PREPARATION_STATUSES } from '../data/preparation'
import type { AppData, ExamSitting, ExamType, Preparation, PreparationItem } from '../types'
import { dayDifference, isDate, localDate } from './dates'

const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const fail = (): never => { throw new Error('前期材料或考试成绩格式无效，请核对日期、分项范围及版本。') }
const text = (v: unknown) => typeof v === 'string' && v.length <= 10000
const date = (v: unknown) => typeof v === 'string' && (v === '' || isDate(v))
export const emptyPreparationItem = (): PreparationItem => ({ status: 'unset', date: '', note: '' })
export const emptyPreparation = (): Preparation => ({ items: {}, selectedExams: [], exams: [] })
export const examVariant = (id: string) => EXAM_VARIANTS.find(v => v.id === id)

/** Display only recorded fields; never infer missing totals or percentile ranks. */
export function examScoreEntries(exam: ExamSitting): { id: string; label: string; value: string }[] {
  const entries = examVariant(exam.variant)!.fields.flatMap(field => {
    const value = exam.scores[field.id]
    if (value == null) return []
    return [{ id: field.id, label: field.label, value: field.choices ? field.choices[value] : field.unit === '%' ? `${value}%` : `${value} / ${field.max}` }]
  })
  if (exam.type === 'gre' && exam.scores.verbal != null && exam.scores.quant != null) entries.unshift({ id: 'vq-sum', label: 'V+Q参考合计（写作单列）', value: `${exam.scores.verbal + exam.scores.quant} / 340` })
  return entries
}

/** Optional extension: old archives remain unchanged. Rebuild every nested record. */
export function parsePreparation(input: unknown): Preparation | undefined {
  if (input === undefined) return undefined
  if (!object(input) || !object(input.items) || Object.keys(input.items).some(key => !PREPARATION_ITEMS.some(item => item.id === key)) || !Array.isArray(input.selectedExams) || input.selectedExams.some(v => !EXAM_TYPES.some(t => t.value === v)) || new Set(input.selectedExams).size !== input.selectedExams.length || !Array.isArray(input.exams) || input.exams.length > 300) return fail()
  const items: Preparation['items'] = {}
  for (const [key, item] of Object.entries(input.items)) {
    if (!object(item) || !PREPARATION_STATUSES.some(s => s.value === item.status) || !date(item.date) || !text(item.note)) return fail()
    items[key] = { status: item.status, date: item.date, note: item.note } as PreparationItem
  }
  const ids = new Set<string>()
  const selectedExams = input.selectedExams
  const exams = input.exams.map(raw => {
    if (!object(raw) || typeof raw.id !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(raw.id) || ids.has(raw.id) || !selectedExams.includes(raw.type) || typeof raw.variant !== 'string' || typeof raw.date !== 'string' || !isDate(raw.date) || !date(raw.resultDate) || raw.resultDate !== '' && String(raw.resultDate) < raw.date || !text(raw.note) || !object(raw.scores)) return fail()
    ids.add(raw.id)
    const variant = examVariant(raw.variant)
    if (!variant || variant.type !== raw.type || Object.keys(raw.scores).some(key => !variant.fields.some(f => f.id === key))) return fail()
    const scores: ExamSitting['scores'] = {}
    for (const field of variant.fields) {
      const value = raw.scores[field.id]
      if (value === undefined) continue
      if (value !== null && (typeof value !== 'number' || !Number.isFinite(value) || value < field.min || value > field.max || Math.abs((value - field.min) / field.step - Math.round((value - field.min) / field.step)) > .000001)) return fail()
      scores[field.id] = value as number | null
    }
    return { id: raw.id, type: variant.type, variant: variant.id, date: raw.date, resultDate: raw.resultDate, scores, note: raw.note } as ExamSitting
  })
  return { items, selectedExams: EXAM_TYPES.filter(t => selectedExams.includes(t.value)).map(t => t.value), exams }
}

export function updatePreparation(data: AppData, input: Preparation): AppData {
  const preparation = parsePreparation(input)!
  if (JSON.stringify(data.preparation ?? emptyPreparation()) === JSON.stringify(preparation)) return data
  return { ...data, preparation, updatedAt: new Date().toISOString() }
}

/** Civil year anniversary, clamping leap day instead of drifting into March. */
export function addYears(value: string, years: number): string {
  const [y, m, d] = value.split('-').map(Number), year = y + years
  const day = Math.min(d, new Date(Date.UTC(year, m, 0)).getUTCDate())
  return `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}
export function examValidity(exam: ExamSitting, today = localDate()): { state: 'pending' | 'scheduled' | 'undated' | 'indefinite' | 'valid' | 'soon' | 'expired'; expires?: string; days?: number } {
  if (exam.date > today) return { state: 'scheduled' }
  if (!examVariant(exam.variant)!.fields.some(f => f.unit !== '%' && exam.scores[f.id] != null)) return { state: 'pending' }
  const years = examVariant(exam.variant)!.years
  if (years === null) return { state: 'indefinite' }
  const base = exam.type === 'topik' ? exam.resultDate : exam.date
  if (!base) return { state: 'undated' }
  if (base > today) return { state: 'pending' }
  const expires = addYears(base, years), days = dayDifference(today, expires)!
  return { state: days < 0 ? 'expired' : days <= 90 ? 'soon' : 'valid', expires, days }
}

export function newExam(type: ExamType): ExamSitting {
  return { id: crypto.randomUUID(), type, variant: EXAM_VARIANTS.find(v => v.type === type)!.id, date: localDate(), resultDate: '', scores: {}, note: '' }
}
