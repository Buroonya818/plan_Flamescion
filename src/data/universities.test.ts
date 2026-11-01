import { describe, expect, it } from 'vitest'
import facts from '../../scripts/data/university-ranking-facts.json'
import coverage from '../../scripts/data/university-coverage.json'
import cpt from '../../scripts/data/cpt-community-reference.json'
import nationalCompletion from '../../scripts/data/university-national-completion.json'
import { UNIVERSITIES } from './universities'
import { destinationFor } from './destinations'
import { parseSchoolInfo } from '../lib/schools'
import { schoolFromUniversity, searchUniversities } from '../lib/universities'

const sourceKeys = { qs: 'qs', the: 'the', arwu: 'arwu', usnews: 'usnews-global', cs: 'csrankings' } as const
const rawRank = (rank: string | undefined) => rank && /^=?\s*\d/.test(rank) ? (rank.includes('=') ? '=' : '') + rank.replaceAll('=', '').trim().replace(/-/g, '–') : null

describe('reviewed 2026-10-31 university reference snapshot', () => {
  it('covers every required source row exactly once, including all rank-49 national ties, without adding ordinary mainland schools', () => {
    expect(UNIVERSITIES).toHaveLength(258)
    expect(coverage.institutions).toBe(258)
    expect(new Set(UNIVERSITIES.map(u => u.id)).size).toBe(258)
    const qids = UNIVERSITIES.map(u => u.wikidata).filter(Boolean)
    expect(qids).toHaveLength(257)
    expect(new Set(qids).size).toBe(qids.length)
    expect(UNIVERSITIES.filter(u => !u.wikidata).map(u => u.id)).toEqual(['birmingham-dubai'])
    expect(UNIVERSITIES.find(u => u.id === 'birmingham-dubai')?.identitySource).toBe('https://www.birmingham.ac.uk/dubai')
    const matches = coverage.matches as Record<string, { sources: Record<string, string>; reasons: string[] }>
    for (const [source, dataset] of Object.entries(facts.sources)) {
      if (source === 'csrankings') continue
      const threshold = source === 'usnews-national' ? 50 : 200
      const required = dataset.facts.filter(([, , country, rank]) => country !== 'CHN' && /^=?\s*\d/.test(rank) && Number(rank.match(/\d+/)![0]) <= threshold)
      expect(required).toHaveLength(source === 'qs' ? 164 : source === 'the' ? 173 : source === 'arwu' ? 153 : source === 'usnews-global' ? 160 : 51)
      for (const [sourceId] of required) expect(UNIVERSITIES.filter(u => matches[u.id].sources[source] === sourceId)).toHaveLength(1)
    }
    expect(UNIVERSITIES.filter(u => u.nationalRank === '=49')).toHaveLength(3)
    const joints = UNIVERSITIES.filter(u => u.country === 'CHN').sort((a, b) => a.jointOrder! - b.jointOrder!)
    expect(joints.map(u => u.names['zh-CN'])).toEqual(['上海纽约大学', '昆山杜克大学', '香港中文大学（深圳）', '香港科技大学（广州）', '香港城市大学（东莞）', '西交利物浦大学', '宁波诺丁汉大学', '北师香港浸会大学', '广东以色列理工学院', '温州肯恩大学', '深圳北理莫斯科大学'])
    for (const name of ['香港浸会大学', '澳门大学', '澳门科技大学']) expect(UNIVERSITIES.filter(u => u.names['zh-CN'] === name)).toHaveLength(1)
  })
  it('retains every matched rank including bands below 200, with valid five-language editable metadata and no copied parent ranks', () => {
    const matches = coverage.matches as Record<string, { sources: Record<string, string> }>
    for (const u of UNIVERSITIES) {
      expect(destinationFor(u.country)).toBeDefined()
      if (u.wikidata) expect(u.wikidata).toMatch(/^Q\d+$/)
      else expect(u.identitySource).toMatch(/^https:\/\//)
      expect(u.nameEn.trim()).not.toBe('')
      expect(u.nativeName.trim()).not.toBe('')
      expect(u.abbreviation.trim()).not.toBe('')
      for (const locale of ['zh-CN', 'zh-TW', 'en', 'ja', 'de'] as const) {
        expect(u.names[locale].trim()).not.toBe('')
        expect(parseSchoolInfo(schoolFromUniversity(u, locale))).toEqual(schoolFromUniversity(u, locale))
      }
      for (const [key, source] of Object.entries(sourceKeys)) {
        const row = facts.sources[source].facts.find(([id]) => id === matches[u.id].sources[source])
        expect(u.rankings[key as keyof typeof sourceKeys]).toBe(rawRank(row?.[3]))
        if (row) expect(row[2]).toBe(u.country)
      }
    }
    expect(UNIVERSITIES.find(u => u.id === 'nyu-shanghai')!.rankings).toEqual({ qs: null, the: null, arwu: null, usnews: null, cs: '348' })
    expect(UNIVERSITIES.find(u => u.id === 'cuhk-shenzhen')!.rankings.arwu).toBe('401–500')
    expect(UNIVERSITIES.find(u => u.id === 'usa-universityofmassachusetts')!.rankings.the).toBe('=143')
    expect(UNIVERSITIES.find(u => u.id === 'usa-universityofmassachusettsamherst')!.rankings.the).toBeNull()
    expect(UNIVERSITIES.find(u => u.id === 'usa-universityofminnesota')!.rankings.qs).toBeNull()
    expect(UNIVERSITIES.find(u => u.id === 'usa-rutgersthestateuniversityofnewjerseynewbrunswick')!.wikidata).toBe('Q7382826')
  })
  it('searches real multilingual names and established abbreviations without ambiguous Wikidata alias contamination', () => {
    for (const query of ['HKU', '香港大學', 'University of Hong Kong', 'Universität Hongkong']) expect(searchUniversities(UNIVERSITIES, query)[0].id).toBe('hkg-universityofhongkong')
    expect(searchUniversities(UNIVERSITIES, 'UCL')[0].wikidata).toBe('Q193196')
    expect(searchUniversities(UNIVERSITIES, 'NYU')[0].wikidata).toBe('Q49210')
    expect(searchUniversities(UNIVERSITIES, 'UCSD')[0].wikidata).toBe('Q622664')
    expect(searchUniversities(UNIVERSITIES, 'UIC')[0].id).toBe('bn-bu')
    expect(searchUniversities(UNIVERSITIES, '華聖頓大學-聖路易斯').some(u => u.wikidata === 'Q219563')).toBe(false)
  })
  it('keeps all 75 USA CPT identities scoped to the source, with 66 reviewed matches and nine explicit uncovered records', () => {
    const usa = UNIVERSITIES.filter(u => u.country === 'USA')
    expect(usa).toHaveLength(75)
    expect(usa.filter(u => u.cpt?.status !== 'uncovered')).toHaveLength(66)
    expect(usa.filter(u => u.cpt?.status === 'uncovered')).toHaveLength(9)
    for (const u of usa) {
      expect(u.cpt?.source).toBe('https://cptmap.com/')
      expect(u.cpt?.sourceType).toBe('cptmap-community')
      expect(u.cpt?.sourceSha256).toBe(cpt.sha256)
      const row = cpt.records.find(r => r.id === u.id)
      if (row) {
        expect(row).toBeDefined()
        const { reports: _reports, id: _id, weightedVotes: _weights, ...reference } = row
        expect(u.cpt).toMatchObject(reference)
      } else expect(u.cpt?.status).toBe('uncovered')
      expect(u.cpt?.policySource).toBeUndefined()
    }
    expect(usa.filter(u => u.cpt?.status === 'normal')).toHaveLength(9)
    expect(usa.filter(u => u.cpt?.status === 'review')).toHaveLength(1)
    expect(usa.filter(u => u.cpt?.status === 'suspend')).toHaveLength(56)
    expect(UNIVERSITIES.find(u => u.id === 'usa-princetonuniversity')?.cpt?.status).toBe('suspend')
    expect(UNIVERSITIES.find(u => u.id === 'usa-northeasternuniversity')?.cpt?.status).toBe('review')
    expect(UNIVERSITIES.find(u => u.id === 'usa-baylorcollegeofmedicinebcm')?.cpt?.status).toBe('uncovered')
    expect(UNIVERSITIES.find(u => u.id === 'usa-universityofmassachusetts')?.cpt?.status).toBe('uncovered')
    expect(UNIVERSITIES.filter(u => u.country !== 'USA').every(u => !u.cpt)).toBe(true)
  })
  it('adds NYU Abu Dhabi independent CS rank, national completion and partner references without copying parent ranks', () => {
    const nyuad = UNIVERSITIES.find(u => u.id === 'nyu-abudhabi')!
    expect(nyuad.wikidata).toBe('Q566189')
    expect(nyuad.country).toBe('ARE')
    expect(nyuad.rankings).toEqual({ qs: null, the: null, arwu: null, usnews: null, cs: '214' })
    expect(nyuad.nationalRank).toBeNull()
    expect(nyuad.relations?.[0].id).toBe('usa-newyorkuniversitynyu')
    expect(searchUniversities(UNIVERSITIES, 'NYUAD')[0]).toBe(nyuad)
    expect(UNIVERSITIES.find(u => u.id === 'gbr-imperialcollegelondon')?.names['zh-CN']).toBe('帝国理工学院（伦敦帝国学院）')
    expect(UNIVERSITIES.find(u => u.id === 'usa-universityofmassachusetts')?.names['zh-CN']).toBe('马萨诸塞大学')
    expect(UNIVERSITIES.find(u => u.id === 'usa-stonybrookuniversity')?.nationalRank).toBe('=59')
    for (const u of UNIVERSITIES) {
      if (u.country === 'CHN') expect(u.partners?.length).toBeGreaterThan(0)
      for (const r of [...u.partners ?? [], ...u.relations ?? []]) {
        expect(r.source).toMatch(/^https:\/\//)
        if (r.id) expect(UNIVERSITIES.some(other => other.id === r.id)).toBe(true)
        else if (r.reference) expect(Object.keys(r.reference.rankings)).toHaveLength(5)
        else expect(r.nameEn && r.nameZh).toBeTruthy()
      }
      if (u.nationalSource) expect(u.nationalRank).toBe(nationalCompletion.records.find(r => r.sourceId === u.nationalSource?.id)?.rank)
    }
  })
})
