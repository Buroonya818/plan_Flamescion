import { describe, expect, it } from 'vitest'
import { createInitialData, parseBackup, progressError } from './domain'
import { extended, recommendationItems } from './customization'
import { configureRecommendations } from './recommendations'

describe('editable recommendation missing options', () => {
  it('does not turn unchanged advanced settings into a save or discard changes from another settings tab', () => {
    const data = extended(createInitialData())
    const edits = recommendationItems(data.customization).map(value => ({ previous: value, value }))
    expect(configureRecommendations(data, edits)).toBe(data)
    data.customization!.priority[0].label = 'pending other tab'
    const next = configureRecommendations(data, edits.map((e, i) => i ? e : { ...e, value: 'new recommendation' }))
    expect(next.customization!.priority[0].label).toBe('pending other tab')
    expect(next.customization!.recommendationItems![0]).toBe('new recommendation')
  })
  it('keeps old defaults and migrates selected values across all programs on rename/delete without touching other fields', () => {
    const data = createInitialData()
    for (const program of data.programs.slice(0, 2)) { program.stages.recommendation.status = '部分提交'; program.stages.recommendation.missing = ['WM', '校内']; program.stages.recommendation.note = '保持原文' }
    const original = JSON.stringify(data)
    expect(recommendationItems(parseBackup(data).customization)).toEqual(['WM', '实习', '校内'])
    const next = configureRecommendations(data, [{ previous: 'WM', value: '导师推荐' }, { previous: '实习', value: '实习' }, { previous: null, value: '第二封' }])
    expect(next.schemaVersion).toBe(2)
    expect(next.programs[0].stages.recommendation.missing).toEqual(['导师推荐'])
    expect(next.programs[1].stages.recommendation.missing).toEqual(['导师推荐'])
    expect(next.programs[0].stages.recommendation.note).toBe('保持原文')
    expect(next.programs[2]).toEqual(data.programs[2])
    expect(JSON.stringify(data)).toBe(original)
    expect(parseBackup(JSON.parse(JSON.stringify(next)))).toEqual(next)
    expect(progressError('recommendation', { ...next.programs[0].stages.recommendation, missing: ['第二封'] }, next.customization)).toBeNull()
    expect(progressError('recommendation', { ...next.programs[0].stages.recommendation, missing: ['校内'] }, next.customization)).not.toBeNull()
  })
  it('permits an empty catalog, rejects duplicate, empty, excessive, overlong or orphaned values', () => {
    const data = createInitialData(); data.programs[0].stages.recommendation.missing = ['WM']
    const empty = configureRecommendations(data, [])
    expect(recommendationItems(empty.customization)).toEqual([]); expect(empty.programs[0].stages.recommendation.missing).toEqual([])
    for (const values of [['a', 'a'], [''], ['x'.repeat(61)], Array.from({ length: 51 }, (_, n) => `item${n}`)]) expect(() => configureRecommendations(data, values.map(value => ({ previous: null, value })))).toThrow()
    const orphan = extended(data); orphan.customization!.recommendationItems = []
    expect(() => parseBackup(orphan)).toThrow()
    expect(() => configureRecommendations(data, [{ previous: 'unknown', value: 'new' }])).toThrow()
  })
})
