import { describe, expect, it } from 'vitest'
import { ADMIN_GUIDE, RELEASE_NOTES } from './information'
import { USER_MANUAL } from './userManual'
import { ACCOUNT260_GUIDE, CAPACITY260_GUIDE, CREST260_GUIDE, HISTORICAL_ART_CREDITS, PRIVACY260_GUIDE, RETIREMENT260_GUIDE, SAILING260_GUIDE, TASK260_GUIDE, WAITING_NEW260_GUIDE } from './release260Guide'
import { UNIVERSITY_BRANDING_COUNT } from './universityBrandingCount'
import { messages } from '../locales/messages'

describe('retained 2.6.0 instructions and history', () => {
  it('documents all three entry paths, capacity, recovery and the unified sign-in password in both manuals', () => {
    expect(RELEASE_NOTES.find(r => r.version === '2.6.0')?.changes).toHaveLength(6)
    expect(RELEASE_NOTES.find(r => r.version === '2.5.1')?.changes).toHaveLength(4)
    for (const manual of [USER_MANUAL, ADMIN_GUIDE]) {
      expect(manual.some(s => s.id === 'registration')).toBe(true)
      const paragraphs = manual.flatMap(s => s.paragraphs)
      for (const text of [...ACCOUNT260_GUIDE.paragraphs, CREST260_GUIDE, PRIVACY260_GUIDE, TASK260_GUIDE, WAITING_NEW260_GUIDE, ...SAILING260_GUIDE, RETIREMENT260_GUIDE]) expect(paragraphs).toContain(text)
      const text = paragraphs.join('\n')
      for (const marker of ['合计15个', '不要求捐款', '管理员模式仍须账号登录密码', '默认打开轻量', '动画默认关闭', '只播放一遍']) expect(text).toContain(marker)
      expect(text).toContain('点「登录账号」右侧的「找回密码」')
      expect(text).toContain('三题任选一题')
      expect(text).toContain('独立查看密码不变')
      expect(text).not.toContain('注册需要有效激活码')
    }
    expect(ADMIN_GUIDE.flatMap(s => s.paragraphs)).toContain(CAPACITY260_GUIDE)
  })
  it('keeps exact public artwork counts and original historical creator credits', () => {
    expect(UNIVERSITY_BRANDING_COUNT).toBe(221)
    expect(CREST260_GUIDE).toContain('221所'); expect(CREST260_GUIDE).toContain('37所')
    const credits = HISTORICAL_ART_CREDITS.map(c => c.authors).join('\n')
    for (const name of ['miHoYo', 'HoYoverse', '给你柠檬椰果养乐多你会跟我玩吗', 'INTERNET Co., Ltd.', '拉米', 'Poka Poka P', '神帝宇']) expect(credits).toContain(name)
    for (const manual of [USER_MANUAL, ADMIN_GUIDE]) expect(manual.some(s => s.id === 'historical-art')).toBe(true)
  })
  it('translates public instructions, credit labels and 2.6.0 release notes', () => {
    const historical = RELEASE_NOTES.find(r => r.version === '2.6.0')!
    for (const text of [...ACCOUNT260_GUIDE.paragraphs, CAPACITY260_GUIDE, CREST260_GUIDE, PRIVACY260_GUIDE, RETIREMENT260_GUIDE, ...SAILING260_GUIDE, TASK260_GUIDE, WAITING_NEW260_GUIDE, ...HISTORICAL_ART_CREDITS.map(c => c.label), historical.title, ...historical.changes]) {
      expect(messages[text], text).toHaveLength(3)
      expect(messages[text].every(translation => translation.length > 0 && translation !== text)).toBe(true)
      expect(messages[text][0]).not.toMatch(/[\u3400-\u9fff]/); expect(messages[text][2]).not.toMatch(/[\u3400-\u9fff]/)
    }
  })
})
