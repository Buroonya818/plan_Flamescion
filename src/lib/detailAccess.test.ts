import { describe, expect, it } from 'vitest'
import { SENSITIVE_FIELDS, parseHiddenFields, restrictedDetail } from './detailAccess'
import { createInitialData, parseBackup } from './domain'
import { extended } from './customization'

describe('sensitive detail projection', () => {
  it('defaults old settings closed and rejects malformed, duplicate or unknown fields', () => {
    expect(parseHiddenFields(undefined)).toEqual(SENSITIVE_FIELDS)
    expect(parseHiddenFields([])).toEqual([])
    for (const value of [null, false, {}, 'school', ['school', 'school'], ['unknown'], [1]]) expect(() => parseHiddenFields(value)).toThrow()
  })
  it('covers all privacy combinations in one matrix without duplicating fixture cases', () => {
    for (let mask = 0; mask < 1 << SENSITIVE_FIELDS.length; mask++) {
    const data = extended(createInitialData('custom'))
    data.programs = data.programs.slice(0, 1)
    const p = data.programs[0]
    p.id = 'private-school-program-id'; p.school = 'private-school'; p.schoolCode = 'private-school-code'
    p.nameZh = 'private-program'; p.nameEn = 'private-program-en'; p.url = 'https://private-school.example/program'
    data.customization!.priority[0].label = 'private-priority'; p.priority = 'A'
    data.customization!.difficulty[0].label = 'private-difficulty'; p.difficultyCode = data.customization!.difficulty[0].id; p.difficulty = 'private-difficulty'
    p.stages.application.date = '2026-09-01'; p.waiting = { source: 'application' }
    p.stages.application.note = 'private-stage-note'
    data.customization!.recommendationItems = ['private-recommender']
    data.customization!.materialItems = ['private-material']
    p.stages.recommendation.missing = ['private-recommender']; p.stages.ps.missing = ['private-material']
    p.stages.recommendation.recommenders = [{ name: 'private-recommender', communicated: false, submitted: false }]
    data.preparation = { items: { passport: { status: 'ready', date: '', note: 'private-preparation-note' } }, selectedExams: [], exams: [] }
    data.pinnedIds = [p.id]
    const before = structuredClone(data)
    const hidden = SENSITIVE_FIELDS.filter((_, index) => mask & 1 << index)
    const result = restrictedDetail(data, hidden)
    expect(parseBackup(result, false, hidden.includes('money'))).toEqual(result)
    expect(data).toEqual(before)
    const q = result.programs[0]
    expect(q.school).toBe(hidden.includes('school') ? '—' : p.school)
    expect(q.nameZh).toBe(hidden.includes('program') ? '—' : p.nameZh)
    expect(q.url).toBe(hidden.includes('school') || hidden.includes('program') ? '' : p.url)
    expect(q.difficultyCode).toBe(hidden.includes('difficulty') ? 'D1' : p.difficultyCode)
    expect(q.priority).toBe(hidden.includes('priority') ? 'E' : p.priority)
    expect(q.waiting).toEqual(p.waiting)
    expect(result.pinnedIds).toEqual([q.id])
    const text = JSON.stringify(result)
    expect(text).not.toContain('private-school-program-id')
    if (hidden.includes('school')) { expect(text).not.toContain('private-school'); expect(text).not.toContain('private-school-code') }
    if (hidden.includes('program')) { expect(text).not.toContain('private-program'); expect(text).not.toContain('private-program-en') }
    if (hidden.includes('difficulty')) expect(text).not.toContain('private-difficulty')
    if (hidden.includes('priority')) expect(text).not.toContain('private-priority')
    if (hidden.includes('notes')) { for (const marker of ['private-stage-note', 'private-preparation-note', 'private-recommender', 'private-material']) expect(text).not.toContain(marker) }
    else { expect(result.customization!.recommendationItems).toEqual(['private-recommender']); expect(result.customization!.materialItems).toEqual(['private-material']); expect(q.stages.recommendation.missing).toEqual(['private-recommender']); expect(q.stages.ps.missing).toEqual(['private-material']) }
    expect(result.preparation === undefined).toBe(hidden.includes('preparation'))
    }
  })
  it('projects legacy archives into validated v2 without restoring hidden seed names', () => {
    const data = createInitialData()
    const projected = parseBackup(restrictedDetail(data, [...SENSITIVE_FIELDS]), false, true)
    expect(projected.programs).toHaveLength(22)
    expect(projected.programs.every(p => p.school === '—' && p.nameZh === '—' && p.url === '')).toBe(true)
    expect(data.schemaVersion).toBe(1)
  })
})
