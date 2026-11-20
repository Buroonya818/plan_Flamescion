import { DESTINATIONS } from '../data/destinations'
import countriesByUniversity from '../data/newsUniversityCountries.json' with { type: 'json' }
import { LANGUAGES, validLocale } from './languages'
import type { Locale } from './languages'

export const NEWS_LIMIT = 200, NEWS_LENGTH = 4000
export const NEWS_SENTIMENTS = ['positive', 'neutral', 'negative'] as const
export type NewsSentiment = typeof NEWS_SENTIMENTS[number]
export interface NewsUniversity { country: string; knowledgeId?: string; name?: string }
export interface NewsDraft { countries: string[]; languages: Locale[]; sentiment: NewsSentiment; content: string; scope?: 'country' | 'schools'; universities?: NewsUniversity[] }
export interface NewsArticle extends NewsDraft { id: string; version: number; publishedAt: string; updatedAt: string }
export interface NewsUpdate { id: string; version: number }
export type NewsState = 'pending' | 'published' | 'rejected'
export interface NewsRecord extends NewsDraft { id: string; version: number; state: NewsState; createdAt: string; updatedAt: string; publishedAt?: string; submitter?: { accountId: string; username: string } }
export const newsId = (v: unknown): v is string => typeof v === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v)
export const newsTimestamp = (v: unknown): v is string => typeof v === 'string' && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

export function parseNewsDraft(value: unknown): NewsDraft {
  if (!object(value) || !Array.isArray(value.countries) || !value.countries.length || value.countries.length > DESTINATIONS.length || value.countries.some(c => typeof c !== 'string' || !DESTINATIONS.some(d => d.code === c)) || new Set(value.countries).size !== value.countries.length || !NEWS_SENTIMENTS.includes(value.sentiment as NewsSentiment) || typeof value.content !== 'string' || !value.content.trim() || value.content.length > NEWS_LENGTH) throw new Error('请选择涉及国家／地区、利好／正常／不利，并填写1–4000字正文。')
  const countries = value.countries
  // Untagged legacy records and older clients were using the original Chinese feed.
  const languages = value.languages === undefined ? ['zh-CN'] : value.languages
  if (!Array.isArray(languages) || !languages.length || languages.length > LANGUAGES.length || !languages.every(validLocale) || new Set(languages).size !== languages.length) throw new Error('请选择至少一种有效的动向语言，不能重复。')
  if (value.scope !== undefined && value.scope !== 'country' && value.scope !== 'schools' || value.scope !== 'schools' && value.universities !== undefined) throw new Error('涉及对象设置无效。')
  let universities: NewsUniversity[] | undefined
  if (value.scope === 'schools') {
    if (!Array.isArray(value.universities) || !value.universities.length || value.universities.length > 50) throw new Error('请选择或填写1–50所涉及院校。')
    const seen = new Set<string>()
    universities = value.universities.map(v => {
      if (!object(v) || Object.keys(v).some(key => !['country', 'knowledgeId', 'name'].includes(key)) || typeof v.country !== 'string' || !countries.includes(v.country)) throw new Error('涉及院校必须属于所选国家／地区。')
      let row: NewsUniversity, key: string
      if (v.knowledgeId !== undefined) {
        if (typeof v.knowledgeId !== 'string' || !Object.hasOwn(countriesByUniversity, v.knowledgeId) || (countriesByUniversity as Record<string, string>)[v.knowledgeId] !== v.country || v.name !== undefined) throw new Error('知识库院校或所属地区无效。')
        row = { country: v.country, knowledgeId: v.knowledgeId }; key = v.knowledgeId
      } else {
        if (typeof v.name !== 'string' || !v.name.trim() || v.name.length > 200 || /[\u0000-\u001f\u007f]/.test(v.name)) throw new Error('自行填写的院校名称需为1–200字纯文本。')
        row = { country: v.country, name: v.name.trim() }; key = `${v.country}:${row.name!.normalize('NFKC').toLowerCase()}`
      }
      if (seen.has(key)) throw new Error('涉及院校不能重复。')
      seen.add(key); return row
    })
  }
  return { countries: DESTINATIONS.filter(d => countries.includes(d.code)).map(d => d.code), languages: LANGUAGES.filter(language => languages.includes(language.value)).map(language => language.value), sentiment: value.sentiment as NewsSentiment, content: value.content.trim(), ...(value.scope ? { scope: value.scope as NewsDraft['scope'] } : {}), ...(universities ? { universities } : {}) }
}

export function newsMatchesLanguage(languages: readonly Locale[], locale: Locale): boolean {
  return languages.includes(locale) || (locale === 'zh-CN' && languages.includes('zh-TW')) || (locale === 'zh-TW' && languages.includes('zh-CN'))
}

export function parseNewsUpdates(value: unknown): NewsUpdate[] {
  if (!Array.isArray(value) || value.length > NEWS_LIMIT) throw new Error('最新动向数据无效。')
  const ids = new Set<string>()
  return value.map(v => {
    if (!object(v) || !newsId(v.id) || ids.has(v.id) || !Number.isSafeInteger(v.version) || Number(v.version) < 1) throw new Error('最新动向数据无效。')
    ids.add(v.id); return { id: v.id, version: Number(v.version) }
  })
}

/** Reconstruct public fields only. Private moderation/submission records never belong here. */
export function parseNewsArticles(value: unknown): NewsArticle[] {
  const updates = parseNewsUpdates(value)
  return (value as Record<string, unknown>[]).map((v, i) => {
    if (!newsTimestamp(v.publishedAt) || !newsTimestamp(v.updatedAt)) throw new Error('最新动向数据无效。')
    return { ...parseNewsDraft(v), ...updates[i], publishedAt: v.publishedAt, updatedAt: v.updatedAt }
  })
}

export const NEWS_SEEN_KEY = 'flamescion.news.seen.v1'
export function readNewsSeen(storage: Pick<Storage, 'getItem'>): Record<string, number> {
  try {
    const value: unknown = JSON.parse(storage.getItem(NEWS_SEEN_KEY) ?? '{}')
    if (!object(value) || Object.keys(value).length > NEWS_LIMIT) return {}
    return Object.fromEntries(Object.entries(value).filter(([id, version]) => newsId(id) && Number.isSafeInteger(version) && Number(version) >= 1)) as Record<string, number>
  } catch { return {} }
}
export const hasNewsUpdates = (updates: NewsUpdate[], seen: Record<string, number>) => updates.some(article => article.version > (seen[article.id] ?? 0))
export function rememberNewsVersions(seen: Record<string, number>, articles: NewsUpdate[]) {
  const known = new Map(Object.entries(seen))
  for (const { id, version } of articles) {
    const newest = Math.max(version, known.get(id) ?? 0)
    known.delete(id); known.set(id, newest)
  }
  return Object.fromEntries([...known].slice(-NEWS_LIMIT))
}
export const newsSentimentLabel = (value: NewsSentiment) => value === 'positive' ? '利好' : value === 'negative' ? '不利' : '正常'
