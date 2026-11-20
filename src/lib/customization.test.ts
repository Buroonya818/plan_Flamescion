import { describe, expect, it } from 'vitest'
import { STAGE_KEYS } from '../types'
import { GLOBAL_TASKS } from '../data/stages'
import { PROGRAMS } from '../data/programs'
import { clearApplicationProgress, createInitialData, createProgram, furthestStage, parseBackup, progressError, sortPrograms, statusCounts, tasksFor } from './domain'
import { configFor, defaultCustomization, extended, globalComplete } from './customization'

const custom = { value: 'custom-test', label: '自定义原文', tone: 'purple' as const, color: '#123456', advances: true, complete: false }
describe('v2 configurable archives', () => {
  it('upgrades without changing seeds, stages, money, dates or timestamps', () => {
    const old = createInitialData('custom')
    old.programs[0].stages.admission = { ...old.programs[0].stages.admission, status: 'Offer', date: '2027-01-02', offerDate: '2026-10-20', note: '私有原文' }
    old.programs[0].stages.fee.money!.actual = 12.34
    old.updatedAt = old.programs[0].updatedAt = '2026-10-20T00:00:00.000Z'
    old.pinnedIds = ['program-001']
    const next = parseBackup(extended(old))
    expect(next.programs).toEqual(old.programs)
    expect(next.updatedAt).toEqual(old.updatedAt)
    expect(next.pinnedIds).toEqual(old.pinnedIds)
    expect(configFor(next)).toEqual(defaultCustomization())
    expect(parseBackup(JSON.parse(JSON.stringify(next)))).toEqual(next)
  })
  it('supports additions, removal and zero programs without resurrecting seeds', () => {
    const data = extended(createInitialData())
    data.programs = [createProgram({ ...PROGRAMS[0], id: 'custom-program', serial: 24, school: '新院校' })]
    expect(parseBackup(data).programs).toEqual(data.programs)
    data.programs = []
    expect(parseBackup(data).programs).toEqual([])
    expect(clearApplicationProgress(data).programs).toEqual([])
    expect(sortPrograms([], 'progress')).toEqual([])
  })
  it('clear retains the actual collection, tags and pins, resetting all stages and globals', () => {
    const data = extended(createInitialData())
    data.programs = data.programs.slice(1)
    data.programs[0].stages.ps.status = '材料已备全'
    data.pinnedIds = [data.programs[0].id]
    data.customization!.globals.visa.push(custom)
    data.globals.visa = custom.value
    const clear = clearApplicationProgress(data)
    expect(clear.programs).toHaveLength(21)
    expect(clear.customization).toEqual(data.customization)
    expect(clear.pinnedIds).toEqual(data.pinnedIds)
    expect(clear.programs[0].stages.ps.status).toBeNull()
    expect(clear.globals.visa).toBe(false)
    expect(() => parseBackup(clear)).not.toThrow()
  })
  it.each(STAGE_KEYS.filter(stage => stage !== 'admission'))('%s recognizes custom status, color, completion and advancement', stage => {
    const data = extended(createInitialData())
    data.customization!.stages[stage].push({ ...custom })
    data.programs[0].stages[stage].status = custom.value
    data.programs[0].stages[stage].date = '2027-01-01'
    expect(progressError(stage, data.programs[0].stages[stage], data.customization)).toBeNull()
    expect(parseBackup(data).programs[0].stages[stage].status).toBe(custom.value)
    expect(tasksFor(data.programs, data.customization)).toHaveLength(1)
    expect(furthestStage(data.programs[0], data.customization)).toBe(STAGE_KEYS.indexOf(stage) + 1)
    expect(statusCounts(data.programs, stage, data.customization).get(custom.value)).toBe(1)
    expect(sortPrograms(data.programs, 'progress', [], data.customization)[0].id).toBe('program-001')
    data.customization!.stages[stage].at(-1)!.complete = true
    expect(tasksFor(data.programs, data.customization)).toHaveLength(0)
  })
  it('keeps custom admission labels and colors as follow-ups without treating their legacy flags as the main status', () => {
    const data = extended(createInitialData())
    const option = { ...custom, color: '#123456', advances: true, complete: true }
    data.customization!.stages.admission.push(option)
    const legacy = data.programs[0].stages.admission
    legacy.status = option.value; legacy.date = '2027-01-01'
    const next = parseBackup(data)
    expect(next.programs[0].stages.admission).toMatchObject({ status: '等待中', admissionEvents: [{ kind: option.value, date: legacy.date }] })
    expect(next.customization!.stages.admission.at(-1)).toEqual(option)
    expect(statusCounts(next.programs, 'admission', next.customization).get('等待中')).toBe(1)
    expect(statusCounts(next.programs, 'admission', next.customization).has(option.value)).toBe(false)
    expect(tasksFor(next.programs, next.customization)).toHaveLength(1)
  })
  it.each(GLOBAL_TASKS)('$key global completion uses semantics rather than string truthiness', ({ key }) => {
    const data = extended(createInitialData())
    data.customization!.globals[key].push({ ...custom })
    data.globals[key] = custom.value
    expect(globalComplete(data, key)).toBe(false)
    expect(parseBackup(data).globals[key]).toBe(custom.value)
    data.customization!.globals[key].at(-1)!.complete = true
    expect(globalComplete(data, key)).toBe(true)
  })
  it('new tags remain independently bound and sort after built-ins in creation order', () => {
    const data = extended(createInitialData())
    data.customization!.priority.push({ id: 'custom-z', label: '优先度', color: '#ABCDEF' }, { id: 'custom-a', label: '优先度二', color: '#000000' })
    data.programs[0].priority = 'custom-z'; data.programs[1].priority = 'custom-a'
    expect(sortPrograms(data.programs, 'priority', [], data.customization).slice(-2).map(p => p.id)).toEqual(['program-001', 'program-002'])
    data.customization!.priority.at(-2)!.label = '改名不改绑定'
    expect(parseBackup(data).programs[0].priority).toBe('custom-z')
  })
  it.each(['duplicate ID', 'duplicate serial', 'missing tag', 'unsafe URL', 'invalid color', 'missing built-in', 'changed semantics', 'unknown status', 'unknown global', 'stale pin', 'unknown version'])('rejects %s atomically', kind => {
    const data = extended(createInitialData())
    const unchanged = JSON.stringify(data)
    if (kind === 'duplicate ID') data.programs[1].id = data.programs[0].id
    if (kind === 'duplicate serial') data.programs[1].serial = data.programs[0].serial
    if (kind === 'missing tag') data.programs[0].priority = 'unknown'
    if (kind === 'unsafe URL') data.programs[0].url = 'javascript:alert(1)'
    if (kind === 'invalid color') data.customization!.priority[0].color = 'url(unsafe)'
    if (kind === 'missing built-in') data.customization!.stages.ps.shift()
    if (kind === 'changed semantics') data.customization!.stages.ps[0].complete = true
    if (kind === 'unknown status') data.programs[0].stages.ps.status = 'custom-unknown'
    if (kind === 'unknown global') data.globals.visa = 'custom-unknown'
    if (kind === 'stale pin') data.pinnedIds = ['unknown']
    if (kind === 'unknown version') (data as unknown as { schemaVersion: number }).schemaVersion = 3
    const invalid = JSON.stringify(data)
    expect(() => parseBackup(data)).toThrow()
    expect(JSON.stringify(data)).toBe(invalid)
    expect(parseBackup(JSON.parse(unchanged)).programs).toHaveLength(22)
  })
})
