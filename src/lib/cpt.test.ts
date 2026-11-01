import { describe, expect, it } from 'vitest'
import { effectiveCpt } from './cpt'
import snapshot from '../../scripts/data/cpt-community-reference.json'
import mapping from '../../scripts/data/university-cpt-mapping.json'
import { UNIVERSITIES } from '../data/universities'

const now = Date.parse('2026-11-01T12:00:00Z')
const post = (color: string | null, days = 0, parent_id: string | null = null) => ({ id: `${color}-${days}-${parent_id}`, color, parent_id, created_at: new Date(now - days * 864e5).toISOString() })
describe('cptmap community status snapshot', () => {
  it('uses seven-day decay rather than simple counts and ignores replies, likes and unclassified reports', () => {
    const result = effectiveCpt('normal', [post('normal', 0), post('suspend', 21), post('suspend', 22), post('suspend', 23), post('suspend', 0, 'reply'), post(null)], now)
    expect(result.status).toBe('normal')
    expect(result.votes).toEqual({ normal: 1, review: 0, suspend: 3 })
    expect(result.weightedVotes.normal).toBe(1)
    expect(result.weightedVotes.suspend).toBeLessThan(1)
    expect(effectiveCpt('normal', [post('normal', 7)], now).weightedVotes.normal).toBe(.5)
  })
  it('prefers severity on ties, clamps future dates and uses initial status only without valid top-level votes', () => {
    expect(effectiveCpt('normal', [post('normal'), post('review')], now).status).toBe('review')
    expect(effectiveCpt('normal', [post('review'), post('suspend')], now).status).toBe('suspend')
    expect(effectiveCpt('suspend', [post('normal', -20)], now).weightedVotes.normal).toBe(1)
    expect(effectiveCpt('review', [post('suspend', 0, 'reply'), post(null)], now)).toMatchObject({ status: 'review', basis: 'initial' })
    expect(() => effectiveCpt('normal', [{ ...post('review'), created_at: 'invalid' }], now)).toThrow()
  })
  it('reproduces every bundled status from dated minimal reports, with one-to-one source identities and explicit missing institutions', () => {
    expect(snapshot.window).toMatchObject({ limit: 1000, loaded: 593 })
    expect(new Set(Object.values(mapping.matches)).size).toBe(66)
    expect(snapshot.records).toHaveLength(66)
    expect(snapshot.uncovered).toHaveLength(9)
    for (const row of snapshot.records) {
      expect(mapping.matches[row.id as keyof typeof mapping.matches]).toBe(row.nameEn)
      const result = effectiveCpt(row.initialStatus as 'normal' | 'review' | 'suspend', row.reports, Date.parse(snapshot.collectedAt))
      expect(row).toMatchObject(result)
      expect(UNIVERSITIES.find(u => u.id === row.id)?.cpt).toMatchObject({ status: result.status, nameEn: row.nameEn, votes: result.votes, basis: result.basis })
    }
    const princeton = snapshot.records.find(r => r.nameEn === 'Princeton University')!
    expect(princeton).toMatchObject({ initialStatus: 'normal', status: 'suspend', basis: 'community', votes: { normal: 2, review: 0, suspend: 4 } })
    expect(JSON.stringify(snapshot)).not.toMatch(/SUPABASE_KEY|apikey|Bearer |author_name|author_emoji/)
  })
})
