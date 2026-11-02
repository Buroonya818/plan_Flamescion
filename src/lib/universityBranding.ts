import reference from 'virtual:university-branding'
import englishNames from 'virtual:school-english'
import type { SchoolInfo } from '../types'

export interface UniversityBranding { id: string; path: string; width: number; height: number; accent: string; background: string }
export const UNIVERSITY_BRANDING_COUNT = Object.keys(reference.byId).length
const ambiguous = new Set(reference.ambiguousNames)
export const universityBrandingById = (id: string): UniversityBranding | undefined => Object.hasOwn(reference.byId, id) ? reference.byId[id] : undefined

/** Display only: exact declared identities/aliases, never fuzzy matching or restoration of hidden names. */
export function schoolBranding(name: string, schools?: readonly SchoolInfo[]): UniversityBranding | undefined {
  if (!name.trim() || name === '—') return
  const explicit = schools?.find(school => school.name === name)?.knowledgeId
  if (explicit !== undefined) return universityBrandingById(explicit)
  if (ambiguous.has(name)) return
  const english = Object.hasOwn(englishNames, name) ? englishNames[name] : undefined
  const id = english && Object.hasOwn(reference.byEnglish, english) ? reference.byEnglish[english] : undefined
  return id ? universityBrandingById(id) : undefined
}
