import type { SchoolInfo } from '../types'
import type { Locale } from './i18n'
import { UNIVERSITIES } from '../data/universities'

/** Display only: never migrate archives, infer by acronym, or restore hidden names. */
export function schoolDisplay(name: string, schools: readonly SchoolInfo[] | undefined, locale: Locale): string {
  if (locale !== 'en' || name === '—') return name
  const explicit = schools?.find(s => s.name === name)?.nameEn
  if (explicit) return explicit
  return UNIVERSITIES.find(u => Object.values(u.names).includes(name) || u.aliases.includes(name))?.nameEn ?? name
}
