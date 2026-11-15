import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { overviewPoint, overviewRoute } from './sailingOverview'
import { loadSailingCountry, SAILING_CITY_COUNTRIES, SAILING_CITY_IDS } from './sailingPlaceLoader'
import { SAILING_CITIES, SAILING_COUNTRIES } from './sailingPlaces'
import { schoolReferenceId } from './schoolIdentity'
import { sailingRoutes } from './sailing'
import { UNIVERSITIES } from '../data/universities'
import locations from '../data/sailingLocations.json'
import type { UniversityLocation } from './sailing'
import { createInitialData } from './domain'
import texture from '../../scripts/data/sailing-texture.json'

describe('2.6 lightweight sailing views', () => {
  it('projects both hemispheres and splits seams without jumps, including antipodes and coincident endpoints', () => {
    const origins = [{ latitude: 39.9, longitude: 116.4 }, { latitude: 0, longitude: 179.9 }, { latitude: 0, longitude: 0 }, { latitude: 90, longitude: 0 }]
    const targets = [...origins, { latitude: 0, longitude: -179.9 }, { latitude: 0, longitude: 180 }, { latitude: -90, longitude: 0 }, { latitude: 40, longitude: -100 }]
    for (const origin of origins) for (const target of targets) {
      const segments = overviewRoute(origin, target)
      expect(segments[0][0][0]).toBeCloseTo(500)
      for (const segment of segments) for (const [i, point] of segment.entries()) {
        expect(point[0]).toBeGreaterThanOrEqual(0); expect(point[0]).toBeLessThanOrEqual(1000)
        expect(point[1]).toBeGreaterThanOrEqual(0); expect(point[1]).toBeLessThanOrEqual(500)
        if (i) expect(Math.abs(point[0] - segment[i - 1][0])).toBeLessThanOrEqual(500)
      }
      const end = segments.at(-1)!.at(-1)!, expected = overviewPoint(target, origin.longitude)
      expect(end[0]).toBeCloseTo(expected[0]); expect(end[1]).toBeCloseTo(expected[1])
    }
  })
  it('country chunks exactly reconstruct all reviewed cities without dropping aliases, coordinates, or IDs', async () => {
    const all = (await Promise.all(SAILING_COUNTRIES.map(c => loadSailingCountry(c.code)))).flat()
    expect(all).toHaveLength(27063); expect(SAILING_CITY_IDS.size).toBe(all.length)
    const lookup = new Map(SAILING_CITIES.map(city => [city.id, city]))
    for (const city of all) { expect(city).toEqual(lookup.get(city.id)); expect(SAILING_CITY_COUNTRIES.get(city.id)).toBe(city.country) }
    expect(await loadSailingCountry('XX')).toEqual([])
    expect(await loadSailingCountry('CN')).toBe(await loadSailingCountry('CN'))
  })
  it('compact identity resolution preserves exact schools and hidden-school projection', () => {
    const data = createInitialData(), before = JSON.stringify(data)
    for (const mode of ['offers', 'plans'] as const) expect(sailingRoutes(data, mode, schoolReferenceId, locations.records as UniversityLocation[])).toEqual(sailingRoutes(data, mode, UNIVERSITIES, locations.records as UniversityLocation[]))
    expect(sailingRoutes(data, 'plans', schoolReferenceId, locations.records as UniversityLocation[], true)).toEqual({ routes: [], unavailable: [] })
    expect(JSON.stringify(data)).toBe(before)
  })
  it('ships a small static texture derived from the same reviewed geometry at full resolution', () => {
    const png = readFileSync(texture.path)
    expect(png.length).toBe(texture.bytes); expect(png.length).toBeLessThan(220000)
    expect(createHash('sha256').update(png).digest('hex')).toBe(texture.sha256)
    expect(createHash('sha256').update(readFileSync(texture.source)).digest('hex')).toBe(texture.sourceSha256)
    expect(png.readUInt32BE(16)).toBe(3072); expect(png.readUInt32BE(20)).toBe(1536)
    expect(texture.polygons).toBe(1421)
  })
})
