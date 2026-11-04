import { describe, expect, it } from 'vitest'
import { chooseFinalProgram, decisionPrograms, finalProgram, reconcileFinalDecision } from './finalDecision'
import { clearApplicationProgress, createInitialData, parseBackup, updateProgress } from './domain'
import { restrictedDetail } from './detailAccess'
import { parseSnapshot } from './cloud'
import { serverStamped } from '../../server/handler'
import { selectWaiting, waitingAppearance, waitingPrograms, waitingResult } from './waiting'

function offers() {
  const data = createInitialData()
  for (const p of data.programs.slice(0, 3)) p.stages.admission.status = 'Offer'
  return data
}
describe('final decision archive and results', () => {
  it('keeps true Offers independent of timers, orders with a pinned final choice and abandoned entries at bottom', () => {
    const data = offers(), [a, b, c] = data.programs
    data.finalDecision = { order: [c.id, b.id, a.id], abandoned: [c.id] }
    expect(decisionPrograms(data).map(p => p.id)).toEqual([b.id, a.id, c.id])
    const chosen = chooseFinalProgram(data, a.id)
    expect(finalProgram(chosen)?.id).toBe(a.id)
    expect(decisionPrograms(chosen).map(p => p.id)).toEqual([a.id, b.id, c.id])
    expect(() => chooseFinalProgram(data, c.id)).toThrow()
    expect(() => chooseFinalProgram(data, data.programs[3].id)).toThrow()
    expect(chooseFinalProgram(chosen, a.id)).toBe(chosen)
    expect(parseBackup(chosen)).toEqual(chosen)
    expect(chosen.programs).toBe(data.programs)
    expect(chooseFinalProgram(chosen, null).finalDecision).toEqual(data.finalDecision)
  })
  it('strictly rejects foreign, stale, duplicated, malformed and abandoned final references atomically', () => {
    const data = offers(), id = data.programs[0].id, absent = data.programs[3].id
    for (const finalDecision of [null, [], {}, { order: [], abandoned: [], selectedId: absent }, { order: [id, id], abandoned: [] }, { order: [], abandoned: [id], selectedId: id }, { order: [], abandoned: ['foreign'] }, { order: [], abandoned: [], selectedId: null }, { order: [], abandoned: [], extra: true }]) expect(() => parseBackup({ ...data, finalDecision })).toThrow()
    expect(parseBackup(data)).not.toHaveProperty('finalDecision')
  })
  it('remaps every reference and exposes only a separate final-card identity', () => {
    const data = chooseFinalProgram(offers(), 'program-001')
    data.finalDecision!.order = ['program-002', 'program-001']; data.finalDecision!.abandoned = ['program-002']
    const projected = restrictedDetail(data, ['school', 'program'])
    expect(projected.finalDecision).toEqual({ selectedId: 'visible-1', order: ['visible-2', 'visible-1'], abandoned: ['visible-2'] })
    expect(finalProgram(projected)).toMatchObject({ school: '—', nameZh: '—', url: '' })
    expect(projected.finalIdentity).toMatchObject({ programId: 'visible-1', school: data.programs[0].school, nameZh: data.programs[0].nameZh })
    expect(() => parseBackup(projected)).toThrow('私人存档')
    expect(parseSnapshot({ data: projected, revision: 'r', detailVisibility: { restricted: true, hiddenFields: ['school', 'program'] } }).data).toEqual(projected)
    expect(JSON.stringify(projected)).not.toContain('program-001')
  })
  it('uses authoritative timestamps only for choice/revocation, and cleans choices on real result edits/deletion/clear', () => {
    const data = offers(), now = Date.parse('2026-11-04T03:00:00.000Z')
    const preferences = { ...data, finalDecision: { order: ['program-002'], abandoned: ['program-003'] } }
    expect(serverStamped(data, preferences, now).updatedAt).toBe(data.updatedAt)
    const chosen = serverStamped(preferences, chooseFinalProgram(preferences, 'program-001'), now)
    expect(chosen.updatedAt).toBe(new Date(now).toISOString())
    expect(chosen.programs.map(p => p.updatedAt)).toEqual(data.programs.map(p => p.updatedAt))
    expect(serverStamped(chosen, chooseFinalProgram(chosen, null), now + 1000).updatedAt).toBe(new Date(now + 1000).toISOString())
    expect(updateProgress(chosen, 'program-001', 'admission', { ...chosen.programs[0].stages.admission, status: '拒信' }).finalDecision?.selectedId).toBeUndefined()
    expect(reconcileFinalDecision({ ...chosen, programs: chosen.programs.slice(1) }).finalDecision?.selectedId).toBeUndefined()
    expect(clearApplicationProgress(chosen).finalDecision).toBeUndefined()
  })
  it('retains rejection cards, freezes against the server day, keeps them last and resumes if withdrawn', () => {
    let data = createInitialData()
    data.programs[0].stages.application.date = '2026-09-01'
    data = selectWaiting(data, 'program-001', 'application')
    data = selectWaiting(data, 'program-002', 'application')
    const input = structuredClone(data); input.programs[0].stages.admission.status = '拒信'
    const saved = serverStamped(data, input, Date.parse('2026-11-04T12:00:00.000Z'))
    expect(waitingResult(saved.programs[0], '2027-01-01')).toMatchObject({ rejected: true, days: 64, end: '2026-11-04', recorded: true })
    expect(waitingPrograms({ ...saved, waitingOrder: ['program-001', 'program-002'] }).map(p => p.id)).toEqual(['program-002', 'program-001'])
    expect(parseBackup(saved)).toEqual(saved)
    const changedSource = updateProgress(saved, 'program-001', 'application', { ...saved.programs[0].stages.application, date: '2026-10-01' })
    expect(waitingResult(changedSource.programs[0])?.days).toBe(64)
    const resumed = updateProgress(saved, 'program-001', 'admission', { ...saved.programs[0].stages.admission, status: '等待中' })
    expect(resumed.programs[0].waiting?.frozen).toBeUndefined()
    const legacy = structuredClone(saved); delete legacy.programs[0].waiting!.frozen
    expect(waitingResult(parseBackup(legacy).programs[0])?.issue).toBe('拒信结束日期未记录')
    expect(waitingAppearance(saved.programs[0])).toMatchObject({ rejected: true, background: '#d3d7dd' })
  })
  it('defaults to the exact school theme without writing a colour and preserves explicit colours and gray starts', () => {
    const data = selectWaiting(createInitialData(), 'program-001', 'application'), p = data.programs[0]
    p.stages.application.date = '2026-09-01'
    const theme = { background: '#eee1ff' }
    expect(waitingAppearance(p, '2026-11-04', theme).background).toBe(theme.background)
    expect(p.waiting).not.toHaveProperty('color')
    p.waiting!.color = 'mint'
    expect(waitingAppearance(p, '2026-11-04', theme).background).toBe('#e1f1cc')
    expect(waitingAppearance(p, '2026-08-01', theme).background).toBe('#edf0f3')
  })
})
