import catalog from '../data/universityThemes.json'
import type { SchoolInfo } from '../types'
import { schoolReferenceId } from './schoolIdentity'

export interface UniversityTheme { id: string; accent: string; background: string }
const byId = new Map<string, UniversityTheme>(catalog.records.map(row => [row.id, row]))
export const UNIVERSITY_THEME_COUNT = byId.size
export const universityThemeById = (id: string): UniversityTheme | undefined => byId.get(id)
export function schoolTheme(name: string, schools?: readonly SchoolInfo[]): UniversityTheme | undefined {
  const id = schoolReferenceId(name, schools)
  return id ? universityThemeById(id) : undefined
}
