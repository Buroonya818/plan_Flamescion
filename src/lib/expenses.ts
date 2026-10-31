import type { Program } from '../types'
import { isDate, referenceCny } from './domain'

export interface Expense { stage: 'fee' | 'deposit' | 'ps'; date: string; cents: number | null }
export interface ExpenseTotal { fee: number | null; deposit: number | null; materials: number | null; total: number | null; missing: number; count: number }
function total(records: Expense[]): ExpenseTotal {
  let fee = 0, deposit = 0, materials = 0, missing = 0
  for (const record of records) { if (record.cents === null) missing++; else if (record.stage === 'fee') fee += record.cents; else if (record.stage === 'ps') materials += record.cents; else deposit += record.cents }
  return { fee: Number.isSafeInteger(fee) ? fee / 100 : null, deposit: Number.isSafeInteger(deposit) ? deposit / 100 : null, materials: Number.isSafeInteger(materials) ? materials / 100 : null, total: Number.isSafeInteger(fee + deposit + materials) ? (fee + deposit + materials) / 100 : null, missing, count: records.length }
}
/** Paid built-ins only. Round each confirmed payment to fen before summing, never sum plans. */
export function expenseSummary(programs: readonly Program[], from = '', to = '') {
  if (from && !isDate(from) || to && !isDate(to) || from && to && from > to) throw new Error('请选择有效的起止日期，开始日期不能晚于结束日期。')
  const all = programs.flatMap(program => (['ps', 'fee', 'deposit'] as const).flatMap((stage): Expense[] => {
    const progress = program.stages[stage]
    if (stage === 'ps') return (progress.materialFees ?? []).filter(f => f.paid).map(f => {
      const amount = referenceCny(f.money), cents = amount === null ? null : Math.round((amount + Number.EPSILON * Math.max(1, Math.abs(amount))) * 100)
      return { stage, date: progress.date, cents: cents !== null && cents >= 0 && Number.isSafeInteger(cents) ? cents : null }
    })
    if (progress.status !== (stage === 'fee' ? '已缴费' : '已缴纳')) return []
    const amount = progress.money ? referenceCny(progress.money) : null
    const cents = amount === null ? null : Math.round((amount + Number.EPSILON * Math.max(1, Math.abs(amount))) * 100)
    return [{ stage, date: progress.date, cents: cents !== null && cents >= 0 && Number.isSafeInteger(cents) ? cents : null }]
  }))
  const records = all.filter(record => !from && !to || record.date && (!from || record.date >= from) && (!to || record.date <= to))
  const days = new Map<string, Expense[]>()
  for (const record of records) days.set(record.date, [...days.get(record.date) ?? [], record])
  return { ...total(records), undated: all.filter(record => !record.date).length, days: [...days].sort(([a], [b]) => a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)).map(([date, entries]) => ({ date, ...total(entries) })) }
}
