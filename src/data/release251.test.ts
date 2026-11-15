import { describe, expect, it } from 'vitest'
import { ADMIN_GUIDE, APP_VERSION, RELEASE_NOTES } from './information'
import { USER_MANUAL } from './userManual'
import { DIFFICULTY251_GUIDE, FINAL251_GUIDE, WAITING_SORT251_GUIDE } from './release251Guide'
import { FINAL250_GUIDE } from './release250Guide'
import { phase33Messages } from '../locales/phase33'
import { messages } from '../locales/messages'
import { setLocale, tr } from '../lib/i18n'

describe('2.5.1 manuals and languages', () => {
  it('keeps both manuals and metadata current without the superseded final-card privacy rule', () => {
    const release = RELEASE_NOTES.find(note => note.version === '2.5.1')!
    expect(release).toMatchObject({ version: '2.5.1', date: '2026-11-04', status: 'accepted' })
    expect(RELEASE_NOTES[0].version).toBe(APP_VERSION)
    for (const manual of [USER_MANUAL, ADMIN_GUIDE]) {
      const paragraphs = manual.flatMap(section => section.paragraphs)
      for (const text of [DIFFICULTY251_GUIDE, WAITING_SORT251_GUIDE, ...FINAL251_GUIDE]) expect(paragraphs).toContain(text)
      expect(paragraphs).not.toContain(FINAL250_GUIDE[2])
    }
    for (const text of [DIFFICULTY251_GUIDE, WAITING_SORT251_GUIDE, ...FINAL251_GUIDE.slice(2), ...release.changes]) expect(phase33Messages[text]?.every(value => value.length > 20), text).toBe(true)
    for (const [key, values] of Object.entries(phase33Messages)) {
      expect(values.every(value => !!value.trim() && value !== key), key).toBe(true)
      expect(messages[key]).toEqual(values)
    }
  })
  it('provides all five languages for the new labels and loading feedback', async () => {
    try {
      for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de'] as const) {
        await setLocale(locale)
        for (const key of ['A0 彩票', '等待排列方式', '存档已保存，加载中...']) expect(tr(key)).toBeTruthy()
        if (locale === 'zh-TW') expect(tr('存档已保存，加载中...')).toBe('存檔已保存，加載中...')
        if (locale === 'en' || locale === 'de') expect(tr('等待排列方式')).not.toMatch(/[\u3400-\u9fff]/)
        if (locale === 'ja') expect(tr('等待排列方式')).toBe('待機の並び順')
      }
    } finally { await setLocale('zh-CN') }
  })
})
