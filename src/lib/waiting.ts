import type { AppData, Program, Waiting, WaitingColor, WaitingSort, WaitingSource } from '../types'
import { dayDifference, isDate, localDate } from './dates'
import { configFor } from './customization'

export const WAITING_SORTS: { value: WaitingSort; label: string }[] = [
  { value: 'custom', label: '自定义排列' }, { value: 'serial', label: '按编号排列' },
  { value: 'duration', label: '按等待天数排列（长→短）' }, { value: 'offer', label: '按获得 Offer 顺序（早→晚）' },
]
export function parseWaitingSort(value: unknown): WaitingSort | undefined {
  if (value === undefined) return
  if (!WAITING_SORTS.some(option => option.value === value)) throw new Error('等待排列方式无效。')
  return value as WaitingSort
}

export const WAITING_SOURCES: { value: WaitingSource; label: string }[] = [
  { value: 'application', label: '网申进度' }, { value: 'fee', label: '报名进度' }, { value: 'recommendation', label: '网推进度' },
]
export const WAITING_COLORS: { value: WaitingColor; label: string; background: string }[] = [
  { value: 'sky', label: '晴空蓝', background: '#deedff' },
  { value: 'aqua', label: '浅湖青', background: '#d3f3f4' },
  { value: 'mint', label: '嫩芽绿', background: '#e1f1cc' },
  { value: 'lemon', label: '柠檬黄', background: '#fff2bb' },
  { value: 'peach', label: '浅杏橙', background: '#ffe3c5' },
  { value: 'lilac', label: '丁香紫', background: '#eeddf9' },
  { value: 'rose', label: '樱花粉', background: '#f9dfea' },
  { value: 'periwinkle', label: '长春花蓝', background: '#e0e1fc' },
]

export function waitingAppearance(program: Program, today = localDate(), theme?: { background: string }) {
  const result = waitingResult(program, today)
  const inactive = result?.issue === '起点日期未设置' || result?.issue === '起点日期尚未到达'
  const rejected = program.stages.admission.status === '拒信'
  return { inactive, rejected, offer: !inactive && !!result?.offer, background: rejected ? '#d3d7dd' : inactive ? '#edf0f3' : (!program.waiting?.color || program.waiting.color === 'university') && theme ? theme.background : (WAITING_COLORS.find(c => c.value === program.waiting?.color) ?? WAITING_COLORS[0]).background }
}

/** A presentation preference only; never changes progress or business timestamps. */
export function colorWaiting(data: AppData, id: string, color: WaitingColor): AppData {
  if (color !== 'university' && !WAITING_COLORS.some(c => c.value === color)) throw new Error('等待颜色无效。')
  const program = data.programs.find(p => p.id === id)
  if (!program?.waiting) throw new Error('等待设置无效。')
  if (program.waiting.color === color) return data
  return { ...data, programs: data.programs.map(p => p.id === id ? { ...p, waiting: { ...p.waiting!, color } } : p) }
}

/** New timers never offer a program already represented by a waiting card. */
export function waitingCandidates(data: AppData): Program[] { return data.programs.filter(program => !program.waiting) }

export function waitingPrograms(data: AppData, order = data.waitingOrder ?? [], mode = data.waitingSort ?? 'custom', today = localDate()): Program[] {
  return sortedWaitingPrograms(data, data.programs.filter(p => p.waiting), mode, today, order)
}

/** Sort a projected selection without requiring a timer or changing the saved order. */
export function sortedWaitingPrograms(data: AppData, programs: readonly Program[], mode: WaitingSort, today = localDate(), order = data.waitingOrder ?? []): Program[] {
  const positions = new Map(order.map((id, index) => [id, index]))
  const priorities = new Map(configFor(data).priority.map((tag, i) => [tag.id, i]))
  const priority = (a: Program, b: Program) => (priorities.get(a.priority) ?? Infinity) - (priorities.get(b.priority) ?? Infinity) || a.serial - b.serial
  const offerDate = (p: Program) => {
    const date = p.stages.admission.offerDate || p.waiting?.frozen?.end
    return date && isDate(date) && date <= today ? date : null
  }
  const duration = (p: Program) => {
    const result = waitingResult(p, today)
    return result && (!result.end || result.end <= today) ? result.days : null
  }
  return [...programs].sort((a, b) => {
    const rejected = Number(a.stages.admission.status === '拒信') - Number(b.stages.admission.status === '拒信')
    if (rejected) return rejected
    if (mode === 'custom') return (positions.get(a.id) ?? Infinity) - (positions.get(b.id) ?? Infinity) || 0
    if (mode === 'serial') return a.serial - b.serial
    const offers = Number(b.stages.admission.status === 'Offer') - Number(a.stages.admission.status === 'Offer')
    if (offers) return offers
    if (mode === 'duration') {
      const x = duration(a), y = duration(b)
      return Number(x === null) - Number(y === null) || (x !== null && y !== null ? y - x : 0) || priority(a, b)
    }
    if (a.stages.admission.status === 'Offer') {
      const x = offerDate(a), y = offerDate(b)
      return Number(x === null) - Number(y === null) || (x && y ? x.localeCompare(y) : 0) || priority(a, b)
    }
    return priority(a, b)
  })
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
  if (Object.keys(value).some(key => !['source', 'frozen', 'color'].includes(key)) || value.color !== undefined && value.color !== 'university' && !WAITING_COLORS.some(c => c.value === value.color)) throw new Error('等待颜色或字段无效。')
  const color = value.color === undefined ? {} : { color: value.color as WaitingColor }
  if (!WAITING_SOURCES.some(s => s.value === value.source)) throw new Error('等待起点无效。')
  if (value.frozen === undefined) return { source: value.source as WaitingSource, ...color }
  const frozen = value.frozen as Record<string, unknown>
  if (!frozen || typeof frozen !== 'object' || Array.isArray(frozen) || Object.keys(frozen).some(key => !['start', 'end', 'recorded'].includes(key)) || !['Offer', '拒信'].includes(status ?? '') || typeof frozen.start !== 'string' || frozen.start !== '' && !isDate(frozen.start) || typeof frozen.end !== 'string' || !isDate(frozen.end) || typeof frozen.recorded !== 'boolean') throw new Error('录取结果等待快照无效。')
  return { source: value.source as WaitingSource, ...color, frozen: { start: frozen.start, end: frozen.end, recorded: frozen.recorded } }
}

/** Called on real edits, never on reads. Old undated Offers must not be assigned today's date. */
export function settleWaiting(program: Program, before?: Program, today = localDate()): Program {
  if (!program.waiting) return program
  const { waiting: _waiting, ...base } = program
  const status = program.stages.admission.status
  const waiting: Waiting = { source: program.waiting.source, ...(program.waiting.color ? { color: program.waiting.color } : {}) }
  if (status === '拒信') {
    if (before && before.stages.admission.status !== '拒信') waiting.frozen = { start: program.stages[waiting.source].date, end: today, recorded: true }
    else if (program.waiting.frozen) waiting.frozen = { ...program.waiting.frozen }
    return { ...base, waiting }
  }
  if (status !== 'Offer') return { ...base, waiting }
  const actual = program.stages.admission.offerDate ?? ''
  if (before && before.stages.admission.status !== 'Offer') {
    waiting.frozen = { start: program.stages[waiting.source].date, end: actual || today, recorded: !actual }
  } else if (before && actual !== (before.stages.admission.offerDate ?? '')) {
    if (actual) waiting.frozen = { start: program.waiting.frozen?.start ?? program.stages[waiting.source].date, end: actual, recorded: false }
  } else if (program.waiting.frozen && (!before || before.stages.admission.status === 'Offer')) waiting.frozen = { ...program.waiting.frozen }
  else if (actual) waiting.frozen = { start: program.stages[waiting.source].date, end: actual, recorded: false }
  return { ...base, waiting }
}

export function selectWaiting(data: AppData, id: string, source: WaitingSource | null, today = localDate()): AppData {
  const before = data.programs.find(p => p.id === id)
  if (!before) throw new Error('不存在的专业不能设置等待。')
  const { waiting: old, ...base } = before
  let program: Program = base
  if (source) {
    const rejected = before.stages.admission.status === '拒信'
    const end = (rejected ? '' : before.stages.admission.offerDate) || old?.frozen?.end
    program = { ...base, waiting: { source, ...(old?.color ? { color: old.color } : {}), ...(['Offer', '拒信'].includes(before.stages.admission.status ?? '') && end ? { frozen: { start: before.stages[source].date, end, recorded: rejected || !before.stages.admission.offerDate } } : {}) } }
    program = settleWaiting(program, before, today)
  }
  if (JSON.stringify(program) === JSON.stringify(before)) return data
  const updatedAt = new Date().toISOString()
  return { ...data, updatedAt, ...(source === null && data.waitingOrder ? { waitingOrder: data.waitingOrder.filter(value => value !== id) } : {}), programs: data.programs.map(p => p.id === id ? { ...program, updatedAt } : p) }
}

export function waitingResult(program: Program, today = localDate()) {
  const offer = program.stages.admission.status === 'Offer'
  const rejected = program.stages.admission.status === '拒信', ended = offer || rejected
  if (offer && program.offerWaitDays !== undefined) return { days: program.offerWaitDays, offer: true, rejected: false, start: '', end: '', recorded: false, issue: '' }
  if (!program.waiting) return null
  const start = ended ? program.waiting.frozen?.start ?? program.stages[program.waiting.source].date : program.stages[program.waiting.source].date
  const end = rejected ? program.waiting.frozen?.end || '' : offer ? program.stages.admission.offerDate || program.waiting.frozen?.end || '' : today
  const days = dayDifference(start, end)
  const issue = !start ? '起点日期未设置' : !end ? rejected ? '拒信结束日期未记录' : '请补填实际录取日期' : days !== null && days < 0 ? ended ? '录取日期早于起点，请检查日期' : '起点日期尚未到达' : ''
  return { days: issue ? null : days, offer, rejected, start, end, recorded: (rejected || offer && !program.stages.admission.offerDate) && !!program.waiting.frozen?.recorded, issue }
}
