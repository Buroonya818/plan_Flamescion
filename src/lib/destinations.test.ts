import { describe, expect, it } from 'vitest'
import { DESTINATIONS, destinationFlag, OTHER_DESTINATIONS, POPULAR_DESTINATIONS } from '../data/destinations'
import { CURRENCIES } from '../data/stages'
import { createInitialData, createProgram, parseBackup } from './domain'
import { extended } from './customization'
import { configureSchool, schoolsFor } from './programConfiguration'
import { restrictedDetail } from './detailAccess'
import { readFileSync } from 'node:fs'

describe('destinations, currencies and optional university metadata', () => {
  it('keeps the requested popular order, ISO alphabetical remainder and exact EU membership', () => {
    expect(POPULAR_DESTINATIONS.map(d => d.code)).toEqual(['USA', 'GBR', 'AUS', 'HKG', 'SGP', 'CAN', 'CHN', 'JPN'])
    expect(OTHER_DESTINATIONS.map(d => d.code)).toEqual(OTHER_DESTINATIONS.map(d => d.code).sort())
    expect(DESTINATIONS.map(d => d.code)).toEqual(DESTINATIONS.map(d => d.code).sort())
    expect(new Set(DESTINATIONS.map(d => d.code)).size).toBe(26)
    expect(DESTINATIONS.filter(d => d.eu).map(d => d.code)).toEqual(['AUT', 'DEU', 'DNK', 'ESP', 'FIN', 'FRA', 'ITA', 'NLD', 'SWE'])
    for (const d of DESTINATIONS) {
      expect(CURRENCIES.some(c => c.value === d.currency)).toBe(true)
      expect([...destinationFlag(d)].slice(0, 2).map(c => c.codePointAt(0)! - 0x1f1e6 + 65)).toEqual([...d.alpha2].map(c => c.charCodeAt(0)))
      expect(destinationFlag(d).includes('🇪🇺')).toBe(Boolean(d.eu))
    }
  })
  it('bundles safe, local SVG flags and the upstream MIT notice instead of depending on emoji rendering', () => {
    for (const code of [...DESTINATIONS.map(d => d.alpha2.toLowerCase()), 'eu']) {
      const svg = readFileSync(`public/flags/${code}.svg`, 'utf8')
      expect(svg).toContain('<svg')
      expect(svg).not.toMatch(/<script|<foreignObject|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i)
    }
    expect(readFileSync('public/flags/LICENSE', 'utf8')).toContain('MIT License')
  })
  it('preserves old schools and round-trips metadata, with atomic validation and complete school privacy', () => {
    const old = extended(createInitialData()), school = schoolsFor(old)[0]
    expect(configureSchool(old, school.name, school)).toBe(old)
    const metadata = { ...school, nameEn: 'private-english-name', otherName: 'private-native-name', country: 'CAN', knowledgeId: 'private-university' }
    const data = configureSchool(old, school.name, metadata), before = structuredClone(data)
    expect(parseBackup(data)).toEqual(data)
    expect(configureSchool(data, school.name, metadata)).toBe(data)
    expect(data.programs).toEqual(old.programs)
    expect(restrictedDetail(data, ['school'])).not.toHaveProperty('schools')
    expect(JSON.stringify(restrictedDetail(data, ['school']))).not.toContain('private-')
    expect(data).toEqual(before)
    expect(parseBackup(old)).not.toHaveProperty('schools')
    for (const patch of [{ country: 'XXX' }, { country: null }, { nameEn: 42 }, { otherName: [] }, { knowledgeId: '../secret' }, { nameEn: 'x'.repeat(501) }]) {
      expect(() => parseBackup({ ...data, schools: data.schools!.map(s => s.name === school.name ? { ...s, ...patch } : s) })).toThrow()
      expect(data).toEqual(before)
    }
  })
  it('uses destination currencies only when explicitly creating new records and never changes actual currencies or legacy archives', () => {
    const old = createInitialData(), before = structuredClone(old)
    for (const d of DESTINATIONS) {
      const p = createProgram(old.programs[0], d.currency)
      for (const stage of ['fee', 'deposit'] as const) {
        expect(p.stages[stage].money).toMatchObject({ planned: null, plannedCurrency: d.currency, actual: null, actualCurrency: 'CNY', exchangeRate: null })
      }
      expect(p.stages.ps.money).toBeNull()
    }
    expect(parseBackup(old)).toEqual(before)
    expect(old).toEqual(before)
  })
})
