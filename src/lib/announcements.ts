import type { Announcement } from '../types'

export const ANNOUNCEMENT_LIMIT = 50
export const ANNOUNCEMENT_LENGTH = 4000
export const announcementId = (value: unknown): value is string => typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(value)
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const timestamp = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value

/** Strict validation and an explicit public-field projection; never return raw storage records. */
export function parseAnnouncements(raw: unknown): Announcement[] {
  if (!Array.isArray(raw) || raw.length > ANNOUNCEMENT_LIMIT) throw new Error('公告数据无效，已停止操作。')
  const ids = new Set<string>()
  return raw.map(value => {
    if (!object(value) || !announcementId(value.id) || ids.has(value.id) || typeof value.content !== 'string' || !value.content.trim() || value.content.length > ANNOUNCEMENT_LENGTH || !timestamp(value.createdAt) || !timestamp(value.remindedAt) || !Number.isSafeInteger(value.reminder) || Number(value.reminder) < 1) throw new Error('公告数据无效，已停止操作。')
    ids.add(value.id)
    return { id: value.id, content: value.content, createdAt: value.createdAt, remindedAt: value.remindedAt, reminder: Number(value.reminder) }
  })
}

export const announcementSeenKey = (scope: string) => `flamescion.announcements.seen.v1:${scope}`
export function readAnnouncementSeen(storage: Pick<Storage, 'getItem'>, scope: string): Record<string, number> {
  try {
    const raw: unknown = JSON.parse(storage.getItem(announcementSeenKey(scope)) ?? '{}')
    if (!object(raw) || Object.keys(raw).length > ANNOUNCEMENT_LIMIT) return {}
    return Object.fromEntries(Object.entries(raw).filter(([id, version]) => announcementId(id) && Number.isSafeInteger(version) && Number(version) >= 1).map(([id, version]) => [id, Number(version)]))
  } catch { return {} }
}
export const pendingAnnouncements = (messages: Announcement[], seen: Record<string, number>) => messages.filter(message => message.reminder > (seen[message.id] ?? 0))
