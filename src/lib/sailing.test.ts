import { describe, expect, it } from 'vitest'
import { createInitialData } from './domain'
import { restrictedDetail } from './detailAccess'
import { UNIVERSITIES } from '../data/universities'
import { globePoint, readSailingOrigin, rememberSailingOrigin, SAILING_COLORS, SAILING_ORIGIN_KEY, sailingArc, sailingDistance, sailingRoutes, sailingUniversity } from './sailing'

describe('sailing privacy, preferences and geometry', () => {
  const location = { id: 'gbr-imperialcollegelondon', latitude: 51.498308, longitude: -.176882, place: 'London', source: 'https://www.wikidata.org/wiki/Q189022' }
  it('draws only actual Offers in green or all plans in blue, deduplicates universities and never mutates the archive', () => {
    const data = createInitialData(), before = structuredClone(data)
    const imperial = data.programs.filter(p => p.school === '帝国理工学院')
    expect(imperial.length).toBeGreaterThan(1)
    imperial[0].stages.admission.status = 'Offer'
    const original = structuredClone(data)
    const offers = sailingRoutes(data, 'offers', UNIVERSITIES, [location]), plans = sailingRoutes(data, 'plans', UNIVERSITIES, [location])
    expect(offers.routes).toHaveLength(1); expect(offers.routes[0].programs).toBe(1)
    expect(plans.routes).toHaveLength(1); expect(plans.routes[0].programs).toBe(imperial.length)
    expect(offers.unavailable).toEqual([]); expect(plans.unavailable.length).toBeGreaterThan(0)
    expect(SAILING_COLORS).toEqual({ offers: '#16834a', plans: '#2772d8' })
    expect(data).toEqual(original); expect(data.updatedAt).toBe(before.updatedAt)
    data.programs[16].stages.admission.status = '拒信'
    expect(sailingRoutes(data, 'offers', UNIVERSITIES, [location]).routes).toEqual([])
  })
  it('never restores hidden names, borrows parent campuses, fuzzily guesses an institution or uses an invalid coordinate', () => {
    const data = createInitialData()
    expect(sailingUniversity('帝国理工学院', undefined, UNIVERSITIES)?.id).toBe(location.id)
    expect(sailingUniversity('帝国理工学院', [{ name: '帝国理工学院', code: 'x', knowledgeId: 'not-a-real-school' }], UNIVERSITIES)).toBeUndefined()
    expect(sailingUniversity('Monash MY', undefined, UNIVERSITIES)).toBeUndefined()
    expect(sailingUniversity('—', [{ name: '—', code: 'x', knowledgeId: location.id }], UNIVERSITIES)).toBeUndefined()
    expect(sailingUniversity('constructor', undefined, UNIVERSITIES)).toBeUndefined()
    expect(sailingRoutes(restrictedDetail(data, ['school']), 'plans', UNIVERSITIES, [location])).toEqual({ routes: [], unavailable: [] })
    expect(sailingRoutes(data, 'plans', UNIVERSITIES, [location], true)).toEqual({ routes: [], unavailable: [] })
    expect(sailingRoutes(data, 'plans', UNIVERSITIES, [{ ...location, latitude: NaN }]).routes).toEqual([])
    expect(sailingRoutes(data, 'plans', UNIVERSITIES, [{ ...location, longitude: 181 }]).routes).toEqual([])
  })
  it('remembers only a validated city ID locally, rejects stale, corrupted and injected preferences and tolerates unavailable storage', () => {
    const records = new Map<string, string>(), cityIds = new Set(['1816670', '1880252'])
    const storage = { getItem: (key: string) => records.get(key) ?? null, setItem: (key: string, value: string) => { records.set(key, value) } }
    expect(readSailingOrigin(storage, cityIds)).toBeNull()
    expect(rememberSailingOrigin(storage, '1816670', cityIds)).toBe(true)
    expect([...records.keys()]).toEqual([SAILING_ORIGIN_KEY])
    expect(JSON.parse(records.get(SAILING_ORIGIN_KEY)!)).toEqual({ version: 1, cityId: '1816670' })
    expect(readSailingOrigin(storage, cityIds)).toBe('1816670')
    expect(rememberSailingOrigin(storage, 'https://untrusted.example', cityIds)).toBe(false)
    for (const raw of ['null', '[]', '{', '{"version":2,"cityId":"1816670"}', '{"version":1,"cityId":"unknown"}', '{"version":1,"cityId":"1816670","latitude":1}', 'x'.repeat(129)]) {
      records.set(SAILING_ORIGIN_KEY, raw); expect(readSailingOrigin(storage, cityIds)).toBeNull(); expect(records.get(SAILING_ORIGIN_KEY)).toBe(raw)
    }
    expect(readSailingOrigin({ getItem() { throw new Error('Denied') } }, cityIds)).toBeNull()
    expect(rememberSailingOrigin({ setItem() { throw new Error('Full') } }, '1816670', cityIds)).toBe(false)
  })
  it('extends arcs from the origin toward exact destination coordinates across seams, same-city, polar and antipodal cases', () => {
    for (const [a, b] of [[{ latitude: 39.9, longitude: 116.4 }, location], [{ latitude: 0, longitude: 179.9 }, { latitude: 0, longitude: -179.9 }], [{ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 180 }], [{ latitude: 90, longitude: 0 }, { latitude: -90, longitude: 0 }], [location, location]]) {
      const points = sailingArc(a, b)
      expect(points).toHaveLength(97)
      expect(points[0]).toEqual(globePoint(a, 1.006)); expect(points.at(-1)).toEqual(globePoint(b, 1.006))
      expect(points.flat().every(Number.isFinite)).toBe(true)
      expect(points.every(p => Math.hypot(...p) >= 1.00599 && Math.hypot(...p) <= 1.527)).toBe(true)
      expect(Math.hypot(...points[48])).toBeGreaterThan(1.01)
      expect(sailingDistance(a, b)).toBeGreaterThanOrEqual(0)
    }
    expect(sailingDistance(location, location)).toBeLessThan(.001)
    expect(() => sailingArc(location, location, 0)).toThrow()
    expect(() => globePoint({ latitude: 91, longitude: 0 })).toThrow()
  })
})
