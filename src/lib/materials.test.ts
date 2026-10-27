import { describe, expect, it } from 'vitest'
import { LEGACY_PS_OPTIONS, STAGES } from '../data/stages'
import { DEFAULT_MATERIAL_ITEMS, extended, materialItems } from './customization'
import { createInitialData, emptyProgress, furthestStage, loadData, parseBackup, progressError, sortPrograms, statusCounts, tasksFor } from './domain'
import { configureMaterials, configureRecommendations } from './recommendations'

describe('material progress and archive compatibility', () => {
  it.each([1, 2])('normalizes v%s PS values without touching source data, timestamps, notes, dates or custom levels', version => {
    const data = version === 2 ? extended(createInitialData()) : createInitialData()
    const at = '2026-10-20T00:00:00.000Z'
    data.updatedAt = at
    LEGACY_PS_OPTIONS.forEach((option, n) => {
      data.programs[n].stages.ps = { ...emptyProgress('ps'), status: option.value, date: '2026-11-01', note: 'PS原文，不推测材料' }
      data.programs[n].updatedAt = at
    })
    if (data.customization) {
      data.customization.stages.ps = LEGACY_PS_OPTIONS.map(o => ({ ...o, color: '#123456' }))
      data.customization.stages.ps.push({ value: 'custom-material', label: '自定义原文', tone: 'blue', complete: false, advances: true })
      data.programs[3].stages.ps.status = 'custom-material'
    }
    const raw = JSON.stringify(data), result = parseBackup(data)
    expect(result.programs.slice(0, 3).map(p => p.stages.ps.status)).toEqual(['材料未准备', '材料欠缺', '材料已备全'])
    for (const p of result.programs.slice(0, 3)) {
      expect(p.updatedAt).toBe(at)
      expect(p.stages.ps).toMatchObject({ date: '2026-11-01', note: 'PS原文，不推测材料', missing: [] })
    }
    expect(result.updatedAt).toBe(at)
    if (result.customization) {
      expect(result.customization.stages.ps[0]).toMatchObject({ value: '材料未准备', advances: false, color: '#123456' })
      expect(result.programs[3].stages.ps.status).toBe('custom-material')
      expect(result.customization.stages.ps[3].label).toBe('自定义原文')
    }
    expect(JSON.stringify(data)).toBe(raw)
    expect(parseBackup(result)).toEqual(result)
    expect(loadData({ getItem: () => raw }).data).toEqual(result)
    expect(materialItems(result.customization)).toEqual(DEFAULT_MATERIAL_ITEMS)
  })
  it('rejects corrupt, mixed or semantically altered legacy catalogs rather than repairing them silently', () => {
    for (const kind of ['missing', 'duplicate', 'semantics', 'label', 'mixed']) {
      const data = extended(createInitialData())
      data.customization!.stages.ps = LEGACY_PS_OPTIONS.map(o => ({ ...o }))
      const options = data.customization!.stages.ps
      if (kind === 'missing') options.pop()
      if (kind === 'duplicate') options.push({ ...options[0] })
      if (kind === 'semantics') options[0].advances = false
      if (kind === 'label') options[0].label = 'not the built-in'
      if (kind === 'mixed') options.push({ ...STAGES[0].options[0] })
      expect(() => parseBackup(data)).toThrow()
    }
  })
  it('counts, sorts, advances and completes material tasks using the new three levels', () => {
    const data = createInitialData()
    for (const [n, status] of [null, '材料未准备', '材料欠缺', '材料已备全'].entries()) {
      data.programs[n].stages.ps = { ...emptyProgress('ps'), status, date: '2026-11-01' }
    }
    expect(data.programs.slice(0, 4).map(p => furthestStage(p))).toEqual([0, 0, 1, 1])
    expect(sortPrograms(data.programs.slice(0, 4), 'progress').map(p => p.serial)).toEqual([4, 3, 2, 1])
    expect(tasksFor(data.programs).map(t => t.programId)).toEqual(['program-001', 'program-002', 'program-003'])
    expect(statusCounts(data.programs, 'ps').get('材料已备全')).toBe(1)
  })
  it('validates material and recommendation references independently, including in backups', () => {
    const data = createInitialData(), progress = { ...emptyProgress('ps'), status: '材料欠缺', missing: ['CV', 'PS'] }
    expect(progressError('ps', progress)).toBeNull()
    expect(progressError('ps', { ...progress, missing: ['WM'] })).not.toBeNull()
    expect(progressError('ps', { ...progress, missing: ['CV', 'CV'] })).not.toBeNull()
    expect(progressError('recommendation', { ...progress, status: '部分提交' })).not.toBeNull()
    expect(progressError('application', { ...progress, status: '计划递交' })).not.toBeNull()
    data.programs[0].stages.ps = progress
    expect(parseBackup(data).programs[0].stages.ps).toEqual(progress)
  })
})

describe('material multi-select configuration', () => {
  it('migrates only material references, keeps other tabs, and round-trips backups', () => {
    const data = extended(createInitialData())
    data.customization!.priority[0].label = '共同草稿'
    for (const p of data.programs.slice(0, 2)) {
      p.stages.ps = { ...emptyProgress('ps'), status: '材料欠缺', missing: ['CV', 'PS'], note: '保留原文', date: '2026-11-01' }
      p.stages.recommendation.missing = ['WM']
    }
    const raw = JSON.stringify(data)
    const next = configureMaterials(data, [{ previous: 'CV', value: '履历原文' }, { previous: null, value: '作品集' }])
    for (const p of next.programs.slice(0, 2)) {
      expect(p.stages.ps.missing).toEqual(['履历原文'])
      expect(p.stages.ps.note).toBe('保留原文')
      expect(p.stages.ps.date).toBe('2026-11-01')
      expect(p.stages.recommendation.missing).toEqual(['WM'])
      expect(p.updatedAt).toBe(next.updatedAt)
    }
    expect(next.programs[2]).toEqual(data.programs[2])
    expect(next.customization!.priority[0].label).toBe('共同草稿')
    expect(JSON.stringify(data)).toBe(raw)
    expect(parseBackup(JSON.parse(JSON.stringify(next)))).toEqual(next)
    const both = configureRecommendations(next, [{ previous: 'WM', value: '履历原文' }])
    const renamed = configureMaterials(both, [{ previous: '履历原文', value: 'CV新版' }, { previous: '作品集', value: '作品集' }])
    expect(renamed.programs[0].stages.ps.missing).toEqual(['CV新版'])
    expect(renamed.programs[0].stages.recommendation.missing).toEqual(['履历原文'])
  })
  it('does not save unchanged settings and permits empty catalogs without restoring defaults', () => {
    const data = createInitialData(), edits = DEFAULT_MATERIAL_ITEMS.map(value => ({ previous: value, value }))
    expect(configureMaterials(data, edits)).toBe(data)
    data.programs[0].stages.ps.missing = ['CV']
    const empty = configureMaterials(data, [])
    expect(materialItems(empty.customization)).toEqual([])
    expect(empty.programs[0].stages.ps.missing).toEqual([])
    expect(parseBackup(empty)).toEqual(empty)
    expect(configureMaterials(empty, [])).toBe(empty)
  })
  it('rejects duplicate, blank, overlong, excessive or orphaned options atomically', () => {
    const data = createInitialData(), raw = JSON.stringify(data)
    for (const values of [['CV', 'CV'], [' '], ['x'.repeat(61)], Array.from({ length: 51 }, (_, n) => `item${n}`)]) {
      expect(() => configureMaterials(data, values.map(value => ({ previous: null, value })))).toThrow()
    }
    expect(() => configureMaterials(data, [{ previous: 'unknown', value: 'new' }])).toThrow()
    expect(() => configureMaterials(data, [{ previous: 'CV', value: 'first' }, { previous: 'CV', value: 'second' }])).toThrow()
    const orphan = extended(data); orphan.customization!.materialItems = []; orphan.programs[0].stages.ps.missing = ['CV']
    expect(() => parseBackup(orphan)).toThrow()
    expect(JSON.stringify(data)).toBe(raw)
  })
})
