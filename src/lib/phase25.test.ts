import { describe, expect, it } from 'vitest'
import { createInitialData, emptyMoney, parseBackup, progressError, updateProgress } from './domain'
import { defaultCustomization, extended, parseCustomization } from './customization'
import { restrictedDetail } from './detailAccess'
import { parseSnapshot } from './cloud'
import { expenseSummary } from './expenses'
import { configureRecommendations } from './recommendations'
import { schoolDisplay } from './schoolDisplay'

describe('2.1 optional archive additions', () => {
  it('validates old catalogs before adding the planning status, preserves old selections without inventing submission', () => {
    const old = defaultCustomization()
    old.stages.recommendation = old.stages.recommendation.filter(o => o.value !== '计划推荐人中')
    const raw = createInitialData(); raw.programs[0].stages.recommendation.missing = ['WM']
    const parsed = parseBackup(raw)
    expect(parsed.programs[0].stages.recommendation.recommenders).toBeUndefined()
    expect(parsed.programs[0].stages.recommendation.missing).toEqual(['WM'])
    expect(parseCustomization(old).stages.recommendation.map(o => o.value)).toEqual(defaultCustomization().stages.recommendation.map(o => o.value))
    old.stages.recommendation[0].complete = true
    expect(() => parseCustomization(old)).toThrow()
  })
  it('roundtrips independent recommender statuses and local names, rejects malformed/duplicate/foreign-stage data, migrates configured names', () => {
    const data = extended(createInitialData())
    const progress = data.programs[0].stages.recommendation
    progress.status = '计划推荐人中'
    progress.recommenders = [{ name: 'WM', communicated: true, submitted: false }, { name: 'Professor 独立', communicated: false, submitted: true }]
    expect(parseBackup(data).programs[0].stages.recommendation).toEqual(progress)
    const same = updateProgress(data, data.programs[0].id, 'recommendation', structuredClone(progress))
    expect(same).toBe(data)
    const renamed = configureRecommendations(data, [{ previous: 'WM', value: 'Work' }, { previous: '实习', value: '实习' }, { previous: '校内', value: '校内' }])
    expect(renamed.programs[0].stages.recommendation.recommenders).toEqual([{ ...progress.recommenders[0], name: 'Work' }, progress.recommenders[1]])
    const removed = configureRecommendations(data, [{ previous: '实习', value: '实习' }, { previous: '校内', value: '校内' }])
    expect(removed.programs[0].stages.recommendation.recommenders).toEqual([progress.recommenders[1]])
    expect(data.programs[0].stages.recommendation.recommenders).toHaveLength(2)
    expect(progressError('ps', { ...data.programs[0].stages.ps, recommenders: progress.recommenders })).toBeTruthy()
    expect(progressError('recommendation', { ...progress, recommenders: [...progress.recommenders, progress.recommenders[0]] })).toBeTruthy()
    expect(restrictedDetail(data, ['notes']).programs[0].stages.recommendation.recommenders).toBeUndefined()
    expect(() => parseBackup({ ...data, programs: data.programs.map((p, i) => i ? p : { ...p, stages: { ...p.stages, recommendation: { ...progress, recommenders: [{ name: 'X', communicated: 'yes', submitted: true }] } } }) })).toThrow()
  })
  it('counts only paid material lines using manual exchange rates and stage dates, never plans, with strict roundtrip and redaction', () => {
    const data = createInitialData(), p = data.programs[0]
    p.stages.ps.date = '2026-10-31'
    p.stages.ps.materialFees = [
      { id: 'toefl-1', kind: 'toefl', paid: true, money: { ...emptyMoney('USD'), actual: 25, actualCurrency: 'USD', exchangeRate: 7 } },
      { id: 'gre-1', kind: 'gre', paid: true, money: { ...emptyMoney(), actual: 100 } },
      { id: 'gmat-plan', kind: 'gmat', paid: false, money: { ...emptyMoney(), actual: 999, planned: 999 } },
      { id: 'missing-rate', kind: 'other', paid: true, money: { ...emptyMoney(), actual: 1, actualCurrency: 'CHF' } },
    ]
    expect(parseBackup(data).programs[0].stages.ps.materialFees).toEqual(p.stages.ps.materialFees)
    expect(expenseSummary(data.programs)).toMatchObject({ materials: 275, total: 275, count: 3, missing: 1 })
    expect(expenseSummary(data.programs, '2026-11-01')).toMatchObject({ materials: 0, total: 0, count: 0 })
    const publicData = restrictedDetail(data, ['money'])
    expect(publicData.programs[0].stages.ps.materialFees).toBeUndefined()
    expect(p.stages.ps.materialFees).toHaveLength(4)
    expect(parseSnapshot({ data: publicData, revision: 'r', detailVisibility: { restricted: true, hiddenFields: ['money'] } }).data.programs[0].stages.ps.materialFees).toBeUndefined()
    const leaked = structuredClone(publicData); leaked.programs[0].stages.ps.materialFees = p.stages.ps.materialFees
    expect(() => parseSnapshot({ data: leaked, revision: 'r', detailVisibility: { restricted: true, hiddenFields: ['money'] } })).toThrow()
    p.stages.ps.materialFees[0].money.actual = null
    expect(() => parseBackup(data)).toThrow(/实际金额/)
    p.stages.ps.materialFees[0].money.actual = -1
    expect(() => parseBackup(data)).toThrow()
    p.stages.ps.materialFees[0].money.actual = 25
    p.stages.ps.materialFees.push(p.stages.ps.materialFees[0])
    expect(() => parseBackup(data)).toThrow()
  })
  it('uses explicit English metadata for display only and does not restore hidden or guess acronym identities', () => {
    const schools = [{ name: '自填中文', code: 'HKU', nameEn: 'My own English name' }]
    expect(schoolDisplay('自填中文', schools, 'en')).toBe('My own English name')
    expect(schoolDisplay('自填中文', schools, 'zh-CN')).toBe('自填中文')
    expect(schoolDisplay('—', schools, 'en')).toBe('—')
    expect(schoolDisplay('Unknown school', schools, 'en')).toBe('Unknown school')
    expect(schoolDisplay('香港大学', undefined, 'en')).toBe('University of Hong Kong')
  })
})
