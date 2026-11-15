import { describe, expect, it } from 'vitest'
import { createInitialData } from './domain'
import { extended } from './customization'
import { accountUsage, exceedsAccountCapacity } from './accountCapacity'
import { selectWaiting, waitingCandidates } from './waiting'

describe('2.6.0 waiting candidates and account capacity', () => {
  it('excludes every existing timer including undated/rejected/Offer, restores only explicitly deleted timers and never mutates data', () => {
    let data = createInitialData()
    data = selectWaiting(data, 'program-001', 'application')
    data = selectWaiting(data, 'program-002', 'fee')
    data.programs[0].stages.admission.status = '拒信'
    data.programs[1].stages.admission.status = 'Offer'
    const before = structuredClone(data)
    expect(waitingCandidates(data).map(p => p.id)).not.toContain('program-001')
    expect(waitingCandidates(data).map(p => p.id)).not.toContain('program-002')
    expect(waitingCandidates(data)).toHaveLength(20)
    expect(data).toEqual(before)
    const deleted = selectWaiting(data, 'program-001', null)
    expect(waitingCandidates(deleted).map(p => p.id)).toContain('program-001')
    expect(deleted.programs).toHaveLength(data.programs.length)
    expect(deleted.programs[0].stages).toEqual(data.programs[0].stages)
  })
  it('counts empty schools plus implicit school identities and does not impose new limits on old accounts', () => {
    const data = extended(createInitialData()); data.programs = data.programs.slice(0, 1)
    data.schools = Array.from({ length: 5 }, (_, i) => ({ name: `Extra ${i}`, code: `E${i}` }))
    expect(accountUsage(data)).toEqual({ schools: 6, programs: 1 })
    expect(exceedsAccountCapacity(data, 'limited')).toBe(true)
    expect(exceedsAccountCapacity(data)).toBe(false)
    data.schools.pop()
    expect(exceedsAccountCapacity(data, 'limited')).toBe(false)
    expect(exceedsAccountCapacity(createInitialData(), 'unlimited')).toBe(false)
  })
})
