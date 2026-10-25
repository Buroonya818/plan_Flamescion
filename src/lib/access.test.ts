import { describe, expect, it } from 'vitest'
import { DETAIL_ACCESS_KEY, detailPasswordRequired } from './auth'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { PasswordInput } from '../components/PasswordInput'
import { setLocale } from './i18n'

describe('local detail protection and password controls', () => {
  it('keeps missing legacy settings protected and accepts only explicit boolean settings', () => {
    expect(detailPasswordRequired({ getItem: () => null })).toBe(true)
    expect(detailPasswordRequired({ getItem: key => key === DETAIL_ACCESS_KEY ? '{"version":1,"passwordRequired":false}' : null })).toBe(false)
    for (const raw of ['false', '{}', '{"version":1,"passwordRequired":"false"}', '{bad']) expect(() => detailPasswordRequired({ getItem: () => raw })).toThrow()
  })
  it.each([['zh-CN', '显示密码'], ['zh-TW', '顯示密碼'], ['en', 'Show password'], ['ja', 'パスワードを表示'], ['de', 'Passwort anzeigen']] as const)('starts masked with a non-submit accessible toggle in %s', (locale, label) => {
    try {
      setLocale(locale)
      const html = renderToStaticMarkup(createElement(PasswordInput, { label: '管理员密码', required: true, minLength: 6, maxLength: 256, autoComplete: 'current-password', disabled: true }))
      expect(html).toContain('type="password"')
      expect(html).toContain('type="button"')
      expect(html).toContain(`aria-label="${label}"`)
      expect(html).toContain('aria-pressed="false"')
      expect(html).toContain('aria-controls=')
      expect(html).toContain('disabled=""')
      expect(html).toContain('minLength="6"')
    } finally { setLocale('zh-CN') }
  })
})
