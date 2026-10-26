export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (year < 1000 || year > 9999) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Civil dates, not elapsed local hours: daylight saving cannot add or remove a day. */
export function dayDifference(start: string, end: string): number | null {
  if (!isDate(start) || !isDate(end)) return null
  const number = (date: string) => { const [y, m, d] = date.split('-').map(Number); return Date.UTC(y, m - 1, d) / 86400000 }
  return number(end) - number(start)
}

export function taskUrgency(date: string, today: string) {
  const days = dayDifference(today, date) ?? 14
  const ratio = Math.max(0, Math.min(1, days / 14))
  return { days, color: `hsl(${Math.round(ratio * 120)} 70% 25%)`, background: `hsl(${Math.round(ratio * 120)} 75% 95%)`, label: days < 0 ? '逾期待办' : days === 0 ? '今日待办' : days <= 3 ? '近期紧急' : days <= 7 ? '即将到期' : '时间较充裕' }
}
