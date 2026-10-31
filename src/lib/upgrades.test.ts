import { describe, expect, it } from 'vitest'
import { CURRENCIES, STAGES } from '../data/stages'
import { DIFFICULTY_COLORS } from '../data/programs'
import { extended, parseCustomization } from './customization'
import { createInitialData, emptyProgress, parseBackup, progressError, referenceCny, updateProgress } from './domain'

describe('1.10.0 catalog and payment upgrades', () => {
  it('lists coded/symbol currencies alphabetically and accepts each in existing actual-payment arithmetic', () => {
    expect(CURRENCIES.map(c => c.value)).toEqual(['AED', 'AUD', 'CAD', 'CHF', 'CNY', 'DKK', 'EUR', 'GBP', 'HKD', 'JPY', 'KRW', 'MOP', 'MYR', 'NZD', 'QAR', 'RUB', 'SEK', 'SGD', 'THB', 'USD'])
    for (const currency of CURRENCIES) {
      expect(currency.label.startsWith(currency.value)).toBe(true)
      const progress = { ...emptyProgress('fee'), status: '已缴费', money: { planned: null, plannedCurrency: currency.value, actual: 100, actualCurrency: currency.value, exchangeRate: .5 } }
      expect(progressError('fee', progress)).toBeNull()
      expect(referenceCny(progress.money)).toBe(currency.value === 'CNY' ? 100 : 50)
    }
    expect(STAGES.find(s => s.key === 'admission')!.options.find(o => o.value === '等待中')!.tone).not.toBe('gray')
  })

  it('migrates old v1 D values without rewriting original objects, dates or business timestamps', () => {
    const data = createInitialData(), target = data.programs.find(p => p.difficultyCode === 'D1')!
    target.difficultyCode = 'D'; target.difficulty = 'D稳妥'
    data.updatedAt = target.updatedAt = '2026-10-01T00:00:00.000Z'
    target.stages.ps.note = '保留原文'; const before = structuredClone(data)
    const next = parseBackup(data), migrated = next.programs.find(p => p.id === target.id)!
    expect(migrated).toEqual({ ...target, difficultyCode: 'D1', difficulty: 'D1稳妥' })
    expect(next.updatedAt).toBe(data.updatedAt); expect(data).toEqual(before)
  })

  it('migrates v2 legacy D custom label/color, adds D2/D3 and retains explicitly customized waiting colors', () => {
    const data = extended(createInitialData()), config = data.customization!
    config.difficulty = config.difficulty.filter(t => !['D2', 'D3'].includes(t.id)).map(t => t.id === 'D1' ? { ...t, id: 'D', label: '我的保留标签', color: '#112233' } : t)
    const p = data.programs.find(p => p.difficultyCode === 'D1')!; p.difficultyCode = 'D'; p.difficulty = '我的保留标签'
    const waiting = config.stages.admission.find(o => o.value === '等待中')!; waiting.tone = 'gray'; waiting.color = '#123456'
    const before = structuredClone(data), next = parseBackup(data)
    expect(next.customization!.difficulty.find(t => t.id === 'D1')).toMatchObject({ label: '我的保留标签', color: '#112233' })
    expect(next.programs.find(t => t.id === p.id)!.difficultyCode).toBe('D1')
    expect(next.customization!.difficulty.filter(t => ['D2', 'D3'].includes(t.id)).map(t => t.color)).toEqual([DIFFICULTY_COLORS.D2, DIFFICULTY_COLORS.D3])
    expect(next.customization!.stages.admission.find(o => o.value === '等待中')).toEqual(waiting)
    delete waiting.color
    expect(parseCustomization(config).stages.admission.find(o => o.value === '等待中')!.tone).toBe('purple')
    expect(data.programs).toEqual(before.programs)
  })

  it('advances only the newly paid program, preserving all dates/notes and not reversing after payment cancellation', () => {
    const data = createInitialData(), p = data.programs[0]
    p.stages.application.status = '填表完成'; p.stages.application.date = '2026-10-01'; p.stages.application.note = '申请备注'
    p.stages.admission.date = '2026-11-01'; p.stages.admission.note = '录取备注'
    const paid = { ...p.stages.fee, status: '已缴费', money: { ...p.stages.fee.money!, actual: 100 } }
    const next = updateProgress(data, p.id, 'fee', paid), q = next.programs[0]
    expect(q.stages.application).toEqual({ ...p.stages.application, status: '已递交' })
    expect(q.stages.admission).toEqual({ ...p.stages.admission, status: '等待中' })
    expect(next.programs[1]).toBe(data.programs[1])
    expect(data.programs[0].stages.fee.status).toBeNull()
    expect(updateProgress(next, p.id, 'fee', paid)).toBe(next)
    expect(updateProgress(next, p.id, 'fee', { ...paid, status: '待缴费' }).programs[0].stages.admission.status).toBe('等待中')
  })

  it('never resets existing admission decisions/interviews or custom application status, and reading/importing paid history does not advance it', () => {
    for (const status of ['等待中', '补充材料', '笔试', '面试', 'WL', 'Offer', '拒信']) {
      const data = createInitialData(), p = data.programs[0]
      p.stages.application.status = 'custom-preserved'; p.stages.admission.status = status
      const paid = { ...p.stages.fee, status: '已缴费', money: { ...p.stages.fee.money!, actual: 100 } }
      const q = updateProgress(data, p.id, 'fee', paid).programs[0]
      expect(q.stages.admission.status).toBe(status); expect(q.stages.application.status).toBe('custom-preserved')
    }
    const data = createInitialData(), p = data.programs[0]
    p.stages.fee.status = '已缴费'; p.stages.fee.money!.actual = 100
    expect(parseBackup(data).programs[0].stages.admission.status).toBeNull()
    expect(parseBackup(data).programs[0].stages.application.status).toBeNull()
  })
})
