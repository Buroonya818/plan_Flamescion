import type { Locale } from './i18n'
import type { SchoolInfo } from '../types'

export const RANKING_KEYS = ['qs', 'the', 'usnews', 'arwu', 'cs'] as const
export type RankingKey = typeof RANKING_KEYS[number]
export type UniversityOrder = 'country' | RankingKey
export const RANKING_LABELS: Record<RankingKey, string> = { qs: 'QS 2027', the: 'THE 2027', usnews: 'U.S. News Global 2026–2027', arwu: 'ARWU 2026', cs: 'CSRankings 2016–2026' }
export const NATIONAL_RANKING_LABEL = 'U.S. News National Universities 2027'
export const UNIVERSITY_COMPARE_LIMIT = 5

export function toggleComparedUniversity(ids: string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter(selected => selected !== id)
  return ids.length < UNIVERSITY_COMPARE_LIMIT ? [...ids, id] : ids
}
export interface UniversityReference { names: Record<Locale, string>; nameEn: string; country: string; rankings: Record<RankingKey, string | null>; nationalRank: string | null }
export interface UniversityRelation { id?: string; nameZh?: string; nameEn?: string; source: string; reference?: UniversityReference }
export interface CptReference { status: 'normal' | 'review' | 'suspend' | 'uncovered'; source: string; sourceType?: 'user-document' | 'cptmap-community'; sourceSha256?: string; sourceUpdated: string; collectedAt: string; nameEn?: string; policySource?: string; evidence?: string; scope?: string; note?: string; sourceChecked?: string; basis?: 'community' | 'initial'; votes?: Record<string, number>; latestReport?: string | null; initialStatus?: string; summary?: string; summaryUpdatedAt?: string }
export interface University {
  id: string
  names: Record<Locale, string>
  nameEn: string
  nativeName: string
  abbreviation: string
  country: string
  aliases: string[]
  rankings: Record<RankingKey, string | null>
  nationalRank: string | null
  jointOrder?: number
  wikidata?: string
  identitySource?: string
  note?: string
  nationalSource?: { id: string; url: string }
  relations?: UniversityRelation[]
  partners?: UniversityRelation[]
  cpt?: CptReference
}

export function universitySearchKey(text: string): string {
  return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}
export function searchUniversities(universities: readonly University[], query: string, countries: readonly string[] = []): University[] {
  const candidates = countries.length ? universities.filter(u => countries.includes(u.country)) : universities
  const key = universitySearchKey(query)
  if (!key) return [...candidates]
  return candidates.map((u, index) => {
    const names = [u.nameEn, u.nativeName, ...Object.values(u.names), ...u.aliases].map(universitySearchKey)
    const abbreviation = universitySearchKey(u.abbreviation)
    const score = abbreviation === key ? 0 : names.some(n => n === key) ? 1 : abbreviation.startsWith(key) ? 2 : names.some(n => n.startsWith(key)) ? 3 : names.some(n => n.includes(key)) || abbreviation.includes(key) ? 4 : Infinity
    return { u, score, index }
  }).filter(r => Number.isFinite(r.score)).sort((a, b) => a.score - b.score || a.index - b.index).map(r => r.u)
}
export function rankNumber(rank: string | null | undefined): number {
  return rank && /^=?\s*\d/.test(rank) ? Number(rank.match(/\d+/)![0]) : Infinity
}
export function orderUniversities(universities: readonly University[], order: UniversityOrder, locale: Locale): University[] {
  const collator = new Intl.Collator(locale, { sensitivity: 'base' })
  return [...universities].sort((a, b) => {
    // Keep the specifically requested joint-university order as a separate block;
    // never compare some of that block by rank (which would break transitivity).
    if (a.country === 'CHN' || b.country === 'CHN') {
      if (a.country === 'CHN' && b.country === 'CHN') return (a.jointOrder ?? Infinity) - (b.jointOrder ?? Infinity)
      if (order !== 'country') return a.country === 'CHN' ? 1 : -1
    }
    if (order === 'country') return a.country.localeCompare(b.country, 'en') || collator.compare(a.names[locale], b.names[locale]) || a.id.localeCompare(b.id)
    const rankA = rankNumber(a.rankings[order]), rankB = rankNumber(b.rankings[order])
    return (rankA === rankB ? 0 : rankA - rankB) || collator.compare(a.names[locale], b.names[locale]) || a.id.localeCompare(b.id)
  })
}
export function schoolFromUniversity(university: University, locale: Locale): SchoolInfo {
  return { name: university.names[locale], code: university.abbreviation, nameEn: university.nameEn, otherName: university.nativeName, country: university.country, knowledgeId: university.id }
}
