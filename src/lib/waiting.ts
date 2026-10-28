import type { AppData, Program, Waiting, WaitingSource } from '../types'
import { dayDifference, isDate, localDate } from './dates'

export const WAITING_SOURCES: { value: WaitingSource; label: string }[] = [
  { value: 'application', label: '网申进度' }, { value: 'fee', label: '报名进度' }, { value: 'recommendation', label: '网推进度' },
]

export function waitingPrograms(data: AppData, order = data.waitingOrder ?? []): Program[] {
  const positions = new Map(order.map((id, index) => [id, index]))
  return data.programs.filter(p => p.waiting && p.stages.admission.status !== '拒信').sort((a, b) => (positions.get(a.id) ?? Infinity) - (positions.get(b.id) ?? Infinity) || 0)
}

export function moveWaiting(ids: readonly string[], id: string, target: string): string[] {
  const from = ids.indexOf(id), to = ids.indexOf(target)
  if (from < 0 || to < 0 || from === to) return [...ids]
  const next = [...ids]; next.splice(from, 1); next.splice(to, 0, id)
  return next
}

export function parseWaiting(raw: unknown, status: string | null): Waiting | undefined {
  if (raw === undefined) return undefined
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('等待设置无效。')
  const value = raw as Record<string, unknown>
  if (!WAITING_SOURCES.some(s => s.value === value.source) || status === '拒信') throw new Error('等待起点无效，拒信不能保留等待设置。')
  if (value.frozen === undefined) return { source: value.source as WaitingSource }
  const frozen = value.frozen as Record<string, unknown>
  if (!frozen || typeof frozen !== 'object' || Array.isArray(frozen) || status !== 'Offer' || typeof frozen.start !== 'string' || frozen.start !== '' && !isDate(frozen.start) || typeof frozen.end !== 'string' || !isDate(frozen.end) || typeof frozen.recorded !== 'boolean') throw new Error('Offer等待快照无效。')
  return { source: value.source as WaitingSource, frozen: { start: frozen.start, end: frozen.end, recorded: frozen.recorded } }
}

/** Called on real edits, never on reads. Old undated Offers must not be assigned today's date. */
export function settleWaiting(program: Program, before?: Program, today = localDate()): Program {
  if (!program.waiting) return program
  const { waiting: _waiting, ...base } = program
  const status = program.stages.admission.status
  if (status === '拒信') return base
  const waiting: Waiting = { source: program.waiting.source }
  if (status !== 'Offer') return { ...base, waiting }
  const actual = program.stages.admission.offerDate ?? ''
  if (before && before.stages.admission.status !== 'Offer') {
    waiting.frozen = { start: program.stages[waiting.source].date, end: actual || today, recorded: !actual }
  } else if (before && actual !== (before.stages.admission.offerDate ?? '')) {
    if (actual) waiting.frozen = { start: program.waiting.frozen?.start ?? program.stages[waiting.source].date, end: actual, recorded: false }
  } else if (program.waiting.frozen) waiting.frozen = { ...program.waiting.frozen }
  else if (actual) waiting.frozen = { start: program.stages[waiting.source].date, end: actual, recorded: false }
  return { ...base, waiting }
}

export function selectWaiting(data: AppData, id: string, source: WaitingSource | null, today = localDate()): AppData {
  const before = data.programs.find(p => p.id === id)
  if (!before || before.stages.admission.status === '拒信') throw new Error('拒信或不存在的专业不能设置等待。')
  const { waiting: old, ...base } = before
  let program: Program = base
  if (source) {
    const end = before.stages.admission.offerDate || old?.frozen?.end
    program = { ...base, waiting: { source, ...(before.stages.admission.status === 'Offer' && end ? { frozen: { start: before.stages[source].date, end, recorded: !before.stages.admission.offerDate } } : {}) } }
    program = settleWaiting(program, before, today)
  }
  if (JSON.stringify(program) === JSON.stringify(before)) return data
  const updatedAt = new Date().toISOString()
  return { ...data, updatedAt, ...(source === null && data.waitingOrder ? { waitingOrder: data.waitingOrder.filter(value => value !== id) } : {}), programs: data.programs.map(p => p.id === id ? { ...program, updatedAt } : p) }
}

export function waitingResult(program: Program, today = localDate()) {
  const offer = program.stages.admission.status === 'Offer'
  if (program.stages.admission.status === '拒信') return null
  if (offer && program.offerWaitDays !== undefined) return { days: program.offerWaitDays, offer: true, start: '', end: '', recorded: false, issue: '' }
  if (!program.waiting) return null
  const start = offer ? program.waiting.frozen?.start ?? program.stages[program.waiting.source].date : program.stages[program.waiting.source].date
  const end = offer ? program.stages.admission.offerDate || program.waiting.frozen?.end || '' : today
  const days = dayDifference(start, end)
  const issue = !start ? '起点日期未设置' : !end ? '请补填实际录取日期' : days !== null && days < 0 ? offer ? '录取日期早于起点，请检查日期' : '起点日期尚未到达' : ''
  return { days: issue ? null : days, offer, start, end, recorded: offer && !program.stages.admission.offerDate && !!program.waiting.frozen?.recorded, issue }
}
