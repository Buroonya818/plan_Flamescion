import type { AppData } from '../types'

/** Entitlement lives in the server account record, never in an application backup. */
export type AccountPlan = 'limited' | 'unlimited'
export const DIRECT_LIMITS = { schools: 5, programs: 15 } as const
export const CAPACITY_HELP = '直接注册账号最多可添加5所院校、15个专业。需要不限额？请在“反馈与充电”的官方账号或官方群聊免费索取激活码，再兑换扩容；无需捐款。'
export const CAPACITY_ERROR = '已达到直接注册账号的容量上限（5所院校、15个专业）。请到“反馈与充电”添加官方账号或官方群聊，免费索取激活码扩容。'

/** Include empty school entries AND programs without an explicit school catalog. */
export function accountUsage(data: AppData) {
  return { schools: new Set([...(data.schools ?? []).map(s => s.name), ...data.programs.map(p => p.school)]).size, programs: data.programs.length }
}
export function exceedsAccountCapacity(data: AppData, plan: AccountPlan = 'unlimited'): boolean {
  if (plan !== 'limited') return false
  const usage = accountUsage(data)
  return usage.schools > DIRECT_LIMITS.schools || usage.programs > DIRECT_LIMITS.programs
}
