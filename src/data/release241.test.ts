import { describe, expect, it } from 'vitest'
import { messages } from '../locales/messages'
import { APP_VERSION, RELEASE_NOTES } from './information'
import { NEWS240_GUIDE, SAILING_GUIDE } from './release240Guide'
import { CREST241_GUIDE, SAILING241_GUIDE } from './release241Guide'
import { ROADMAP } from './support'
import { USER_MANUAL } from './userManual'

describe('2.4.1 guides and translations', () => {
  it('keeps the current accepted version and exact 2.4.1 release metadata', () => {
    expect(APP_VERSION).toBe('2.4.1')
    const release = RELEASE_NOTES.find(note => note.version === '2.4.1')!
    expect(release.status).toBe('accepted')
    expect(release.changes).toHaveLength(4)
  })
  it('translates every new guide, release paragraph and roadmap entry into English, Japanese and German', () => {
    const release = RELEASE_NOTES.find(note => note.version === '2.4.1')!
    const texts = [CREST241_GUIDE, SAILING241_GUIDE, NEWS240_GUIDE, ...SAILING_GUIDE, ...ROADMAP, release.title, ...release.changes]
    for (const text of texts) {
      expect(messages[text], text).toBeDefined()
      expect(messages[text]).toHaveLength(3)
      expect(messages[text].every(value => value.length > 20 && value !== text), text).toBe(true)
    }
  })
  it('integrates the new guides into the manuals without removing historical documents', () => {
    const userManual = JSON.stringify(USER_MANUAL)
    for (const text of [CREST241_GUIDE, SAILING241_GUIDE, NEWS240_GUIDE, ...SAILING_GUIDE]) expect(userManual).toContain(JSON.stringify(text))
    expect(userManual).toContain('校徽特色方案（实验）')
    expect(userManual).toContain('中华台北奥运旗')
    expect(userManual).toContain('1:50m')
    expect(USER_MANUAL.find(section => section.id === 'overview')?.paragraphs).toContain(CREST241_GUIDE)
  })
})
