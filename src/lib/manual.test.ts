import { describe, expect, it } from 'vitest'
import { USER_MANUAL } from '../data/userManual'
import { ADMIN_GUIDE } from '../data/information'
import { messages } from '../locales/messages'
import { KNOWLEDGE_FILTER_GUIDE, UNIVERSITY_COMPARE_GUIDE } from '../data/universityGuide'

describe('public manual content and translations', () => {
  it('covers ordinary functions with approved quick owner steps and extra links last', () => {
    expect(USER_MANUAL).toHaveLength(15)
    expect(USER_MANUAL.at(-1)!.id).toBe('links')
    expect(USER_MANUAL.slice(0, 3).map(section => section.id)).toEqual(['start', 'quick', 'registration'])
    expect(new Set(USER_MANUAL.map(section => section.id)).size).toBe(USER_MANUAL.length)
    const text = JSON.stringify(USER_MANUAL)
    for (const content of ['材料', 'JSON', 'Netlify', 'OpenAI', 'DeepSeek', 'OpenCode', 'WebGL2', '只读分享']) expect(text).toContain(content)
    // Only this explicitly approved source label is public; private attachments
    // and their paths remain forbidden, and the DOCX itself is never served.
    const privateText = text.replaceAll('cpt1031.docx', '')
    for (const content of ['高级管理员', '动态验证码', '账号系统初始化', '.docx', '目前生效', 'SSSS', 'Face 2 Face', 'Pets/']) expect(privateText).not.toContain(content)
    expect(ADMIN_GUIDE.some(section => section.id === 'manual')).toBe(true)
  })
  it('explains region filters and the five-school comparison in both directory guides', () => {
    for (const sections of [USER_MANUAL.find(s => s.id === 'programs'), ADMIN_GUIDE.find(s => s.id === 'advanced')]) {
      expect(sections?.paragraphs).toContain(KNOWLEDGE_FILTER_GUIDE)
      expect(sections?.paragraphs).toContain(UNIVERSITY_COMPARE_GUIDE)
    }
  })
  it('attributes relevant private rules without claiming statutory law or a model reuse license', () => {
    const terms = USER_MANUAL.find(s => s.id === 'terms')!.paragraphs.join('\n')
    for (const text of ['《喬喀羅法則》', '第7条', '第1、3、8条', '第9至11条', '第8条', '私人规则不替代', '不公开原文件', '不构成下载', '权利人授权']) expect(terms).toContain(text)
  })
  it('provides complete English, Japanese and German for every public and added administrator paragraph', () => {
    const texts = [...USER_MANUAL.flatMap(section => [section.title, ...section.paragraphs]), ...ADMIN_GUIDE.flatMap(section => [section.title, ...section.paragraphs])]
    for (const text of texts) {
      const row = messages[text]
      expect(row, text).toHaveLength(3)
      for (const translated of row) expect(translated.trim().length).toBeGreaterThan(0)
      expect(row[0], text).not.toMatch(/[\u3400-\u9fff]/)
      expect(row[2], text).not.toMatch(/[\u3400-\u9fff]/)
    }
  })
})
