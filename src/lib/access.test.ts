import { describe, expect, it, vi } from 'vitest'
import { AUTH_KEY, DETAIL_ACCESS_KEY, VIEWER_KEY, detailPasswordRequired, grantLocalDetail, localDetailGranted, localHiddenFields, revokeLocalDetail } from './auth'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { PasswordInput } from '../components/PasswordInput'
import { setLocale } from './i18n'
import { SENSITIVE_FIELDS } from './detailAccess'

describe('local detail protection and password controls', () => {
  it('keeps missing legacy settings protected and accepts only explicit boolean settings', () => {
    expect(detailPasswordRequired({ getItem: () => null })).toBe(true)
    expect(detailPasswordRequired({ getItem: key => key === DETAIL_ACCESS_KEY ? '{"version":1,"passwordRequired":false}' : null })).toBe(false)
    for (const raw of ['false', '{}', '{"version":1,"passwordRequired":"false"}', '{bad']) expect(() => detailPasswordRequired({ getItem: () => raw })).toThrow()
  })
  it('upgrades old selections to all fields, retains current explicit choices and preserves disabled protection', () => {
    expect(localHiddenFields({ getItem: () => null })).toEqual(SENSITIVE_FIELDS)
    const old = { getItem: () => '{"version":1,"passwordRequired":false,"hiddenFields":["program"]}' }
    expect(localHiddenFields(old)).toEqual(SENSITIVE_FIELDS)
    expect(detailPasswordRequired(old)).toBe(false)
    expect(localHiddenFields({ getItem: () => '{"version":1,"policyVersion":2,"passwordRequired":true,"hiddenFields":["program"]}' })).toEqual(['program'])
    for (const hiddenFields of [null, ['unknown'], ['school', 'school']]) {
      const storage = { getItem: () => JSON.stringify({ version: 1, passwordRequired: false, hiddenFields }) }
      expect(() => localHiddenFields(storage)).toThrow()
      expect(() => detailPasswordRequired(storage)).toThrow()
    }
  })
  it('keeps unlock grants in memory and invalidates them on changes to any security record', () => {
    const values = new Map<string, string>()
    vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null })
    try {
      revokeLocalDetail(); expect(localDetailGranted()).toBe(false)
      for (const key of [AUTH_KEY, VIEWER_KEY, DETAIL_ACCESS_KEY]) {
        grantLocalDetail(); expect(localDetailGranted()).toBe(true)
        values.set(key, `changed-${key}`); expect(localDetailGranted()).toBe(false)
      }
      grantLocalDetail(); revokeLocalDetail(); expect(localDetailGranted()).toBe(false)
    } finally { revokeLocalDetail(); vi.unstubAllGlobals() }
  })
  it.each([['zh-CN', '显示密码'], ['zh-TW', '顯示密碼'], ['en', 'Show password'], ['ja', 'パスワードを表示'], ['de', 'Passwort anzeigen']] as const)('starts masked with a non-submit accessible toggle in %s', async (locale, label) => {
    try {
      await setLocale(locale)
      const html = renderToStaticMarkup(createElement(PasswordInput, { label: '管理员密码', required: true, minLength: 6, maxLength: 256, autoComplete: 'current-password', disabled: true }))
      expect(html).toContain('type="password"')
      expect(html).toContain('type="button"')
      expect(html).toContain(`aria-label="${label}"`)
      expect(html).toContain('aria-pressed="false"')
      expect(html).toContain('aria-controls=')
      expect(html).toContain('disabled=""')
      expect(html).toContain('minLength="6"')
    } finally { await setLocale('zh-CN') }
  })
})
