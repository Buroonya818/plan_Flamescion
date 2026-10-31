import { describe, expect, it } from 'vitest'
import { EXAM_VARIANTS } from '../data/preparation'
import type { ExamSitting } from '../types'
import { createInitialData, parseBackup } from './domain'
import { emptyPreparation, examScoreEntries, examValidity, parsePreparation, updatePreparation } from './preparation'
import { DETAIL_POLICY_VERSION, SENSITIVE_FIELDS, restrictedDetail, upgradeHiddenFields } from './detailAccess'
import { serverStamped } from '../../server/handler'
import { parseSnapshot } from './cloud'

const sitting = (variant = 'ielts'): ExamSitting => ({ id: 'test-1', type: EXAM_VARIANTS.find(v => v.id === variant)!.type, variant, date: '2024-02-29', resultDate: '', scores: {}, note: 'private-exam-note' })
describe('preparation and examination archive', () => {
  it('preserves absent old data, validates every version boundary and blank versus zero, and rejects an entire damaged import', () => {
    const old = createInitialData()
    expect(parseBackup(old)).not.toHaveProperty('preparation')
    for (const variant of EXAM_VARIANTS) {
      const exam = sitting(variant.id), prep = { ...emptyPreparation(), selectedExams: [variant.type], exams: [exam] }
      for (const f of variant.fields) exam.scores[f.id] = f.min
      expect(parsePreparation(prep)).toEqual(prep)
      for (const f of variant.fields) exam.scores[f.id] = f.max
      expect(parsePreparation(prep)).toEqual(prep)
      for (const f of variant.fields) {
        exam.scores[f.id] = f.max + f.step
        expect(() => parseBackup({ ...old, preparation: prep })).toThrow()
        exam.scores[f.id] = null
      }
      expect(parseBackup({ ...old, preparation: prep }).preparation).toEqual(prep)
    }
    const prep = { ...emptyPreparation(), selectedExams: ['ielts'], exams: [sitting()] }
    for (const patch of [{ date: '2025-02-29' }, { resultDate: '2024-02-28' }, { variant: 'gmat' }, { scores: { total: 8.1 } }, { scores: { total: NaN } }, { scores: { bogus: 1 } }, { note: 1 }]) expect(() => parsePreparation({ ...prep, exams: [{ ...sitting(), ...patch }] })).toThrow()
    expect(() => parsePreparation({ ...prep, exams: [sitting(), sitting()] })).toThrow()
    expect(() => parsePreparation({ ...prep, selectedExams: [] })).toThrow()
    expect(() => parsePreparation({ ...prep, items: { unknown: { status: 'ready', date: '', note: '' } } })).toThrow()
    expect(old).not.toHaveProperty('preparation')
  })

  it('stores multiple types/sittings, has no-op saves and server-authoritative preparation timestamps without rewriting program history', () => {
    const old = createInitialData(), prep = emptyPreparation()
    prep.selectedExams = ['ielts', 'gre']; prep.exams = [sitting(), { ...sitting(), id: 'test-2' }, { ...sitting('gre'), id: 'test-3' }]
    prep.items.passport = { status: 'working', date: '2026-12-01', note: 'private-material-note' }
    const next = updatePreparation(old, prep), stamped = serverStamped(old, next, Date.UTC(2026, 9, 30))
    expect(updatePreparation(next, prep)).toBe(next)
    expect(stamped.updatedAt).toBe('2026-10-30T00:00:00.000Z')
    expect(stamped.programs).toEqual(old.programs)
    expect(parseBackup(next).preparation).toEqual(prep)
  })

  it('round-trips optional percentile ranks, rejects invalid values atomically and preserves old scores without inventing ranks', () => {
    for (const id of ['gre', 'gmat', 'gmat-focus']) {
      const exam = sitting(id), variant = EXAM_VARIANTS.find(v => v.id === id)!
      const prep = { ...emptyPreparation(), selectedExams: [exam.type], exams: [exam] }
      exam.scores[variant.fields[0].id] = variant.fields[0].max
      expect(parsePreparation(prep)).toEqual(prep)
      expect(Object.keys(parsePreparation(prep)!.exams[0].scores)).toHaveLength(1)
      const fields = variant.fields.filter(f => f.unit === '%')
      expect(fields).toHaveLength(id === 'gre' ? 1 : id === 'gmat' ? 5 : 4)
      for (const f of fields) {
        for (const value of [null, 0, 99.87, 100]) {
          exam.scores[f.id] = value
          expect(parseBackup({ ...createInitialData(), preparation: prep }).preparation).toEqual(prep)
        }
        for (const value of [-.01, 100.01, 99.999, Infinity, NaN, '99']) {
          expect(() => parseBackup({ ...createInitialData(), preparation: { ...prep, exams: [{ ...exam, scores: { ...exam.scores, [f.id]: value } }] } })).toThrow()
        }
      }
      expect(parsePreparation(prep)).toEqual(prep)
    }
  })

  it('summarizes only filled scores, TDN choices, and explicit percentiles, never fabricating GRE totals or validity', () => {
    expect(examScoreEntries(sitting())).toEqual([])
    expect(examScoreEntries({ ...sitting(), scores: { total: 0, listening: null } })).toEqual([{ id: 'total', label: '总分', value: '0 / 9' }])
    expect(examScoreEntries({ ...sitting('testdaf-paper'), scores: { reading: 0, listening: 3 } }).map(e => e.value)).toEqual(['TDN5', '低于TDN3'])
    const gre = { ...sitting('gre'), scores: { verbal: 162, quant: 168, writing: 4.5, 'total-percentile': 97.25 } }
    expect(examScoreEntries(gre)).toContainEqual({ id: 'vq-sum', label: 'V+Q参考合计（写作单列）', value: '330 / 340' })
    expect(examScoreEntries(gre)).toContainEqual({ id: 'total-percentile', label: 'V+Q总分百分位（参考，非官方）', value: '97.25%' })
    expect(examScoreEntries({ ...sitting('gre'), scores: { verbal: 162 } }).some(e => e.id === 'vq-sum')).toBe(false)
    const rankOnly = { ...sitting('gmat-focus'), scores: { 'total-percentile': 99 } }
    expect(examValidity(rankOnly, '2026-10-31').state).toBe('pending')
    expect(examScoreEntries(rankOnly)).toEqual([{ id: 'total-percentile', label: '总分百分位排名', value: '99%' }])
  })

  it('handles leap-day anniversaries, expiration/90-day boundaries, permanent diplomas, future/pending and TOPIK result-date validity', () => {
    const exam = { ...sitting(), scores: { total: 7 } }
    expect(examValidity(exam, '2025-11-30')).toEqual({ state: 'soon', expires: '2026-02-28', days: 90 })
    expect(examValidity(exam, '2026-02-28').state).toBe('soon')
    expect(examValidity(exam, '2026-03-01').state).toBe('expired')
    expect(examValidity({ ...exam, date: '2027-01-01' }, '2026-10-30').state).toBe('scheduled')
    expect(examValidity(sitting(), '2026-10-30').state).toBe('pending')
    for (const id of ['jlpt-N5', 'testdaf-paper', 'french-C2', 'dele-C2']) {
      const field = EXAM_VARIANTS.find(v => v.id === id)!.fields[0]
      expect(examValidity({ ...sitting(id), scores: { [field.id]: field.min } }, '2030-01-01').state).toBe('indefinite')
    }
    const topik = { ...sitting('topik-2-ibt'), scores: { total: 500 } }
    expect(examValidity(topik, '2026-03-01').state).toBe('undated')
    expect(examValidity({ ...topik, resultDate: '2024-04-01' }, '2026-03-01')).toMatchObject({ state: 'soon', expires: '2026-04-01' })
  })

  it('upgrades legacy selections once, preserves explicit current selections and redacts notes independently from preparation', () => {
    expect(upgradeHiddenFields(['school'], undefined)).toEqual(SENSITIVE_FIELDS)
    expect(upgradeHiddenFields([], DETAIL_POLICY_VERSION)).toEqual([])
    expect(() => upgradeHiddenFields(['unknown'], undefined)).toThrow()
    expect(() => upgradeHiddenFields([], 999)).toThrow()
    const data = createInitialData(); data.programs[0].stages.ps.note = 'private-stage-note'
    data.preparation = { ...emptyPreparation(), selectedExams: ['gmat-focus'], exams: [{ ...sitting('gmat-focus'), scores: { total: 705, 'total-percentile': 99.87, 'di-percentile': 98.76 } }], items: { passport: { status: 'ready', date: '', note: 'private-material-note' } } }
    const before = structuredClone(data), notesHidden = restrictedDetail(data, ['notes'])
    expect(JSON.stringify(notesHidden)).not.toContain('private-')
    expect(notesHidden.preparation!.exams).toHaveLength(1)
    expect(notesHidden.preparation!.exams[0].scores).toEqual(data.preparation.exams[0].scores)
    expect(JSON.stringify(restrictedDetail(data, ['preparation']))).not.toContain('99.87')
    expect(restrictedDetail(data, ['preparation'])).not.toHaveProperty('preparation')
    expect(restrictedDetail(data, ['preparation']).programs[0].stages.ps.note).toBe('private-stage-note')
    expect(data).toEqual(before)
    expect(() => parseSnapshot({ data, revision: 'isolated', detailVisibility: { restricted: true, hiddenFields: ['notes'] } })).toThrow()
    expect(() => parseSnapshot({ data, revision: 'isolated', detailVisibility: { restricted: true, hiddenFields: ['preparation'] } })).toThrow()
    expect(parseSnapshot({ data: notesHidden, revision: 'isolated', detailVisibility: { restricted: true, hiddenFields: ['notes'] } }).data).toEqual(notesHidden)
  })
})
