import { describe, expect, it } from 'vitest'
import { announcementSeenKey, parseAnnouncements, pendingAnnouncements, readAnnouncementSeen } from './announcements'
import type { Announcement } from '../types'
import { messages } from '../locales/messages'

const message: Announcement = { id: '00000000-0000-4000-8000-000000000001', content: 'Public <script>not executable</script>', createdAt: '2026-10-29T00:00:00.000Z', remindedAt: '2026-10-29T00:00:00.000Z', reminder: 1 }
describe('announcement boundaries and browser receipts', () => {
  it('localizes announcement operations including transient processing states', () => {
    for (const key of ['公告管理', '发送公告', '网站公告', '我知道了', '再次提醒', '删除公告', '确认再次提醒', '正在处理…', '正在读取公告…']) {
      expect(messages[key], key).toHaveLength(3)
      expect(messages[key].every(value => value.trim().length > 0)).toBe(true)
    }
  })
  it('projects public fields, preserves literal text and rejects duplicate identities', () => {
    expect(parseAnnouncements([{ ...message, credential: 'never-project', sender: 'private' }])).toEqual([message])
    expect(() => parseAnnouncements([message, message])).toThrow()
  })
  it('rejects malformed content, dates, identities, reminder versions and limits', () => {
    for (const change of [{ content: '' }, { content: '  ' }, { content: 'x'.repeat(4001) }, { id: '../key' }, { reminder: 0 }, { reminder: 1.2 }, { reminder: Number.MAX_SAFE_INTEGER + 1 }, { createdAt: 'not-a-date' }, { remindedAt: null }]) expect(() => parseAnnouncements([{ ...message, ...change }])).toThrow()
    for (const raw of [null, {}, Array(51).fill(message)]) expect(() => parseAnnouncements(raw)).toThrow()
  })
  it('acknowledges only the received version, not a new reminder or a different announcement', () => {
    expect(pendingAnnouncements([message], {})).toEqual([message])
    expect(pendingAnnouncements([message], { [message.id]: 1 })).toEqual([])
    expect(pendingAnnouncements([{ ...message, reminder: 2 }], { [message.id]: 1 })).toHaveLength(1)
    expect(pendingAnnouncements([message], { '00000000-0000-4000-8000-000000000002': 1 })).toHaveLength(1)
  })
  it('isolates accounts/public visits and ignores corrupt or unavailable optional receipts', () => {
    const entries = new Map([[announcementSeenKey('account:one'), JSON.stringify({ [message.id]: 1 })]])
    const storage = { getItem: (key: string) => entries.get(key) ?? null }
    expect(readAnnouncementSeen(storage, 'account:one')).toEqual({ [message.id]: 1 })
    expect(readAnnouncementSeen(storage, 'account:two')).toEqual({})
    expect(readAnnouncementSeen(storage, 'public')).toEqual({})
    for (const value of ['not-json', 'null', '[]', JSON.stringify({ bad: 1, [message.id]: '1' })]) expect(readAnnouncementSeen({ getItem: () => value }, 'public')).toEqual({})
    expect(readAnnouncementSeen({ getItem: () => { throw new Error('storage blocked') } }, 'public')).toEqual({})
  })
})
