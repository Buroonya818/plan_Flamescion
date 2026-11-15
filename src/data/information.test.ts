import { afterEach, describe, expect, it } from 'vitest'
import { version } from '../../package.json'
import lock from '../../package-lock.json'
import { ADMIN_GUIDE, APP_VERSION, RELEASE_NOTES } from './information'
import { messages } from '../locales/messages'
import { setLocale, tr } from '../lib/i18n'
import { isDate } from '../lib/domain'

afterEach(() => setLocale('zh-CN'))
describe('administrator guide and release metadata', () => {
  it('keeps application, package, lock and latest release versions consistent', () => {
    expect(APP_VERSION).toBe(version)
    expect(APP_VERSION).toBe(lock.version)
    expect(APP_VERSION).toBe(lock.packages[''].version)
    expect(APP_VERSION).toBe(RELEASE_NOTES[0].version)
    expect(RELEASE_NOTES.find(note => note.version === '2.4.1')?.status).toBe('accepted')
    expect(RELEASE_NOTES.find(note => note.version === '2.4.0-pre1')?.status).toBe('testing')
    expect(RELEASE_NOTES.find(note => note.version === '2.3.1')?.status).toBe('accepted')
  })
  it('keeps platform administration and consent internals out of public release notes', () => {
    expect(JSON.stringify(RELEASE_NOTES)).not.toMatch(/大管理员|平台管理|operator-|动态验证码|六位|60秒|账号备注|备注查询/)
  })
  it('records unique versions, real dates, review states and feature changes', () => {
    expect(new Set(RELEASE_NOTES.map(r => r.version)).size).toBe(RELEASE_NOTES.length)
    for (const release of RELEASE_NOTES) {
      expect(release.version).toMatch(/^\d+\.\d+\.\d+(?:-(?:beta\.\d+|pre\d+))?$/)
      expect(isDate(release.date)).toBe(true)
      expect(release.changes.length).toBeGreaterThan(0)
    }
    expect(RELEASE_NOTES.find(r => r.version === '1.0.0')?.status).toBe('accepted')
  })
  it('covers ordinary and advanced operations with unique navigation IDs and translations', () => {
    expect(new Set(ADMIN_GUIDE.map(s => s.id)).size).toBe(ADMIN_GUIDE.length)
    expect(ADMIN_GUIDE.map(s => s.id)).toEqual(['quick', 'registration', 'manual', 'modes', 'progress', 'announcements', 'calendar', 'sorting', 'globals', 'backups', 'security', 'advanced', 'labels', 'copyright', 'historical-art', 'links'])
    const texts = [...ADMIN_GUIDE.flatMap(s => [s.title, ...s.paragraphs]), ...RELEASE_NOTES.flatMap(r => [r.title, ...r.changes])]
    for (const text of texts) {
      expect(messages[text], text).toBeDefined()
      expect(messages[text].every(v => v.length > 0 && v !== text), text).toBe(true)
    }
  })
  it.each([['zh-CN', '录取模式'], ['zh-TW', '錄取模式'], ['en', 'Admission view'], ['ja', '合格モード'], ['de', 'Zulassungsansicht']] as const)('renames the presentation in %s', async (locale, name) => {
    await setLocale(locale)
    expect(tr('录取模式')).toBe(name)
  })
})
