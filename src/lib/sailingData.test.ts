import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import cities from '../data/sailingCities.json'
import land from '../data/sailingLand.json'
import locations from '../data/sailingLocations.json'
import locationReview from '../../scripts/data/sailing-location-review.json'
import locationSources from '../../scripts/data/sailing-location-sources.json'
import flagSources from '../../scripts/data/sailing-flags-sources.json'
import { UNIVERSITIES } from '../data/universities'
import { findSailingCities, SAILING_CITIES, SAILING_CITY_IDS, SAILING_COUNTRIES, SAILING_REGIONS, sailingCityName, sailingRegionName } from './sailingPlaces'
import { validGeoPoint } from './sailing'

describe('local sailing geographic references', () => {
  it('keeps exactly the thirteen requested departure destinations, uses the Chinese Taipei Olympic flag only for Taiwan and validates each local flag', () => {
    expect(SAILING_COUNTRIES.map(row => row.code)).toEqual(['CN', 'HK', 'MO', 'TW', 'SG', 'MY', 'US', 'GB', 'DE', 'FR', 'ES', 'ID', 'IN'])
    expect(SAILING_COUNTRIES.find(row => row.code === 'TW')?.flag).toBe('/sailing-flags/tpe.svg')
    for (const country of SAILING_COUNTRIES) {
      const svg = readFileSync(`public${country.flag}`, 'utf8')
      expect(svg).toContain('<svg')
      expect(svg).not.toMatch(/<script|<foreignObject|<!ENTITY|\bon\w+\s*=|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i)
    }
    for (const source of flagSources.records) expect(createHash('sha256').update(readFileSync(`public${source.path}`, 'utf8').replaceAll('\r\n', '\n')).digest('hex')).toBe(source.sha256)
    expect(readFileSync('public/sailing-flags/ATTRIBUTION.md', 'utf8')).toContain('商标')
  })
  it('has unique bounded city IDs and valid country/region references, supports Chinese aliases and avoids historical Taiwan admin1 names', () => {
    expect(SAILING_CITIES).toHaveLength(27063); expect(SAILING_CITY_IDS.size).toBe(SAILING_CITIES.length)
    expect(Object.keys(SAILING_REGIONS)).toHaveLength(270)
    const allowed = new Set<string>(SAILING_COUNTRIES.map(row => row.code))
    for (const city of SAILING_CITIES) {
      expect(city.id).toMatch(/^\d+$/); expect(validGeoPoint(city)).toBe(true)
      expect(allowed.has(city.country)).toBe(true); expect(Object.hasOwn(SAILING_REGIONS, city.region)).toBe(true)
    }
    expect(Object.keys(SAILING_REGIONS).filter(key => key.startsWith('TW.'))).toHaveLength(22)
    expect(SAILING_REGIONS).not.toHaveProperty('TW.02')
    expect(sailingRegionName('TW.04.TPE', 'zh-CN')).toBe('台北市')
    expect(sailingRegionName('TW.04.TPE', 'zh-TW')).toBe('臺北市')
    expect(sailingRegionName('TW.04.TAO', 'zh-TW')).toBe('桃園市')
    expect(sailingRegionName('TW.04.CYQ', 'zh-TW')).toBe('嘉義縣')
    expect(sailingRegionName('CN.30', 'zh-TW')).toBe('廣東')
    expect(sailingRegionName('CN.20', 'zh-TW')).toBe('內蒙古')
    expect(sailingRegionName('HK.NIS', 'zh-TW')).toBe('離島區')
    expect(sailingCityName(SAILING_CITIES.find(city => city.id === '1668341')!, 'zh-TW')).toBe('臺北 · Taipei')
    expect(sailingCityName(SAILING_CITIES.find(city => city.id === '1809858')!, 'zh-TW')).toBe('廣州 · Guangzhou')
    expect(sailingRegionName('CN.30', 'en')).toBe('Guangdong')
    expect(findSailingCities('CN', 'CN.22', '北京').some(city => city.id === '1816670')).toBe(true)
    const shenzhen = findSailingCities('CN', 'CN.30', '深圳').find(city => city.id === '1795565')!
    expect(shenzhen.aliases).toContain('宝安'); expect(sailingCityName(shenzhen, 'zh-CN')).toBe('深圳 · Shenzhen')
    expect(findSailingCities('CN', 'CN.22', 'Shenzhen')).toEqual([])
    expect(cities.license).toBe('CC BY 4.0')
  })
  it('maps exact institutions and overseas campuses with traceable coordinates, labels city references and never substitutes a campus for the Massachusetts system', () => {
    expect(locations.records).toHaveLength(257)
    expect(new Set(locations.records.map(row => row.id)).size).toBe(257)
    expect(locations.unavailable).toEqual(['usa-universityofmassachusetts'])
    for (const university of UNIVERSITIES) {
      const location = locations.records.find(row => row.id === university.id)
      if (!location) { expect(Object.hasOwn(locationReview.unavailable, university.id)).toBe(true); continue }
      expect(validGeoPoint(location)).toBe(true)
      expect(location.place).not.toBe(''); expect(location.source).toMatch(/^https:\/\//)
      const source = locationSources.records.find(row => row.id === university.id)!
      expect(source.source).toBe(location.source); expect(source.distanceKm).toBeLessThanOrEqual(150)
      if (!Object.hasOwn(locationReview.overrides, university.id)) expect(location.source).toBe(`https://www.wikidata.org/wiki/${university.wikidata}`)
    }
    expect(locations.records.filter(row => row.granularity === 'city').map(row => row.id).sort()).toEqual(['birmingham-dubai', 'gtiit', 'southampton-malaysia'])
    expect(locations.records.find(row => row.id === 'cityu-dongguan')?.latitude).toBe(22.88737)
    expect(locations.records.find(row => row.id === 'monash-malaysia')?.latitude).toBeLessThan(4)
    expect(locations.records.find(row => row.id === 'aus-monashuniversity')?.latitude).toBeLessThan(-30)
    expect(locations.records.find(row => row.id === 'cmu-qatar')?.longitude).toBeGreaterThan(50)
    expect(locations.records.find(row => row.id === 'usa-carnegiemellonuniversity')?.longitude).toBeLessThan(-70)
  })
  it('uses bounded static land geometry and retains geography licenses without external runtime services', () => {
    expect(land).toHaveLength(1421)
    for (const polygon of land) for (const ring of polygon) for (const point of ring) expect(validGeoPoint({ latitude: point[1], longitude: point[0] })).toBe(true)
    const geography = JSON.parse(readFileSync('scripts/data/sailing-geography-sources.json', 'utf8'))
    expect(geography.land.source).toContain('ne_50m_land.geojson')
    expect(geography.land.polygons).toBe(1421)
    const attribution = readFileSync('public/sailing/ATTRIBUTION.md', 'utf8')
    expect(attribution).toContain('Natural Earth'); expect(attribution).toContain('1:50m'); expect(attribution).toContain('GeoNames'); expect(attribution).toContain('CC BY 4.0')
    const renderer = readFileSync('src/components/SailingGlobe.tsx', 'utf8')
    expect(renderer).toContain('3072'); expect(renderer).toContain('SphereGeometry(1, 128, 96)')
    expect(renderer).not.toMatch(/fetch\(|https?:\/\/|new\s+THREE\.TextureLoader/)
  })
})
