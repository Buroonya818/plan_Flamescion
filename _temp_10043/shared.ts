import source from './data/catalog.json' with { type: 'json' }

export const CATALOG = source.schools
export const COHORTS = ['22', '23', '24', '25', '26', 'alumni', 'parent'] as const
export type Cohort = typeof COHORTS[number]
export type Support = 'green' | 'blue'
export interface Publication { id: string; version: string; sha256: string; sourceSha256: string; pages: number; publishedAt: string }
export interface Signer { cohort: Cohort; schoolId: string; major: string; studentId: string; name: string; signature: string; signatureMethod: 'draw' | 'text' | 'image' }
export interface SignatureRecord extends Signer { id: string; kind: Support; publication: Publication; submittedAt: string; autoConsent: boolean; privacyConsent: true; termsVersion: 1; receiptHash: string; requestHash: string; duplicateKey: string | null }
export interface SignatureView extends Omit<SignatureRecord, 'receiptHash' | 'requestHash' | 'duplicateKey'> { effective: boolean }
export interface Suggestion { id: string; publication: Publication; submittedAt: string; content: string }
export const schoolFor = (id: string) => CATALOG.find(school => school.id === id)
export function maskId(value: string) {
  const chars = [...value]
  return chars.length > 2 ? chars[0] + '*'.repeat(chars.length - 2) + chars.at(-1) : '*'.repeat(chars.length)
}
export function maskName(value: string) {
  const words = value.trim().split(/\s+/u)
  if (words.length < 2) return '*'.repeat([...value].length)
  return words.map((word, index) => index === 0 ? [...word][0] + '*'.repeat(Math.max(0, [...word].length - 1)) : index === words.length - 1 ? '*'.repeat(Math.max(0, [...word].length - 1)) + [...word].at(-1) : '*'.repeat([...word].length)).join(' ')
}
export function effective(record: Pick<SignatureRecord, 'kind' | 'publication'>, publication: Publication | null) { return !!publication && (record.kind === 'green' || record.publication.id === publication.id) }
