import { describe, expect, it } from 'vitest'
import { createInitialData, parseBackup } from './domain'
import { extended } from './customization'
import { configureSchool, programGroups, schoolsFor } from './programConfiguration'
import { serverStamped } from '../../server/handler'
import { restrictedDetail } from './detailAccess'
import { moveWaiting, selectWaiting, waitingPrograms } from './waiting'

describe('school and program configuration', () => {
  it('keeping an unchanged school is a no-op, including legacy archives without a catalog', () => {
    const legacy = extended(createInitialData()), school = schoolsFor(legacy)[0]
    expect(configureSchool(legacy, school.name, school)).toBe(legacy)
    const withCatalog = configureSchool(legacy, null, { name: 'empty', code: 'EMPTY' })
    expect(configureSchool(withCatalog, 'empty', { name: 'empty', code: 'EMPTY' })).toBe(withCatalog)
    const inconsistent = structuredClone(legacy); inconsistent.programs[0].schoolCode = 'OLD'
    const repaired = configureSchool(inconsistent, school.name, school)
    expect(repaired).not.toBe(inconsistent)
    expect(parseBackup(repaired)).toEqual(repaired)
  })
  it('renames every related program but preserves IDs, progress and unrelated schools', () => {
    const before = extended(createInitialData())
    const school = before.programs[0].school
    const next = configureSchool(before, school, { name: 'renamed school', code: 'RENAMED' })
    expect(parseBackup(next)).toEqual(next)
    before.programs.forEach((p, i) => {
      expect(next.programs[i].stages).toEqual(p.stages)
      expect(next.programs[i].id).toBe(p.id)
      if (p.school === school) expect(next.programs[i]).toMatchObject({ school: 'renamed school', schoolCode: 'RENAMED' })
      else expect(next.programs[i]).toEqual(p)
    })
    expect(before.schools).toBeUndefined()
  })
  it('persists empty schools and rejects duplicate or blank names', () => {
    const data = extended(createInitialData())
    const next = configureSchool(data, null, { name: 'empty school', code: 'EMPTY' })
    expect(schoolsFor(parseBackup(next)).at(-1)).toEqual({ name: 'empty school', code: 'EMPTY' })
    expect(() => configureSchool(next, null, { name: 'empty school', code: 'X' })).toThrow()
    expect(() => configureSchool(next, null, { name: ' ', code: 'X' })).toThrow()
    expect(() => configureSchool(next, null, { name: 'new', code: '' })).toThrow()
  })
  it('keeps a university with serials 11,12,13,20 together before the next group at 14', () => {
    const data = extended(createInitialData()); data.programs = data.programs.slice(0, 5)
    ;[20, 12, 14, 11, 13].forEach((serial, i) => { data.programs[i].serial = serial; data.programs[i].school = i === 2 ? 'B' : 'A'; data.programs[i].schoolCode = i === 2 ? 'B' : 'A' })
    const groups = programGroups(data)
    expect(groups.map(g => g.school.name)).toEqual(['A', 'B'])
    expect(groups.flatMap(g => g.programs.map(p => p.serial))).toEqual([11, 12, 13, 20, 14])
    expect(data.programs.map(p => p.serial)).toEqual([20, 12, 14, 11, 13])
  })
  it('rejects malformed catalogs and inconsistent references atomically', () => {
    const data = configureSchool(extended(createInitialData()), null, { name: 'extra', code: 'EX' })
    for (const schools of [null, {}, [{ name: 'x', code: '' }], [{ name: 'x', code: 'X' }, { name: 'x', code: 'Y' }], []]) expect(() => parseBackup({ ...data, schools })).toThrow()
    const bad = structuredClone(data); bad.programs[0].schoolCode = 'inconsistent'
    expect(() => parseBackup(bad)).toThrow()
    expect(parseBackup(data)).toEqual(data)
  })
})

describe('independent waiting order', () => {
  const tracked = () => { let data = extended(createInitialData()); for (const p of data.programs.slice(0, 3)) data = selectWaiting(data, p.id, 'application'); return data }
  it('moves in both directions, appends new trackers and preserves table and business timestamps', () => {
    const data = tracked(), ids = data.programs.slice(0, 3).map(p => p.id)
    expect(moveWaiting(ids, ids[0], ids[2])).toEqual([ids[1], ids[2], ids[0]])
    expect(moveWaiting(ids, ids[2], ids[0])).toEqual([ids[2], ids[0], ids[1]])
    const next = { ...data, waitingOrder: [ids[2], ids[0]] }
    expect(waitingPrograms(next).map(p => p.id)).toEqual([ids[2], ids[0], ids[1]])
    expect(parseBackup(next)).toEqual(next)
    expect(serverStamped(data, next, Date.parse('2026-10-28T00:00:00.000Z'))).toEqual(next)
    expect(next.programs).toBe(data.programs)
  })
  it('rejects unknown/duplicate IDs, remaps private IDs and hides empty-school names', () => {
    const data = configureSchool(tracked(), null, { name: 'private-empty-school', code: 'PRIVATE' })
    const id = data.programs[0].id
    for (const waitingOrder of [null, {}, ['unknown'], [id, id]]) expect(() => parseBackup({ ...data, waitingOrder })).toThrow()
    data.waitingOrder = [id]
    const projected = restrictedDetail(data, ['school'])
    expect(projected.waitingOrder).toEqual(['visible-1'])
    expect(JSON.stringify(projected)).not.toContain('private-empty-school')
    expect(parseBackup(projected)).toEqual(projected)
  })
  it('deletes only the chosen timer and removes its saved position', () => {
    const data = tracked(); data.waitingOrder = data.programs.slice(0, 3).map(p => p.id)
    const next = selectWaiting(data, data.programs[0].id, null)
    expect(next.programs[0].waiting).toBeUndefined()
    expect(next.programs[0].stages).toEqual(data.programs[0].stages)
    expect(next.programs).toHaveLength(data.programs.length)
    expect(next.waitingOrder).toEqual(data.waitingOrder.slice(1))
    expect(next.programs[1]).toBe(data.programs[1])
  })
})
