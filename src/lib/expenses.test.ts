import { describe, expect, it } from 'vitest'
import { createInitialData, emptyMoney, parseBackup } from './domain'
import { expenseSummary } from './expenses'
import { extended } from './customization'
import { restrictedDetail } from './detailAccess'
import { parseSnapshot } from './cloud'
import { LEGACY_APPLICATION_OPTIONS } from '../data/stages'

describe('confirmed CNY costs grouped by existing planned dates', () => {
  function sample() {
    const data = createInitialData(), p = data.programs
    p[0].stages.fee = { ...p[0].stages.fee, status: '已缴费', date: '2026-10-01', money: { ...emptyMoney(), actual: 100, planned: 9999 } }
    p[0].stages.deposit = { ...p[0].stages.deposit, status: '已缴纳', date: '2026-10-02', money: { ...emptyMoney(), actual: 200, actualCurrency: 'HKD', exchangeRate: .91 } }
    p[1].stages.fee = { ...p[1].stages.fee, status: '已缴费', money: { ...emptyMoney(), actual: 50 } }
    p[2].stages.fee = { ...p[2].stages.fee, status: '待缴费', date: '2026-10-01', money: { ...emptyMoney(), actual: 777, planned: 888 } }
    p[3].stages.deposit = { ...p[3].stages.deposit, status: '已缴纳', date: '2026-10-02', money: { ...emptyMoney(), actual: 100, actualCurrency: 'GBP' } }
    return data
  }
  it('counts only paid actuals, not plans, and excludes missing rates without treating them as confirmed zero payments', () => {
    const data = sample(), before = structuredClone(data), summary = expenseSummary(data.programs)
    expect(summary).toMatchObject({ fee: 150, deposit: 182, total: 332, count: 4, missing: 1, undated: 1 })
    expect(summary.days.map(day => day.date)).toEqual(['2026-10-01', '2026-10-02', ''])
    expect(data).toEqual(before)
  })
  it('uses inclusive planned-date intervals and keeps undated records out of an explicit range', () => {
    const data = sample()
    expect(expenseSummary(data.programs, '2026-10-02', '2026-10-02')).toMatchObject({ fee: 0, deposit: 182, total: 182, count: 2, missing: 1, undated: 1 })
    expect(expenseSummary(data.programs, '', '2026-10-01').total).toBe(100)
    expect(expenseSummary(data.programs, '2026-10-03').count).toBe(0)
    for (const dates of [['2026-11-01', '2026-10-01'], ['2026-02-30', ''], ['', 'bad']]) expect(() => expenseSummary(data.programs, ...dates)).toThrow()
  })
  it('rounds each payment to fen, handles zero actuals and refuses unsafe totals', () => {
    const data = sample()
    data.programs[0].stages.fee.money!.actual = 1.005
    data.programs[1].stages.fee.money!.actual = .1
    expect(expenseSummary(data.programs).fee).toBe(1.11)
    data.programs[0].stages.fee.money!.actual = 0
    expect(expenseSummary(data.programs).fee).toBe(.1)
    data.programs[0].stages.fee.money!.actual = Number.MAX_VALUE
    expect(expenseSummary(data.programs).missing).toBe(2)
    for (const p of data.programs.slice(0, 2)) p.stages.fee.money!.actual = Number.MAX_SAFE_INTEGER / 200
    expect(expenseSummary(data.programs).fee).toBeNull()
  })
  it('counts same-currency payments directly and converts other payments with both rates before rounding', () => {
    const { programs } = sample()
    expect(expenseSummary(programs, '', '', { currency: 'GBP' })).toMatchObject({ fee: 0, deposit: 100, total: 100, missing: 3 })
    expect(expenseSummary(programs, '', '', { currency: 'GBP', cnyPerUnit: 8 })).toMatchObject({ fee: 18.75, deposit: 122.75, total: 141.5, missing: 0 })
    expect(expenseSummary(programs, '2026-10-02', '2026-10-02', { currency: 'HKD', cnyPerUnit: .91 })).toMatchObject({ fee: 0, deposit: 200, total: 200, count: 2, missing: 1 })
    expect(expenseSummary(programs, '', '', { currency: 'JPY', cnyPerUnit: .05 })).toMatchObject({ fee: 3000, deposit: 3640, total: 6640, missing: 1 })
  })
})

describe('expense boundary and historical application status', () => {
  it('removes all money fields at the data boundary, accepts only an explicitly restricted snapshot, and rejects a restricted backup as a private import', () => {
    const data = createInitialData(), p = data.programs[0]
    p.stages.fee.status = '已缴费'; p.stages.fee.money!.actual = 4321.89; p.stages.deposit.money!.planned = 9876.54
    const projected = restrictedDetail(data, ['money'])
    expect(projected.programs[0].stages.fee.money).toBeNull()
    expect(projected.programs[0].stages.fee.status).toBe('已缴费')
    expect(JSON.stringify(projected)).not.toMatch(/4321\.89|9876\.54|actualCurrency|exchangeRate/)
    expect(() => parseBackup(projected)).toThrow()
    expect(parseSnapshot({ data: projected, revision: 'isolated', detailVisibility: { restricted: true, hiddenFields: ['money'] } }).data).toEqual(projected)
    expect(() => parseSnapshot({ data, revision: 'isolated', detailVisibility: { restricted: true, hiddenFields: ['money'] } })).toThrow()
    expect(() => parseSnapshot({ data: projected, revision: 'isolated' })).toThrow()
    expect(p.stages.fee.money!.actual).toBe(4321.89)
  })
  it('migrates old application values and custom colors without changing dates, notes, semantics or timestamps', () => {
    const data = extended(createInitialData()), p = data.programs[0]
    data.customization!.stages.application = LEGACY_APPLICATION_OPTIONS.map(option => ({ ...option, color: '#123456' }))
    p.stages.application.status = '计划递交'; p.stages.application.note = '原文'; p.stages.application.date = '2026-10-01'
    data.updatedAt = p.updatedAt = '2026-10-01T00:00:00.000Z'
    const before = structuredClone(data), next = parseBackup(data)
    expect(next.programs[0].stages.application).toEqual({ ...p.stages.application, status: '填表完成' })
    expect(next.customization!.stages.application.find(o => o.value === '填表完成')).toEqual({ ...data.customization!.stages.application[1], value: '填表完成' })
    expect(next.updatedAt).toBe(data.updatedAt); expect(next.programs[0].updatedAt).toBe(p.updatedAt)
    expect(data).toEqual(before)
  })
})
