import { describe, expect, it } from 'vitest'
import { createInitialData, emptyProgress, furthestStage, parseBackup, progressError, sortPrograms, updateProgress } from './domain'
import { defaultCustomization, extended, parseCustomization } from './customization'
import { recommendationBoard, recommenderStatus, selectedRecommenders, setRecommenderStatus, updateRecommenderEmail } from './recommendations'
import { restrictedDetail } from './detailAccess'
import { parseSnapshot } from './cloud'
import type { Recommender } from '../types'

describe('2.3 application and recommender compatibility', () => {
  it('migrates both previous application catalogs without losing custom order/colors or rewriting history', () => {
    for (const legacy of [false, true]) {
      const data = extended(createInitialData()), config = data.customization!
      config.stages.application = config.stages.application.filter(o => o.value !== '部分填表').map(o => ({ ...o, value: legacy && o.value === '填表完成' ? '计划递交' : o.value, color: '#112233' }))
      config.stages.application.push({ value: 'custom-app', label: '保留', tone: 'orange', advances: true, complete: false })
      data.programs[0].stages.application.status = legacy ? '计划递交' : '填表完成'
      data.updatedAt = data.programs[0].updatedAt = '2026-01-01T00:00:00.000Z'
      const original = structuredClone(data), next = parseBackup(data)
      expect(next.customization!.stages.application.map(o => o.value)).toEqual(['未开始', '部分填表', '填表完成', '已递交', 'custom-app'])
      expect(next.customization!.stages.application.filter(o => o.value !== '部分填表').every(o => o.color === '#112233' || o.value === 'custom-app')).toBe(true)
      expect(next.programs[0].stages.application.status).toBe('填表完成')
      expect(next.updatedAt).toBe(data.updatedAt); expect(next.programs[0].updatedAt).toBe(data.programs[0].updatedAt)
      expect(data).toEqual(original)
      config.stages.application[0].advances = true
      expect(() => parseCustomization(config)).toThrow()
    }
    const missing = defaultCustomization(); missing.stages.application = missing.stages.application.filter(o => !['未开始', '部分填表'].includes(o.value))
    expect(() => parseCustomization(missing)).toThrow()
  })
  it('ranks partial application between not started and completed, remains pending and safely advances only on new payment', () => {
    const data = createInitialData(), p = data.programs[0]
    p.stages.application = { ...emptyProgress('application'), status: '部分填表', date: '2026-11-02', note: '保留' }
    expect(furthestStage(p)).toBe(2)
    const complete = structuredClone(p); complete.id = 'complete'; complete.stages.application.status = '填表完成'
    const unstarted = structuredClone(p); unstarted.id = 'unstarted'; unstarted.stages.application.status = '未开始'
    expect(sortPrograms([p, unstarted, complete], 'progress').map(p => p.id)).toEqual(['complete', p.id, 'unstarted'])
    const paid = { ...p.stages.fee, status: '已缴费', money: { ...p.stages.fee.money!, actual: 100 } }
    expect(updateProgress(data, p.id, 'fee', paid).programs[0].stages.application).toEqual({ ...p.stages.application, status: '已递交' })
    p.stages.fee = paid
    expect(parseBackup(data).programs[0].stages.application.status).toBe('部分填表')
  })
  it('roundtrips optional pending/email fields strictly, preserves old records and rejects contradictory or malformed values atomically', () => {
    const data = createInitialData(), progress = data.programs[0].stages.recommendation
    progress.recommenders = [{ name: 'Prof', communicated: true, submitted: false, pending: true, emailDate: '2026-11-02' }]
    expect(parseBackup(data).programs[0].stages.recommendation).toEqual(progress)
    const legacy: Recommender = { name: 'Legacy', communicated: false, submitted: true }
    progress.recommenders.push(legacy)
    expect(parseBackup(data).programs[0].stages.recommendation.recommenders![1]).toEqual(legacy)
    for (const changes of [{ pending: 'yes' }, { pending: true, submitted: true }, { emailDate: '2026-02-30' }, { emailDate: null }, { emailDate: 0 }]) {
      const bad = structuredClone(data); Object.assign(bad.programs[0].stages.recommendation.recommenders![0], changes)
      expect(() => parseBackup(bad)).toThrow(/推荐人提交状态或邮件日期/)
    }
    expect(progressError('ps', { ...emptyProgress('ps'), recommenders: progress.recommenders })).toBeTruthy()
    expect(progress.recommenders[0].emailDate).toBe('2026-11-02')
    const hidden = restrictedDetail(data, ['notes'])
    expect(hidden.programs[0].stages.recommendation.recommenders).toBeUndefined()
    const leaked = structuredClone(hidden); leaked.programs[0].stages.recommendation.recommenders = progress.recommenders
    expect(() => parseSnapshot({ data: leaked, revision: 'r', detailVisibility: { restricted: true, hiddenFields: ['notes'] } })).toThrow()
  })
  it('mutually excludes pending/submitted immediately without changing contact or date, and leaves unchecked flags independent', () => {
    const row: Recommender = { name: 'Prof', communicated: true, submitted: true, emailDate: '2026-11-02' }
    const pending = setRecommenderStatus(row, 'pending', true)
    expect(pending).toEqual({ ...row, pending: true, submitted: false })
    expect(recommenderStatus(pending)).toBe('暂未提交')
    expect(setRecommenderStatus(pending, 'submitted', true)).toEqual({ ...row, pending: false })
    expect(setRecommenderStatus(pending, 'communicated', false)).toEqual({ ...pending, communicated: false })
    expect(setRecommenderStatus(pending, 'submitted', false)).toEqual(pending)
  })
  it('groups exact trimmed names over all selected outstanding schools regardless of stage, without guessing legacy contact or identity', () => {
    const data = createInitialData(), [a, b, c] = data.programs
    a.stages.recommendation.missing = ['WM']
    b.stages.recommendation.status = '全部提交'
    b.stages.recommendation.recommenders = [{ name: 'WM', communicated: true, submitted: false, pending: true }, { name: 'Prof', communicated: false, submitted: true }]
    c.stages.recommendation.recommenders = [{ name: 'WM', communicated: false, submitted: true }, { name: 'wm', communicated: false, submitted: false }]
    const before = structuredClone(data), groups = recommendationBoard(data.programs)
    expect(groups.map(g => g.name)).toEqual(['WM', 'wm'])
    expect(groups[0].outstanding.map(row => row.program.id)).toEqual([a.id, b.id])
    expect(groups[0].outstanding.map(row => recommenderStatus(row.recommender))).toEqual(['暂未联系', '暂未提交'])
    const hidden = restrictedDetail(data, ['notes'])
    expect(hidden.programs.every(p => p.stages.recommendation.recommenders === undefined)).toBe(true)
    expect(hidden.programs[0].stages.recommendation.missing).toEqual([]) // 2.6: legacy labels may be real names; redact the payload, not only the board.
    expect(recommendationBoard(hidden.programs)).toEqual([])
    expect(hidden.customization!.recommendationItems).toEqual([])
    expect(data.programs[0].stages.recommendation.missing).toEqual(['WM'])
    expect(recommendationBoard(restrictedDetail(data, ['school', 'program']).programs)[0].outstanding[0].program).toMatchObject({ school: '—', nameZh: '—', nameEn: '' })
    expect(data).toEqual(before)
  })
  it('edits email date per program/recommender only, preserves all flags and rejects a removed selection', () => {
    const data = createInitialData(), [a, b] = data.programs
    a.stages.recommendation.missing = ['WM', '校内']
    b.stages.recommendation.recommenders = [{ name: 'WM', communicated: true, submitted: false, pending: true }]
    expect(updateRecommenderEmail(data, a.id, 'WM', '')).toBe(data)
    const next = updateRecommenderEmail(data, a.id, 'WM', '2026-11-02')
    expect(next.programs[0].stages.recommendation.recommenders).toEqual([{ name: 'WM', communicated: false, submitted: false, emailDate: '2026-11-02' }, { name: '校内', communicated: false, submitted: false }])
    expect(next.programs[1]).toBe(b)
    expect(updateRecommenderEmail(next, a.id, 'WM', '2026-11-02')).toBe(next)
    expect(updateRecommenderEmail(next, b.id, 'WM', '2026-11-01').programs[1].stages.recommendation.recommenders![0]).toEqual({ ...selectedRecommenders(b.stages.recommendation)[0], emailDate: '2026-11-01' })
    expect(() => updateRecommenderEmail(next, a.id, 'Removed', '')).toThrow()
    expect(() => updateRecommenderEmail(next, a.id, 'WM', 'not-date')).toThrow()
    expect(parseBackup(next)).toEqual(next)
  })
})
