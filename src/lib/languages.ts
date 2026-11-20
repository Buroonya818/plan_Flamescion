export const LANGUAGES = [
  { value: 'zh-CN', label: '简体中文' }, { value: 'zh-TW', label: '繁體中文' },
  { value: 'en', label: 'English' }, { value: 'ja', label: '日本語' }, { value: 'de', label: 'Deutsch' },
] as const
export type Locale = typeof LANGUAGES[number]['value']
export const validLocale = (value: unknown): value is Locale => LANGUAGES.some(language => language.value === value)

export function systemLocale(language?: string): Locale {
  try {
    if (!language) return 'en'
    const { language: code, script, region } = new Intl.Locale(language.replaceAll('_', '-'))
    if (code === 'zh') {
      if (script === 'Hant') return 'zh-TW'
      if (script === 'Hans') return 'zh-CN'
      return ['TW', 'HK', 'MO'].includes(region ?? '') ? 'zh-TW' : 'zh-CN'
    }
    if (code === 'en' || code === 'ja' || code === 'de') return code
  } catch { /* An unrecognized browser locale is treated like any unsupported language. */ }
  return 'en'
}
