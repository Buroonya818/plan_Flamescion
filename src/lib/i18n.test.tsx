import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { currentLocale, Localized, setLocale, tf, tr } from './i18n'
import { messages } from '../locales/messages'
afterEach(() => setLocale('zh-CN'))
describe('UI localization', () => {
  it.each([['en', 'Administrator mode'], ['ja', '管理者モード'], ['de', 'Administratormodus']] as const)('%s translates text, attributes and interpolated confirmations', async (locale, expected) => {
    await setLocale(locale)
    expect(tr('管理员模式')).toBe(expected)
    expect(tr('确定删除「保存」及其 2 个专业的所有进度吗？保存配置后生效，无法撤销，请先导出备份。')).toContain('保存')
    expect(tr('确定删除「MSc $&」及其 2 个专业的所有进度吗？保存配置后生效，无法撤销，请先导出备份。')).toContain('MSc $&')
    expect(tf('档位名称 {0}', [3])).toContain('3')
    const html = renderToStaticMarkup(<Localized><button aria-label="管理员模式">管理员模式</button><span data-verbatim>管理员模式</span><input value="管理员模式" readOnly /></Localized>)
    expect(html).toContain(`aria-label="${expected}"`)
    expect(html).toContain('data-verbatim="true">管理员模式')
    expect(html).toContain('value="管理员模式"')
  })
  it('uses precompiled Traditional Chinese, retaining explicit original text', async () => {
    await setLocale('zh-TW')
    await vi.waitFor(() => expect(tr('管理员模式')).toBe('管理員模式'))
    expect(currentLocale()).toBe('zh-TW')
    expect(renderToStaticMarkup(<Localized><span data-verbatim>申请总览</span></Localized>)).toContain('申请总览')
  })
  it('has three nonempty translations for every catalog message, preserving text not in the catalog', async () => {
    for (const row of Object.values(messages)) expect(row.every(v => typeof v === 'string' && v.length > 0)).toBe(true)
    await setLocale('de')
    expect(tr('我自己的专业名称')).toBe('我自己的专业名称')
    expect(tr('金额必须是非负的有限数字，未填写请留空。')).not.toContain('金额')
  })
  it('activates only the latest language choice and keeps confirmed locale state consistent', async () => {
    await Promise.all([setLocale('de'), setLocale('ja'), setLocale('en')])
    expect(currentLocale()).toBe('en'); expect(tr('管理员模式')).toBe('Administrator mode')
    await Promise.all([setLocale('de'), setLocale('zh-CN')])
    expect(currentLocale()).toBe('zh-CN'); expect(tr('管理员模式')).toBe('管理员模式')
  })
})
