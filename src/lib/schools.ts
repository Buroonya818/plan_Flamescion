import type { SchoolInfo } from '../types'
import { destinationFor } from '../data/destinations'
import publicUniversities from '../data/newsUniversityCountries.json' with { type: 'json' }

/** A public branding identity is not an arbitrary private school/catalog key. */
export const publicUniversityId = (value: unknown): value is string => typeof value === 'string' && Object.hasOwn(publicUniversities, value)

/** Optional metadata keeps old archives readable without guessing identities. */
export function parseSchoolInfo(value: unknown): SchoolInfo {
  const fail = (): never => { throw new Error('院校资料格式无效。') }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fail()
  const raw = value as Record<string, unknown>
  if (typeof raw.name !== 'string' || !raw.name.trim() || raw.name.length > 200 || typeof raw.code !== 'string' || !raw.code.trim() || raw.code.length > 100) return fail()
  const next: SchoolInfo = { name: raw.name, code: raw.code }
  for (const key of ['nameEn', 'otherName'] as const) {
    const text = raw[key]
    if (text === undefined) continue
    if (typeof text !== 'string' || text.length > 500) return fail()
    if (text.trim()) next[key] = text
  }
  if (raw.country !== undefined && raw.country !== '') {
    if (typeof raw.country !== 'string' || !destinationFor(raw.country)) return fail()
    next.country = raw.country
  }
  if (raw.knowledgeId !== undefined && raw.knowledgeId !== '') {
    if (typeof raw.knowledgeId !== 'string' || !/^[a-z0-9][a-z0-9-]{0,99}$/.test(raw.knowledgeId)) return fail()
    next.knowledgeId = raw.knowledgeId
  }
  return next
}
