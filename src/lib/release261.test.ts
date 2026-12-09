import { RELEASE_271 } from '../data/release271'
import { describe, expect, it } from 'vitest'
import { createInitialData, loadData, parseBackup, statusCounts, tasksFor, updateProgress } from './domain'
import { compareInterview } from './admission'
import { extended } from './customization'
import { parseSnapshot } from './cloud'
import { restrictedDetail } from './detailAccess'
import { updateProgramTag } from './programConfiguration'
import { readSailingOrigin, rememberSailingOrigin } from './sailing'
import { systemLocale } from './languages'
import { allRecommendationsSubmitted } from './recommendations'
import { serverStamped } from '../../server/handler'
import { CURRENCIES } from '../data/stages'
import { APP_VERSION, CURRENT_RELEASE } from '../data/currentRelease'
import { ADMIN_GUIDE, RELEASE_NOTES } from '../data/information'
import { RELEASE_261 } from '../data/release261'
import { RELEASE_262 } from '../data/release262'
import { RELEASE_263 } from '../data/release263'
import { RELEASE_265 } from '../data/release265'
import { RELEASE_264 } from '../data/release264'
import { WAITING264_GUIDE } from '../data/rankingGuide'
import { USER_MANUAL } from '../data/userManual'
import * as guide from '../data/release261Guide'
import { DASHBOARD262_GUIDE, EXPENSE262_GUIDE, FILTER262_GUIDE, INTERVIEW262_GUIDE, RECOMMENDATION_CURRENCY_TAB } from '../data/release262Guide'
import { messages } from '../locales/messages'

const interview = { id: 'interview-1', kind: '面试', date: '2026-12-12', time: '14:55' }
const material = { id: 'material-1', kind: '补充材料', date: '2026-12-01' }

describe('2.6.1 admission, configuration and local preferences', () => {
  it('upgrades only recognized legacy admission options without losing the working date, notes, or modification history', () => {
    const data = extended(createInitialData()), [p, q] = data.programs
    data.customization!.stages.admission.push({ value: 'custom-letter', label: 'Decision letter requested', tone: 'blue', advances: true, complete: false })
    Object.assign(p.stages.admission, { status: '面试', date: '2026-12-12', note: 'Keep me' })
    Object.assign(q.stages.admission, { status: 'custom-letter' })
    data.updatedAt = p.updatedAt = '2026-11-20T00:00:00.000Z'
    const raw = JSON.stringify(data), load = loadData({ getItem: () => raw })
    expect(load.error).toBe('')
    expect(load.data.programs[0].stages.admission).toEqual({ ...p.stages.admission, status: '等待中', admissionEvents: [{ id: 'legacy-admission', kind: '面试', date: '2026-12-12' }] })
    expect(load.data.programs[1].stages.admission).toMatchObject({ status: '等待中', admissionEvents: [{ kind: 'custom-letter', date: '' }] })
    expect(load.data.programs[0].updatedAt).toBe(p.updatedAt)
    expect(load.data.updatedAt).toBe(data.updatedAt)
    expect(JSON.stringify(data)).toBe(raw)
    expect(parseBackup(load.data)).toEqual(load.data)
    expect(tasksFor(load.data.programs)).toHaveLength(1) // Old plan and migrated interview on the same day.
    expect(statusCounts(load.data.programs, 'admission', load.data.customization).get('等待中')).toBe(2)
  })

  it('retains independent follow-ups and exposes only dated, active follow-ups to the calendar', () => {
    const data = createInitialData(), program = data.programs[0]
    const undated = { id: 'interview-tbc', kind: '面试', date: '' }
    const later = { ...interview, id: 'interview-2', date: '2026-12-14', time: '09:00' }
    const saved = updateProgress(data, program.id, 'admission', { ...program.stages.admission, status: 'WL', admissionEvents: [undated, material, later, interview] })
    expect(saved.programs[0].stages.admission.admissionEvents).toEqual([undated, material, later, interview])
    expect(tasksFor(saved.programs).map(task => task.followUp!).sort(compareInterview)).toEqual([material, interview, later])
    for (const status of ['Offer', '拒信']) {
      const ended = updateProgress(saved, program.id, 'admission', { ...saved.programs[0].stages.admission, status })
      expect(ended.programs[0].stages.admission.admissionEvents).toHaveLength(4)
      expect(tasksFor(ended.programs)).toEqual([])
    }
    const abandoned = updateProgress(saved, program.id, 'decision', { ...program.stages.decision, status: '已放弃' })
    expect(tasksFor(abandoned.programs)).toEqual([])
  })

  it('rejects forged follow-up fields, duplicates, calendar/time errors and inappropriate visibility', () => {
    const data = createInitialData(), p = data.programs[0]
    p.stages.admission.status = '等待中'
    for (const invalid of [null, {}, [interview, interview], [{ ...interview, date: '2026-02-30' }], [{ ...interview, time: '24:01' }], [{ ...interview, date: '' }], [{ ...material, time: '08:00' }], [{ ...interview, kind: 'Offer' }], [{ ...interview, note: 'injected property' }], [null], Array(51).fill(material)]) {
      const candidate = structuredClone(data)
      candidate.programs[0].stages.admission.admissionEvents = invalid as typeof p.stages.admission.admissionEvents
      expect(() => parseBackup(candidate)).toThrow(/跟进事项/)
    }
    const invalid = structuredClone(data)
    invalid.programs[0].stages.ps.admissionEvents = [interview]
    expect(() => parseBackup(invalid)).toThrow(/只有录取/)
    p.stages.admission.admissionEvents = [material, interview]
    expect(parseBackup(data).programs[0].stages.admission.admissionEvents).toEqual([material, interview])
    const visibility = { restricted: true, hiddenFields: ['notes' as const] }
    const redacted = restrictedDetail(data, visibility.hiddenFields)
    expect(parseSnapshot({ data: redacted, revision: 'test', detailVisibility: visibility }).data.programs[0].stages.admission).not.toHaveProperty('admissionEvents')
    expect(() => parseSnapshot({ data, revision: 'test', detailVisibility: visibility })).toThrow()
    expect(() => parseBackup(data, true)).toThrow(/私人跟进/)
  })

  it('edits only the chosen tag, upgrading a v1 archive without altering stage data, school references, or other rows', () => {
    const data = createInitialData(), [first, second] = data.programs
    const updated = updateProgramTag(data, first.id, 'priority', 'E')
    const difficulty = updateProgramTag(updated, first.id, 'difficulty', 'A0')
    expect(first.priority).not.toBe('E')
    expect(difficulty.schemaVersion).toBe(2)
    expect(parseBackup(difficulty)).toEqual(difficulty)
    expect(difficulty.programs[0]).toMatchObject({ priority: 'E', difficultyCode: 'A0', school: first.school, stages: first.stages })
    expect(difficulty.programs[1]).toBe(second)
    expect(updateProgramTag(difficulty, first.id, 'difficulty', 'A0')).toBe(difficulty)
    expect(() => updateProgramTag(difficulty, first.id, 'priority', 'unknown')).toThrow()
  })

  it('keeps settlement settings account-local to the archive, validates all supported currencies, and omits private metadata from restricted reads', () => {
    const data = parseBackup(createInitialData())
    for (const { value: currency } of CURRENCIES) expect(parseBackup({ ...data, expenseSettlement: { currency } }).expenseSettlement).toEqual({ currency })
    const next = { ...data, expenseSettlement: { currency: 'EUR', cnyPerUnit: 7.8 } as const }
    expect(serverStamped(data, parseBackup(next), Date.parse('2026-11-20T00:00:00Z')).updatedAt).toBe(data.updatedAt)
    expect(restrictedDetail(next, ['money']).expenseSettlement).toBeUndefined()
    expect(restrictedDetail(next, ['notes']).expenseSettlement).toEqual(next.expenseSettlement)
    expect(() => parseBackup(next, true)).toThrow()
    expect(() => parseBackup({ ...restrictedDetail(next, ['money']), expenseSettlement: next.expenseSettlement }, false, true)).toThrow(/结算设置/)
    for (const invalid of [null, { currency: 'NOT' }, { currency: 'EUR', cnyPerUnit: 0 }, { currency: 'CNY', cnyPerUnit: 1 }, { currency: 'EUR', cnyPerUnit: Infinity }, { currency: 'EUR', rate: 1 }]) expect(() => parseBackup({ ...data, expenseSettlement: invalid })).toThrow(/结算/)
  })

  it('honors supported browser locales and never mixes stored map origins between accounts or into shares', () => {
    for (const [language, expected] of [['zh-Hans-HK', 'zh-CN'], ['zh-Hant-US', 'zh-TW'], ['zh-MO', 'zh-TW'], ['zh-HK', 'zh-TW'], ['zh_TW', 'zh-TW'], ['zh-SG', 'zh-CN'], ['en-GB', 'en'], ['ja-JP', 'ja'], ['de-AT', 'de'], ['fr-CA', 'en'], [undefined, 'en']]) expect(systemLocale(language)).toBe(expected)
    const records = new Map<string, string>(), ids = new Set(['001', '002'])
    const storage = { getItem: (key: string) => records.get(key) ?? null, setItem: (key: string, value: string) => records.set(key, value) }
    expect(rememberSailingOrigin(storage, '001', ids)).toBe(true)
    expect(readSailingOrigin(storage, ids, 'account:A')).toBeNull()
    expect(rememberSailingOrigin(storage, '002', ids, 'account:A')).toBe(true)
    expect(readSailingOrigin(storage, ids, 'account:B')).toBeNull()
    expect(rememberSailingOrigin(storage, '001', ids, null)).toBe(false)
    expect(readSailingOrigin(storage, ids, null)).toBeNull()
    expect(readSailingOrigin(storage, ids, 'account:A')).toBe('002')
    expect(readSailingOrigin(storage, ids)).toBe('001')
  })

  it('celebrates only nonempty sets of programs that are all explicitly All submitted', () => {
    const { programs } = createInitialData()
    expect(allRecommendationsSubmitted([])).toBe(false)
    programs.forEach(p => { p.stages.recommendation.status = '全部提交' })
    expect(allRecommendationsSubmitted(programs)).toBe(true)
    programs[1].stages.recommendation.status = '不需要·需二次确认'
    expect(allRecommendationsSubmitted(programs)).toBe(false)
  })

  it('ships the current workflow in both localized manuals and preserves translated 2.6.1 history', () => {
    expect(RELEASE_262.version).toBe('2.6.2')
    expect(APP_VERSION).toBe(CURRENT_RELEASE.version)
    expect(RELEASE_NOTES.slice(0, 7)).toEqual([CURRENT_RELEASE, RELEASE_271, RELEASE_265, RELEASE_264, RELEASE_263, RELEASE_262, RELEASE_261])
    const { WAITING261_GUIDE: superseded, ...retained } = guide
    expect(messages[superseded]).toHaveLength(3)
    for (const text of [...Object.values(retained), WAITING264_GUIDE, DASHBOARD262_GUIDE, EXPENSE262_GUIDE, FILTER262_GUIDE, INTERVIEW262_GUIDE]) {
      for (const manual of [USER_MANUAL, ADMIN_GUIDE]) expect(manual.flatMap(section => section.paragraphs)).toContain(text)
      expect(messages[text]).toHaveLength(3)
      expect(messages[text].every(value => value && value !== text)).toBe(true)
    }
    expect(EXPENSE262_GUIDE).toContain(RECOMMENDATION_CURRENCY_TAB)
    for (const text of [RECOMMENDATION_CURRENCY_TAB, ...[CURRENT_RELEASE, RELEASE_271, RELEASE_265, RELEASE_264, RELEASE_263, RELEASE_262, RELEASE_261].flatMap(release => [release.title, ...release.changes])]) {
      expect(messages[text]).toHaveLength(3)
      expect(messages[text].every(value => value && value !== text)).toBe(true)
    }
  })
})
