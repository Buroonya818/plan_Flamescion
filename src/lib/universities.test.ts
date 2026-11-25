import { describe, expect, it } from 'vitest'
import { orderUniversities, rankNumber, schoolFromUniversity, searchUniversities, toggleComparedUniversity, universitySearchKey } from './universities'
import type { University } from './universities'

const university = (id: string, patch: Partial<University> = {}): University => ({
  id, names: { 'zh-CN': '香港大学', 'zh-TW': '香港大學', en: 'University of Hong Kong', ja: '香港大学', de: 'Universität Hongkong' },
  nameEn: 'University of Hong Kong', nativeName: '香港大學', abbreviation: 'HKU', country: 'HKG', aliases: ['The University of Hong Kong'],
  rankings: { qs: '11', the: '33', usnews: '40', arwu: '62', cs: '=65' }, nationalRank: null, ...patch,
})
describe('offline university search, ranking and draft selection', () => {
  it('finds all five languages, native and English names, aliases and abbreviations without losing accents or CJK characters', () => {
    const hku = university('hku'), other = university('other', { nameEn: 'Example', abbreviation: 'UHK', names: { 'zh-CN': '范例大学', 'zh-TW': '範例大學', en: 'Example', ja: 'サンプル大学', de: 'Beispiel' }, nativeName: 'Example', aliases: [] })
    for (const query of ['香港大學', '香港大学', 'University of Hong Kong', 'H.K.U.', 'Universitat Hongkong', 'THE UNIVERSITY OF HONG KONG']) expect(searchUniversities([other, hku], query)[0]).toBe(hku)
    expect(searchUniversities([hku, other], 'サンプル')[0]).toBe(other)
    expect(searchUniversities([hku, other], 'missing')).toEqual([])
    expect(searchUniversities([hku, other], '')).toEqual([hku, other])
    expect(universitySearchKey('École 東京')).toBe('ecole東京')
  })
  it('searches the union of selected destinations and treats an empty selection as unrestricted', () => {
    const hkg = university('hkg'), usa = university('usa', { country: 'USA', abbreviation: 'MIT' }), gbr = university('gbr', { country: 'GBR' })
    const catalog = [hkg, usa, gbr]
    expect(searchUniversities(catalog, '', ['USA', 'HKG'])).toEqual([hkg, usa])
    expect(searchUniversities(catalog, 'mit', ['USA', 'HKG'])).toEqual([usa])
    expect(searchUniversities(catalog, 'mit', ['HKG', 'GBR'])).toEqual([])
    expect(searchUniversities(catalog, '', [])).toEqual(catalog)
  })
  it('keeps five distinct institution IDs in selection order without replacing one at capacity', () => {
    const five = ['a', 'b', 'c', 'd', 'e'].reduce(toggleComparedUniversity, [] as string[])
    expect(five).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(toggleComparedUniversity(five, 'f')).toBe(five)
    const removed = toggleComparedUniversity(five, 'b')
    expect(toggleComparedUniversity(removed, 'f')).toEqual(['a', 'c', 'd', 'e', 'f'])
    expect(five).toEqual(['a', 'b', 'c', 'd', 'e'])
  })
  it('retains ties and rank bands, places NA last and keeps the entire joint block in user order without a cyclic comparator', () => {
    const first = university('joint-1', { country: 'CHN', jointOrder: 0, rankings: { qs: null, the: null, usnews: null, arwu: null, cs: '348' } })
    const second = university('joint-2', { country: 'CHN', jointOrder: 1, rankings: { qs: null, the: null, usnews: null, arwu: '401–500', cs: null } })
    const ranked = university('ranked'), band = university('band', { rankings: { ...ranked.rankings, qs: '151–200' } }), na = university('na', { rankings: { ...ranked.rankings, qs: null, cs: null } })
    const entries = [second, na, band, first, ranked], original = structuredClone(entries)
    expect(orderUniversities(entries, 'qs', 'en').map(u => u.id)).toEqual(['ranked', 'band', 'na', 'joint-1', 'joint-2'])
    expect(orderUniversities(entries, 'country', 'en').slice(0, 2).map(u => u.id)).toEqual(['joint-1', 'joint-2'])
    expect(orderUniversities(entries, 'cs', 'en').slice(-2).map(u => u.id)).toEqual(['joint-1', 'joint-2'])
    expect(entries).toEqual(original)
    for (const [rank, number] of [['=49', 49], ['49 =', 49], ['151-200', 151], ['151–200', 151], ['1401+', 1401]] as const) expect(rankNumber(rank)).toBe(number)
    for (const rank of [null, undefined, 'NA', 'Reporter', '']) expect(rankNumber(rank)).toBe(Infinity)
  })
  it('only produces editable school metadata after an explicit selection, in the chosen UI language', () => {
    const hku = university('hku'), before = structuredClone(hku)
    expect(schoolFromUniversity(hku, 'zh-TW')).toEqual({ name: '香港大學', code: 'HKU', nameEn: hku.nameEn, otherName: '香港大學', country: 'HKG', knowledgeId: 'hku' })
    expect(schoolFromUniversity(hku, 'de').name).toBe('Universität Hongkong')
    expect(hku).toEqual(before)
  })
})
