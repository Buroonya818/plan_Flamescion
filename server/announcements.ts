import type { Announcement } from '../src/types'
import { ANNOUNCEMENT_LENGTH, ANNOUNCEMENT_LIMIT, announcementId, parseAnnouncements } from '../src/lib/announcements'
import { randomUUID } from 'node:crypto'
import { HttpError, response } from './handler'
import type { Repository } from './repository'

export const ANNOUNCEMENTS_KEY = 'announcements-v1'
export async function readAnnouncements(repo: Repository) {
  const entry = await repo.read(ANNOUNCEMENTS_KEY)
  if (!entry) return { messages: [] as Announcement[], revision: null }
  try {
    const raw = entry.data as { version?: unknown; messages?: unknown } | null
    if (!raw || raw.version !== 1) throw new Error('version')
    return { messages: parseAnnouncements(raw.messages), revision: entry.etag }
  } catch { throw new HttpError(503, '公告存储校验失败，请保留数据并联系维护者。') }
}

/** Called only after platform authorization, source/method/JSON checks and rate limiting. */
export async function changeAnnouncement(repo: Repository, action: string, body: Record<string, unknown>, now: number) {
  const { messages, revision } = await readAnnouncements(repo)
  if (body.revision !== revision) throw new HttpError(409, '公告列表已变化，请刷新后重试；草稿已保留。')
  if (body.confirmed !== true) throw new HttpError(400, '请确认本次公告操作。')
  let updated: Announcement[]
  if (action === 'operator-announcement-send') {
    if (typeof body.content !== 'string' || !body.content.trim() || body.content.length > ANNOUNCEMENT_LENGTH) throw new HttpError(400, '公告请输入1–4000字。')
    if (messages.length >= ANNOUNCEMENT_LIMIT) throw new HttpError(409, '最多保留50条公告，请先删除旧公告。')
    const date = new Date(now).toISOString()
    updated = [{ id: randomUUID(), content: body.content.trim(), createdAt: date, remindedAt: date, reminder: 1 }, ...messages]
  } else {
    if (!announcementId(body.id)) throw new HttpError(400, '公告标识无效。')
    const target = messages.find(message => message.id === body.id)
    if (!target) throw new HttpError(404, '公告不存在或已删除。')
    if (action === 'operator-announcement-delete') updated = messages.filter(message => message.id !== body.id)
    else {
      if (target.reminder >= Number.MAX_SAFE_INTEGER) throw new HttpError(400, '公告提醒次数已达上限。')
      updated = messages.map(message => message.id === body.id ? { ...message, reminder: message.reminder + 1, remindedAt: new Date(now).toISOString() } : message)
    }
  }
  if (!(await repo.write(ANNOUNCEMENTS_KEY, { version: 1, messages: updated }, revision)).modified) throw new HttpError(409, '公告列表已变化，请刷新后重试；草稿已保留。')
  return response({ ok: true }, action === 'operator-announcement-send' ? 201 : 200)
}
