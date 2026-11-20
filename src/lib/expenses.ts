import type { ExpenseSettlement, Money, Program } from '../types'
import { isDate, referenceCny } from './domain'

export const DEFAULT_SETTLEMENT: Readonly<ExpenseSettlement> = { currency: 'CNY' }
interface Expense { stage: 'fee' | 'deposit' | 'ps'; date: string; minorUnits: number | null }
export interface ExpenseTotal { fee: number | null; deposit: number | null; materials: number | null; total: number | null; missing: number; count: number }
function total(records: Expense[], scale: number): ExpenseTotal {
  let fee = 0, deposit = 0, materials = 0, missing = 0
  for (const record of records) { if (record.minorUnits === null) missing++; else if (record.stage === 'fee') fee += record.minorUnits; else if (record.stage === 'ps') materials += record.minorUnits; else deposit += record.minorUnits }
  const amount = (value: number) => Number.isSafeInteger(value) ? value / scale : null
  return { fee: amount(fee), deposit: amount(deposit), materials: amount(materials), total: amount(fee + deposit + materials), missing, count: records.length }
}
function minorUnits(money: Money | null, { currency, cnyPerUnit }: Readonly<ExpenseSettlement>, scale: number): number | null {
  if (!money || money.actual === null) return null
  let amount = money.actual
  if (money.actualCurrency !== currency) {
    const cny = referenceCny(money)
    if (cny === null) return null
    if (currency === 'CNY') amount = cny
    else if (cnyPerUnit && Number.isFinite(cnyPerUnit) && cnyPerUnit > 0) amount = cny / cnyPerUnit
    else return null
  }
  const units = Math.round((amount + Number.EPSILON * Math.max(1, Math.abs(amount))) * scale)
  return Number.isSafeInteger(units) && units >= 0 ? units : null
}
/** Paid built-ins only. Round each confirmed payment in the settlement currency, never sum plans. */
export function expenseSummary(programs: readonly Program[], from = '', to = '', settlement = DEFAULT_SETTLEMENT) {
  if (from && !isDate(from) || to && !isDate(to) || from && to && from > to) throw new Error('请选择有效的起止日期，开始日期不能晚于结束日期。')
  const scale = settlement.currency === 'JPY' || settlement.currency === 'KRW' ? 1 : 100
  const all = programs.flatMap(program => (['ps', 'fee', 'deposit'] as const).flatMap((stage): Expense[] => {
    const progress = program.stages[stage]
    if (stage === 'ps') return (progress.materialFees ?? []).filter(f => f.paid).map(f => ({ stage, date: progress.date, minorUnits: minorUnits(f.money, settlement, scale) }))
    if (progress.status !== (stage === 'fee' ? '已缴费' : '已缴纳')) return []
    return [{ stage, date: progress.date, minorUnits: minorUnits(progress.money, settlement, scale) }]
  }))
  const records = all.filter(record => !from && !to || record.date && (!from || record.date >= from) && (!to || record.date <= to))
  const days = new Map<string, Expense[]>()
  for (const record of records) days.set(record.date, [...days.get(record.date) ?? [], record])
  return { ...total(records, scale), undated: all.filter(record => !record.date).length, days: [...days].sort(([a], [b]) => a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)).map(([date, entries]) => ({ date, ...total(entries, scale) })) }
}
