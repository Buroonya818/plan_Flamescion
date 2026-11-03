import reference from 'virtual:school-identities'
import englishNames from 'virtual:school-english'
import type { SchoolInfo } from '../types'

const ambiguous = new Set(reference.ambiguousNames)
/** Display-only exact identity, independent of crest availability. Explicit IDs never fall back to another campus. */
export function schoolReferenceId(name: string, schools?: readonly SchoolInfo[]): string | undefined {
  if (!name.trim() || name.trim() === '—') return
  const explicit = schools?.find(school => school.name === name)?.knowledgeId
  if (explicit !== undefined) return explicit
  if (ambiguous.has(name)) return
  const english = Object.hasOwn(englishNames, name) ? englishNames[name] : name
  return Object.hasOwn(reference.byEnglish, english) ? reference.byEnglish[english] : undefined
}
