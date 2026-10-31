import { describe, expect, it } from 'vitest'
import { UNIVERSITIES } from '../data/universities'
import { DESTINATIONS, OTHER_DESTINATIONS, POPULAR_DESTINATIONS, destinationFor } from '../data/destinations'
import { CURRENCIES } from '../data/stages'
import { createInitialData, emptyMoney, parseBackup } from './domain'
import { schoolFromUniversity, searchUniversities } from './universities'
import references from '../../scripts/data/university-reference-facts.json'

const branches = ['xiamen-malaysia', 'nottingham-malaysia', 'southampton-malaysia', 'monash-malaysia', 'tum-asia', 'birmingham-dubai', 'georgetown-qatar', 'cmu-qatar', 'northwestern-qatar']
describe('2.1.1 references and destinations', () => {
  it('gives all 11 joint universities five-rank partner references without overwriting independent ranks or adding ordinary mainland parents', () => {
    const joints = UNIVERSITIES.filter(u => u.country === 'CHN')
    expect(joints).toHaveLength(11)
    for (const u of joints) {
      expect(u.relations).toEqual(u.partners)
      expect(u.relations?.length).toBeGreaterThan(0)
      for (const r of u.relations!) {
        const target = UNIVERSITIES.find(other => other.id === r.id) ?? r.reference
        expect(target).toBeDefined()
        expect(Object.keys(target!.rankings).sort()).toEqual(['arwu', 'cs', 'qs', 'the', 'usnews'])
      }
    }
    const technion = UNIVERSITIES.find(u => u.id === 'gtiit')!.relations![0].reference!
    expect(technion.rankings).toEqual(references.references.technion.rankings)
    expect(technion.rankings.cs).toBe('40')
    expect(UNIVERSITIES.some(u => u.nameEn === 'Xiamen University')).toBe(false)
    expect(UNIVERSITIES.find(u => u.id === 'wenzhou-kean')!.relations![0].reference!.rankings).toEqual({ qs: null, the: null, arwu: null, usnews: null, cs: null })
  })
  it('adds nine distinct overseas campuses with reference parents, keeps Monash Malaysia CS521 independent, and records Chula five ranks', () => {
    for (const id of branches) {
      const u = UNIVERSITIES.find(u => u.id === id)!
      expect(u).toBeDefined()
      expect(u.relations).toHaveLength(1)
      expect(u.cpt).toBeUndefined()
      expect(u.nationalRank).toBeNull()
      expect(u.rankings).toEqual({ qs: null, the: null, arwu: null, usnews: null, cs: id === 'monash-malaysia' ? '521' : null })
      for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de'] as const) expect(schoolFromUniversity(u, locale).country).toBe(u.country)
    }
    expect(UNIVERSITIES.find(u => u.id === 'chulalongkorn')!.rankings).toEqual({ qs: '212', the: '501–550', arwu: '601–700', usnews: '=491', cs: '615' })
    expect(searchUniversities(UNIVERSITIES, 'XMUM')[0].id).toBe('xiamen-malaysia')
    expect(searchUniversities(UNIVERSITIES, 'CMU-Q')[0].id).toBe('cmu-qatar')
    expect(searchUniversities(UNIVERSITIES, 'TUM Asia')[0].country).toBe('SGP')
  })
  it('places Qatar among other regions and accepts independent QAR money without rewriting old records', () => {
    expect(DESTINATIONS).toHaveLength(26)
    expect(CURRENCIES).toHaveLength(20)
    expect(POPULAR_DESTINATIONS.some(d => d.code === 'QAT')).toBe(false)
    expect(OTHER_DESTINATIONS.map(d => d.code)).toContain('QAT')
    expect(OTHER_DESTINATIONS.map(d => d.code)).toEqual(OTHER_DESTINATIONS.map(d => d.code).sort())
    expect(destinationFor('QAT')).toMatchObject({ alpha2: 'QA', currency: 'QAR' })
    const data = createInitialData(), old = structuredClone(data.programs[1])
    data.programs[0].stages.fee.money = { ...emptyMoney('QAR'), actual: 100, actualCurrency: 'QAR', exchangeRate: 2 }
    expect(parseBackup(data).programs[0].stages.fee.money).toMatchObject({ actualCurrency: 'QAR', plannedCurrency: 'QAR' })
    expect(parseBackup(data).programs[1]).toEqual(old)
  })
})
