import { describe, expect, it } from 'vitest'
import { clearApplicationProgress, createInitialData, parseBackup, updateProgress } from './domain'
import { dayDifference, isDate, taskUrgency } from './dates'
import { selectWaiting, settleWaiting, waitingResult } from './waiting'
import { serverStamped } from '../../server/handler'

const initial = () => {
  const data = createInitialData()
  data.programs[0].stages.application.date = '2026-09-01'
  data.programs[0].stages.fee.date = '2026-09-05'
  data.programs[0].stages.recommendation.date = '2026-09-10'
  return data
}

describe('civil dates and urgency', () => {
  it('uses date differences across leap days, DST and year boundaries without counting the start day', () => {
    expect(dayDifference('2024-02-28', '2024-03-01')).toBe(2)
    expect(dayDifference('2026-03-08', '2026-03-09')).toBe(1)
    expect(dayDifference('2026-10-25', '2026-10-26')).toBe(1)
    expect(dayDifference('2026-12-31', '2027-01-01')).toBe(1)
    expect(dayDifference('2026-10-26', '2026-10-26')).toBe(0)
    expect(dayDifference('2026-02-30', '2026-03-01')).toBeNull()
    expect(isDate('1000-01-01')).toBe(true); expect(isDate('9999-12-31')).toBe(true)
  })
  it('interpolates red to green, caps overdue and far-future tasks and retains text labels', () => {
    const today = '2026-10-26'
    expect(taskUrgency('2026-10-20', today).color).toBe(taskUrgency(today, today).color)
    expect(taskUrgency(today, today).color).toBe('hsl(0 70% 25%)')
    expect(taskUrgency('2026-11-02', today).color).toBe('hsl(60 70% 25%)')
    expect(taskUrgency('2026-11-09', today).color).toBe('hsl(120 70% 25%)')
    expect(taskUrgency('2027-01-01', today).color).toBe(taskUrgency('2026-11-09', today).color)
    expect(taskUrgency(today, today).label).toBe('今日待办')
  })
})

describe('per-program waiting and Offer snapshots', () => {
  it.each(['application', 'fee', 'recommendation'] as const)('selects %s independently and computes daily waits without modifying data', source => {
    const data = selectWaiting(initial(), 'program-001', source)
    const original = JSON.stringify(data)
    expect(waitingResult(data.programs[0], '2026-09-20')?.days).toBe(source === 'application' ? 19 : source === 'fee' ? 15 : 10)
    expect(waitingResult(data.programs[0], '2026-09-21')?.days).toBe(source === 'application' ? 20 : source === 'fee' ? 16 : 11)
    expect(JSON.stringify(data)).toBe(original)
    expect(data.programs[1].waiting).toBeUndefined()
    expect(selectWaiting(data, 'program-001', null).programs[0].waiting).toBeUndefined()
  })
  it('freezes start and end on new Offer; unrelated source edits and later days do not change the duration', () => {
    let data = selectWaiting(initial(), 'program-001', 'application')
    data = updateProgress(data, 'program-001', 'admission', { ...data.programs[0].stages.admission, status: 'Offer', offerDate: '2026-09-30' })
    expect(waitingResult(data.programs[0], '2026-10-30')?.days).toBe(29)
    data = updateProgress(data, 'program-001', 'application', { ...data.programs[0].stages.application, date: '2026-09-20' })
    expect(waitingResult(data.programs[0], '2027-01-01')?.days).toBe(29)
    data = selectWaiting(data, 'program-001', 'application')
    expect(waitingResult(data.programs[0])?.days).toBe(10)
    data = updateProgress(data, 'program-001', 'admission', { ...data.programs[0].stages.admission, offerDate: '2026-10-01' })
    expect(waitingResult(data.programs[0])?.days).toBe(11)
  })
  it('records an undated new Offer using the server date, without inventing offerDate; old undated Offers stay unknown', () => {
    const before = selectWaiting(initial(), 'program-001', 'application')
    const input = structuredClone(before); input.programs[0].stages.admission.status = 'Offer'
    const saved = serverStamped(before, input, Date.parse('2026-10-26T23:59:59.000Z'))
    expect(saved.programs[0].waiting?.frozen).toEqual({ start: '2026-09-01', end: '2026-10-26', recorded: true })
    expect(saved.programs[0].stages.admission.offerDate).toBe('')
    expect(waitingResult(saved.programs[0], '2027-01-01')?.days).toBe(55)
    expect(waitingResult(saved.programs[0])?.recorded).toBe(true)
    const old = initial(); old.programs[0].stages.admission.status = 'Offer'
    const selected = selectWaiting(old, 'program-001', 'application')
    expect(selected.programs[0].waiting?.frozen).toBeUndefined()
    expect(waitingResult(selected.programs[0])?.issue).toBe('请补填实际录取日期')
    expect(parseBackup(selected).programs[0].waiting?.frozen).toBeUndefined()
  })
  it('removes waits on rejection, unfreezes withdrawn Offers and clears progress without retaining snapshots', () => {
    let data = selectWaiting(initial(), 'program-001', 'application')
    data = updateProgress(data, 'program-001', 'admission', { ...data.programs[0].stages.admission, status: 'Offer', offerDate: '2026-09-30' })
    const withdrawn = updateProgress(data, 'program-001', 'admission', { ...data.programs[0].stages.admission, status: '等待中' })
    expect(withdrawn.programs[0].waiting?.frozen).toBeUndefined()
    expect(waitingResult(withdrawn.programs[0], '2026-10-01')?.days).toBe(30)
    const rejected = updateProgress(data, 'program-001', 'admission', { ...data.programs[0].stages.admission, status: '拒信' })
    expect(rejected.programs[0].waiting).toBeUndefined(); expect(waitingResult(rejected.programs[0])).toBeNull()
    expect(() => selectWaiting(rejected, 'program-001', 'application')).toThrow()
    expect(clearApplicationProgress(data).programs[0].waiting).toBeUndefined()
  })
  it('does not display negative or fictional days for missing, future and inverted dates', () => {
    let data = selectWaiting(initial(), 'program-001', 'application')
    expect(waitingResult(data.programs[0], '2026-08-01')?.issue).toBe('起点日期尚未到达')
    data.programs[0].stages.application.date = ''
    expect(waitingResult(data.programs[0])?.issue).toBe('起点日期未设置')
    data.programs[0].stages.application.date = '2026-09-01'
    data.programs[0].stages.admission.status = 'Offer'; data.programs[0].stages.admission.offerDate = '2026-08-31'
    data.programs[0] = settleWaiting(data.programs[0])
    expect(waitingResult(data.programs[0])?.days).toBeNull()
    expect(waitingResult(data.programs[0])?.issue).toContain('早于')
  })
  it('round trips supported backups, rejects malformed snapshots and accepts derived days only in public projections', () => {
    const data = selectWaiting(initial(), 'program-001', 'application')
    expect(parseBackup(JSON.parse(JSON.stringify(data)))).toEqual(data)
    const malformed = structuredClone(data) as any
    malformed.programs[0].waiting.source = 'ps'
    expect(() => parseBackup(malformed)).toThrow()
    malformed.programs[0].waiting = { source: 'application', frozen: { start: '2026-09-01', end: '2026-02-30', recorded: true } }
    malformed.programs[0].stages.admission.status = 'Offer'
    expect(() => parseBackup(malformed)).toThrow()
    delete malformed.programs[0].waiting
    malformed.programs[0].offerWaitDays = 7
    expect(() => parseBackup(malformed)).toThrow()
    expect(parseBackup(malformed, true).programs[0].offerWaitDays).toBe(7)
    malformed.programs[0].offerWaitDays = -1
    expect(() => parseBackup(malformed, true)).toThrow()
  })
})
