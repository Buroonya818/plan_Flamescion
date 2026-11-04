import { describe, expect, it } from 'vitest'
import { ADMIN_GUIDE, APP_VERSION, RELEASE_NOTES } from './information'
import { USER_MANUAL } from './userManual'
import { ADMIN_WAITING250_GUIDE, FINAL250_GUIDE, MOBILE250_GUIDE, NEWS250_GUIDE, WAITING250_GUIDE } from './release250Guide'
import { WAITING_COLOR_GUIDE } from './quickGuide'
import { messages } from '../locales/messages'
import { phase32Messages } from '../locales/phase32'

describe('2.5.0 current guides and language coverage', () => {
  it('retains historical release entries and the unchanged guide sections', () => {
    expect(RELEASE_NOTES.find(note => note.version === '2.5.0')).toMatchObject({ date: '2026-11-04', status: 'accepted' })
    expect(RELEASE_NOTES[0].version).toBe(APP_VERSION)
    const user = USER_MANUAL.flatMap(section => section.paragraphs), admin = ADMIN_GUIDE.flatMap(section => section.paragraphs)
    for (const text of [...FINAL250_GUIDE.slice(0, 2), MOBILE250_GUIDE, NEWS250_GUIDE, WAITING_COLOR_GUIDE]) { expect(user).toContain(text); expect(admin).toContain(text) }
    expect(user).toContain(WAITING250_GUIDE); expect(admin).toContain(ADMIN_WAITING250_GUIDE)
    expect(JSON.stringify([user, admin])).not.toMatch(/拒信移除等待记录|Offer冻结、拒信移除|须主动选择保存；旧存档不会自动改色/)
    expect(RELEASE_NOTES.some(note => note.version === '2.4.1')).toBe(true)
  })
  it('translates every new UI key, error and guide into three complete foreign languages', () => {
    for (const [key, values] of Object.entries(phase32Messages)) {
      expect(values, key).toHaveLength(3)
      expect(values.every(value => typeof value === 'string' && value.trim().length > 0 && value !== key), key).toBe(true)
      expect(messages[key], key).toEqual(values)
    }
    for (const text of [NEWS250_GUIDE, WAITING250_GUIDE, ...FINAL250_GUIDE, ...RELEASE_NOTES.find(note => note.version === '2.5.0')!.changes]) expect(phase32Messages[text]?.every(value => value.length > 20)).toBe(true)
  })
})
