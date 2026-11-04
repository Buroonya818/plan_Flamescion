import { describe, expect, it } from 'vitest'
import { DIFFICULTY_COLORS, PROGRAMS } from '../data/programs'
import { contrast, defaultCustomization, extended } from './customization'
import { createInitialData, parseBackup, sortPrograms } from './domain'
import { waitingPrograms } from './waiting'
import { restrictedDetail, SENSITIVE_FIELDS } from './detailAccess'
import { chooseFinalProgram } from './finalDecision'
import { parseSnapshot } from './cloud'
import { serverStamped } from '../../server/handler'

describe('2.5.1 lottery difficulty', () => {
  it('adds A0 before A1 with a distinct readable midnight blue without changing original programs', () => {
    const config = defaultCustomization()
    expect(config.difficulty[0]).toEqual({ id: 'A0', label: 'A0 彩票', color: '#26365F' })
    expect(config.difficulty[1].id).toBe('A1'); expect(contrast(DIFFICULTY_COLORS.A0)).toBe('#FFFFFF')
    expect(Object.values(DIFFICULTY_COLORS).filter(color => color === DIFFICULTY_COLORS.A0)).toHaveLength(1)
    expect(PROGRAMS).toHaveLength(22); expect(PROGRAMS.some(p => p.difficultyCode === 'A0')).toBe(false)
    const data = extended(createInitialData())
    data.programs[0].difficultyCode = 'A0'; data.programs[0].difficulty = 'A0 彩票'
    expect(parseBackup(data)).toEqual(data)
    expect(sortPrograms(data.programs, 'difficulty', [], data.customization)[0].id).toBe(data.programs[0].id)
  })
  it('validates complete old catalogs before adding A0, preserves explicit colors and never writes business time on reads', () => {
    const raw = extended(createInitialData())
    raw.customization!.difficulty = raw.customization!.difficulty.filter(t => t.id !== 'A0')
    raw.customization!.difficulty.find(t => t.id === 'A1')!.color = '#123456'
    const original = JSON.stringify(raw), migrated = parseBackup(raw)
    expect(migrated.customization!.difficulty[0].id).toBe('A0')
    expect(migrated.customization!.difficulty.find(t => t.id === 'A1')!.color).toBe('#123456')
    expect(migrated.updatedAt).toBe(raw.updatedAt); expect(migrated.programs).toEqual(raw.programs)
    expect(JSON.stringify(raw)).toBe(original)
    migrated.customization!.difficulty[0] = { id: 'A0', label: 'original-custom-A0', color: '#345678' }
    expect(parseBackup(migrated).customization!.difficulty[0]).toEqual(migrated.customization!.difficulty[0])
    const corrupt = structuredClone(raw); corrupt.customization!.difficulty = corrupt.customization!.difficulty.filter(t => t.id !== 'A1')
    expect(() => parseBackup(corrupt)).toThrow()
    const invalid = structuredClone(raw); invalid.customization!.difficulty[0].color = 'bad-color'
    expect(() => parseBackup(invalid)).toThrow()
  })
})

function waitingFixture() {
  const data = extended(createInitialData())
  data.programs = data.programs.slice(0, 10)
  for (const p of data.programs) { p.waiting = { source: 'application' }; p.stages.application.date = '2026-09-01'; p.priority = 'C' }
  for (const p of data.programs.slice(0, 4)) { p.stages.admission.status = 'Offer'; p.stages.admission.offerDate = '2026-10-01' }
  data.programs[0].priority = 'B'; data.programs[1].priority = 'A'; data.programs[2].priority = 'A'
  data.programs[3].stages.admission.offerDate = '' // No invented historical Offer date.
  data.programs[4].priority = 'B'; data.programs[5].priority = 'A'; data.programs[6].priority = 'A'
  data.programs[7].stages.application.date = ''
  data.programs[8].stages.application.date = '2027-01-01'
  data.programs[9].stages.admission.status = '拒信'
  data.waitingOrder = data.programs.map(p => p.id).reverse()
  return parseBackup(data)
}
const serials = (data: ReturnType<typeof waitingFixture>, mode: 'custom' | 'serial' | 'duration' | 'offer') => waitingPrograms(data, data.waitingOrder, mode, '2026-11-04').map(p => p.serial)
describe('2.5.1 independent waiting sorting', () => {
  it('defaults to the saved custom order, supports serials, keeps rejections last and never mutates either order', () => {
    const data = waitingFixture(), before = JSON.stringify(data)
    expect(waitingPrograms(data).map(p => p.serial)).toEqual([9, 8, 7, 6, 5, 4, 3, 2, 1, 10])
    expect(serials(data, 'serial')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(JSON.stringify(data)).toBe(before)
    expect(serials(data, 'custom')).toEqual([9, 8, 7, 6, 5, 4, 3, 2, 1, 10])
  })
  it('sorts duration descending inside Offer and non-Offer groups, ties by priority then serial, unknowns last', () => {
    const data = waitingFixture()
    expect(serials(data, 'duration')).toEqual([2, 3, 1, 4, 6, 7, 5, 8, 9, 10])
    data.programs[0].stages.admission.offerDate = '2026-10-02'
    data.programs[4].stages.application.date = '2026-08-01'
    expect(serials(data, 'duration')).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    data.programs[0].waiting!.frozen = { start: '2026-09-02', end: '2026-10-02', recorded: false }
    data.programs[0].stages.application.date = '2020-01-01' // Frozen start, not the edited live date.
    expect(serials(data, 'duration').slice(0, 3)).toEqual([2, 3, 1])
  })
  it('sorts receipt dates ascending, uses recorded marking dates but never today for old Offers, prioritizes remaining entries', () => {
    const data = waitingFixture()
    expect(serials(data, 'offer')).toEqual([2, 3, 1, 4, 6, 7, 5, 8, 9, 10])
    data.programs[3].waiting!.frozen = { start: '2026-09-01', end: '2026-09-15', recorded: true }
    expect(serials(data, 'offer').slice(0, 4)).toEqual([4, 2, 3, 1])
    data.programs[0].stages.admission.offerDate = '2027-01-01'
    expect(serials(data, 'offer').slice(0, 4)).toEqual([4, 2, 3, 1])
    expect(serials(data, 'duration').slice(0, 4)).toEqual([2, 3, 4, 1])
  })
  it('strictly round-trips optional preferences without touching timestamps, custom order or hidden priority', () => {
    const data = waitingFixture(), sorted = { ...data, waitingSort: 'offer' as const }
    expect(parseBackup(sorted)).toMatchObject({ waitingSort: 'offer', waitingOrder: data.waitingOrder, updatedAt: data.updatedAt })
    expect(serverStamped(data, sorted, Date.parse('2026-11-04T12:00:00.000Z')).updatedAt).toBe(data.updatedAt)
    for (const waitingSort of [null, 'priority', 0, {}, []]) expect(() => parseBackup({ ...data, waitingSort })).toThrow('等待排列')
    const projected = restrictedDetail({ ...data, waitingSort: 'duration' }, ['priority'])
    expect(serials(projected, 'duration').slice(0, 4)).toEqual([1, 2, 3, 4])
    expect(projected.waitingOrder).toEqual(data.waitingOrder!.map(id => `visible-${data.programs.find(p => p.id === id)!.serial}`))
  })
})

describe('2.5.1 minimal final-card identity', () => {
  it('reveals only the selected card identity, preserves ordinary concealment, removes the exception immediately on revocation', () => {
    const data = waitingFixture(), p = data.programs[0]
    p.school = 'Private selected school'; p.nameZh = 'Final program'; p.nameEn = 'Final English'
    p.stages.ps.note = 'private-note'
    data.schools = [...new Map(data.programs.map(p => [p.school, { name: p.school, code: p.schoolCode }])).values()]
    data.schools[0] = { ...data.schools[0], nameEn: 'School English', knowledgeId: 'gbr-imperialcollegelondon', otherName: 'private-alias' }
    const chosen = chooseFinalProgram(data, p.id), before = JSON.stringify(chosen)
    const projected = restrictedDetail(chosen, [...SENSITIVE_FIELDS])
    expect(projected.finalIdentity).toEqual({ programId: 'visible-1', school: p.school, schoolNameEn: 'School English', nameZh: p.nameZh, nameEn: p.nameEn, schoolId: 'gbr-imperialcollegelondon' })
    expect(projected.programs[0]).toMatchObject({ id: 'visible-1', school: '—', nameZh: '—', nameEn: '', url: '', priority: 'E', stages: { ps: { note: '' } } })
    expect(projected.schools).toBeUndefined()
    expect(JSON.stringify(projected)).not.toMatch(/private-note|private-alias|program-001/)
    expect(JSON.stringify(chosen)).toBe(before)
    expect(parseSnapshot({ data: projected, revision: 'r', detailVisibility: { restricted: true, hiddenFields: [...SENSITIVE_FIELDS] } }).data).toEqual(projected)
    const revoked = restrictedDetail(chooseFinalProgram(chosen, null), [...SENSITIVE_FIELDS])
    expect(revoked.finalIdentity).toBeUndefined(); expect(JSON.stringify(revoked)).not.toContain(p.school)
    expect(restrictedDetail(data, []).finalIdentity).toBeUndefined()
  })
  it('rejects forged, stale, extra-field and nonpublic school identities in private backups and invalid cloud projections', () => {
    const chosen = chooseFinalProgram(waitingFixture(), 'program-001'), projected = restrictedDetail(chosen, ['school', 'program'])
    expect(() => parseBackup(projected)).toThrow('私人存档')
    expect(() => parseBackup(projected, true)).toThrow('私人存档')
    expect(() => parseSnapshot({ data: projected, revision: 'r' })).toThrow('私人存档')
    for (const finalIdentity of [{ ...projected.finalIdentity!, programId: 'visible-2' }, { ...projected.finalIdentity!, url: 'https://private.example' }, { ...projected.finalIdentity!, schoolId: 'private-id' }, null, []]) {
      expect(() => parseSnapshot({ data: { ...projected, finalIdentity }, revision: 'r', detailVisibility: { restricted: true, hiddenFields: ['school', 'program'] } } as never)).toThrow()
    }
    const revoked = structuredClone(projected); delete revoked.finalDecision!.selectedId
    expect(() => parseSnapshot({ data: revoked, revision: 'r', detailVisibility: { restricted: true, hiddenFields: ['school'] } })).toThrow()
    chosen.schools = [{ name: chosen.programs[0].school, code: chosen.programs[0].schoolCode, knowledgeId: 'private-id' }]
    expect(restrictedDetail(chosen, ['school']).finalIdentity?.schoolId).toBeNull()
  })
})
