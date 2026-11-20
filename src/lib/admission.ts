import { STAGES } from '../data/stages'
import type { AdmissionEvent, Customization, Program, Progress } from '../types'
import { isDate, localDate } from './dates'

export const PRIMARY_ADMISSION = ['等待中', 'WL', 'Offer', '拒信'] as const
export const isPrimaryAdmission = (value: unknown) => PRIMARY_ADMISSION.some(status => status === value)
export const ADMISSION_EVENT_LIMIT = 50
const defaultOptions = STAGES.find(stage => stage.key === 'admission')!.options
export function admissionEventOptions(customization?: Customization) {
  return (customization?.stages.admission ?? defaultOptions).filter(option => !isPrimaryAdmission(option.value))
}

/** A legacy secondary status used the only available date field. Retain both the
 * original planned date and the event it described, without inventing a time. */
export function upgradeAdmission(progress: Progress, customization?: Customization): Progress {
  if (progress.admissionEvents !== undefined || progress.status === null || isPrimaryAdmission(progress.status) || !admissionEventOptions(customization).some(option => option.value === progress.status)) return progress
  return { ...progress, status: '等待中', admissionEvents: [{ id: 'legacy-admission', kind: progress.status, date: progress.date }] }
}

export function parseAdmissionEvents(value: unknown, customization?: Customization): AdmissionEvent[] {
  const message = '录取跟进事项无效：最多50项，请检查类别、日期或时间。'
  if (!Array.isArray(value) || value.length > ADMISSION_EVENT_LIMIT) throw new Error(message)
  const kinds = new Set(admissionEventOptions(customization).map(option => option.value)), seen = new Set<string>()
  return value.map(row => {
    if (!row || typeof row !== 'object' || Array.isArray(row) || Object.keys(row).some(key => !['id', 'kind', 'date', 'time'].includes(key)) ||
        typeof row.id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(row.id) || seen.has(row.id) || typeof row.kind !== 'string' || !kinds.has(row.kind) ||
        typeof row.date !== 'string' || row.date !== '' && !isDate(row.date) ||
        row.time !== undefined && (row.kind !== '面试' || !row.date || typeof row.time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(row.time))) throw new Error(message)
    seen.add(row.id)
    return { id: row.id, kind: row.kind, date: row.date, ...(row.time !== undefined ? { time: row.time } : {}) }
  })
}

export function activeInterviews(program: Program): AdmissionEvent[] {
  const admission = program.stages.admission
  return admission.status === 'Offer' || admission.status === '拒信' || program.stages.decision.status === '已放弃' ? [] : (admission.admissionEvents ?? []).filter(event => event.kind === '面试')
}
export function compareInterview(a: AdmissionEvent, b: AdmissionEvent) {
  return Number(!a.date) - Number(!b.date) || a.date.localeCompare(b.date) || (a.time ?? '24:00').localeCompare(b.time ?? '24:00')
}
export function nextInterview(program: Program, today = localDate()) {
  return activeInterviews(program).filter(event => !event.date || event.date >= today).sort(compareInterview)[0]
}
