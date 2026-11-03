import reference from 'virtual:university-branding'
import type { SchoolInfo } from '../types'
import { schoolReferenceId } from './schoolIdentity'

export interface UniversityBranding { id: string; path: string; width: number; height: number; accent: string; background: string }
export const UNIVERSITY_BRANDING_COUNT = Object.keys(reference.byId).length
export const universityBrandingById = (id: string): UniversityBranding | undefined => Object.hasOwn(reference.byId, id) ? reference.byId[id] : undefined

/** Display only: exact declared identities/aliases, never fuzzy matching or restoration of hidden names. */
export function schoolBranding(name: string, schools?: readonly SchoolInfo[]): UniversityBranding | undefined {
  const id = schoolReferenceId(name, schools)
  return id ? universityBrandingById(id) : undefined
}
