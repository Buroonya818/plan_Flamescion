import { describe, expect, it } from 'vitest'
import { messages } from '../locales/messages'
import { APP_VERSION, RELEASE_NOTES } from './information'
import { CREST240_GUIDE, NEWS240_GUIDE, SAILING_GUIDE } from './release240Guide'
import { ROADMAP } from './support'
import { USER_MANUAL } from './userManual'

describe('2.4.0-pre1 candidate guides and translations', () => {
  it('keeps the candidate version and exact 2.4.0-pre1 release metadata', () => {
    expect(APP_VERSION).toBe('2.4.0-pre1')
    const release = RELEASE_NOTES.find(note => note.version === '2.4.0-pre1')!
    expect(release.status).toBe('testing')
    expect(release.changes).toHaveLength(4)
  })
  it('translates every new manual paragraph and roadmap entry into English, Japanese and German', () => {
    const texts = [CREST240_GUIDE, NEWS240_GUIDE, ...SAILING_GUIDE, ...ROADMAP]
    for (const text of texts) {
      expect(messages[text], text).toBeDefined()
      expect(messages[text]).toHaveLength(3)
      expect(messages[text].every(value => value.length > 20 && value !== text), text).toBe(true)
    }
  })
  it('integrates the new guides into both public manuals without removing historical documents', () => {
    const userManual = JSON.stringify(USER_MANUAL)
    for (const text of [CREST240_GUIDE, NEWS240_GUIDE, ...SAILING_GUIDE]) expect(userManual).toContain(JSON.stringify(text))
    expect(userManual).toContain('校徽特色方案（实验）')
    expect(userManual).toContain('中华台北奥运旗')
    expect(USER_MANUAL.find(section => section.id === 'overview')?.paragraphs).toContain(CREST240_GUIDE)
  })
})
