import { Children, cloneElement, isValidElement, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'

export const LANGUAGES = [
  { value: 'zh-CN', label: '简体中文' }, { value: 'zh-TW', label: '繁體中文' },
  { value: 'en', label: 'English' }, { value: 'ja', label: '日本語' }, { value: 'de', label: 'Deutsch' },
] as const
export type Locale = typeof LANGUAGES[number]['value']
export const LANGUAGE_KEY = 'flamescion.language.v1'
const valid = (v: unknown): v is Locale => LANGUAGES.some(l => l.value === v)
let locale: Locale = 'zh-CN'
try { const stored = localStorage.getItem(LANGUAGE_KEY); if (valid(stored)) locale = stored } catch { /* Optional preference, never touches business data. */ }
const listeners = new Set<() => void>()
let revision = 0
let requestId = 0
let messages: Record<string, string> = {}
let patterns: { key: string; regex: RegExp }[] = []
const dictionaries = new Map<Locale, Promise<Record<string, string>>>()
function dictionary(value: Locale) {
  if (value === 'zh-CN') return Promise.resolve({} as Record<string, string>)
  let pending = dictionaries.get(value)
  if (!pending) {
    const load = value === 'zh-TW' ? import('virtual:ui-locale-zh-TW') : value === 'en' ? import('virtual:ui-locale-en') : value === 'ja' ? import('virtual:ui-locale-ja') : import('virtual:ui-locale-de')
    pending = new Promise<Record<string, string>>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Language loading timed out')), 15000)
      void load.then(module => resolve(module.default), reject).finally(() => clearTimeout(timer))
    }).catch(error => { dictionaries.delete(value); throw error })
    dictionaries.set(value, pending)
  }
  return pending
}
export const currentLocale = () => locale
/** Activate atomically only after that language is available; stale requests cannot overwrite a later choice. */
export async function setLocale(value: Locale, persist = true) {
  if (!valid(value)) return
  const request = ++requestId, next = await dictionary(value)
  if (request !== requestId) return
  messages = next
  patterns = Object.keys(messages).filter(k => /\{\d+\}/.test(k)).map(key => ({ key, regex: new RegExp('^' + key.split(/\{\d+\}/).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('([\\s\\S]*?)') + '$') }))
  locale = value
  revision++
  try { if (persist) localStorage.setItem(LANGUAGE_KEY, value) } catch { /* Language remains usable without storage. */ }
  if (typeof document !== 'undefined') { document.documentElement.lang = value; document.title = tr('留学申请规划') + ' · Flamescion' }
  listeners.forEach(listener => listener())
}
export async function initializeLocale() {
  try { await setLocale(locale, false) } catch { await setLocale('zh-CN', false) }
}
const version = () => revision
export function useLocale() {
  useSyncExternalStore(callback => { listeners.add(callback); return () => { listeners.delete(callback) } }, version, version)
  return locale
}
const traditionalOverrides: Record<string, string> = { 导出备份: '匯出備份', 导入备份: '匯入備份', 导出原始存档: '匯出原始存檔', 查看密码: '檢視密碼' }
export function tf(key: string, values: readonly unknown[]): string {
  const message = Object.hasOwn(messages, key) ? messages[key] : undefined
  const override = Object.hasOwn(traditionalOverrides, key) ? traditionalOverrides[key] : undefined
  const template = locale === 'zh-TW' ? override ?? message ?? key : locale === 'zh-CN' ? key : message ?? key
  return template.replace(/\{(\d+)\}/g, (_, index: string) => String(values[Number(index)] ?? ''))
}
export function tr(text: string): string {
  if (locale === 'zh-CN' || !text) return text
  const trimmed = text.trim()
  if (Object.hasOwn(messages, trimmed)) return text.replace(trimmed, () => tf(trimmed, []))
  for (const { key, regex } of patterns) {
    const match = trimmed.match(regex)
    if (match) return text.replace(trimmed, () => tf(key, match.slice(1)))
  }
  return text
}

/** Declarative JSX translation, not DOM mutation. Values / events are never rewritten.
 * User-authored text is explicitly marked data-verbatim and bypasses translation.
 */
export function Localized({ children }: { children: ReactNode }) {
  useLocale()
  function translate(node: ReactNode): ReactNode {
    if (typeof node === 'string') return tr(node)
    if (!isValidElement<Record<string, unknown>>(node)) return node
    const props = node.props
    if (props['data-verbatim']) return node
    const next: Record<string, unknown> = {}
    for (const key of ['title', 'aria-label', 'placeholder']) if (typeof props[key] === 'string') next[key] = tr(props[key])
    if (props.children !== undefined) next.children = Children.map(props.children as ReactNode, translate)
    return cloneElement(node, next)
  }
  return <>{Children.map(children, translate)}</>
}

export function LanguageSelector() {
  const selected = useLocale()
  const [loading, setLoading] = useState(false), [failed, setFailed] = useState(false)
  return <div className="language-control"><label>Language / 语言<select aria-label="Language / 语言" disabled={loading} aria-busy={loading} value={selected} onChange={async event => { const next = event.target.value as Locale; setLoading(true); setFailed(false); try { await setLocale(next) } catch { setFailed(true) } finally { setLoading(false) } }}>{LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}</select></label>{failed && <span role="alert">Language unavailable · 请重试</span>}</div>
}
