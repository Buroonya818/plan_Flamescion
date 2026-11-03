import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import catalog from '../data/universityThemes.json'
import review from '../../scripts/data/university-theme-review.json'
import { UNIVERSITIES } from '../data/universities'
import { schoolTheme, universityThemeById, UNIVERSITY_THEME_COUNT } from './universityThemes'
import { schoolBranding, universityBrandingById } from './universityBranding'
import { createInitialData, parseBackup } from './domain'
import { colorWaiting, waitingAppearance } from './waiting'
import { restrictedDetail } from './detailAccess'
import { serverStamped } from '../../server/handler'

const luminance = (hex: string) => hex.slice(1).match(/../g)!.map(value => parseInt(value, 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0)
const contrast = (a: string, b: string) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05)
describe('independent reviewed university colour themes', () => {
  it('covers every exact school independently of artwork and retains distinct colour facts, soft backgrounds and source evidence', () => {
    expect(UNIVERSITY_THEME_COUNT).toBe(258)
    expect(catalog.records.map(row => row.id).sort()).toEqual(UNIVERSITIES.map(row => row.id).sort())
    expect(review.status).toBe('reviewed')
    expect(Object.keys(review.choices).sort()).toEqual(UNIVERSITIES.map(row => row.id).sort())
    const choices = review.choices as Record<string, { accent: string; source: string; evidence: string }>
    const sources = readFileSync('public/university-themes/SOURCES.md', 'utf8')
    for (const theme of catalog.records) {
      expect(theme.accent).toBe(choices[theme.id].accent); expect(theme.background).not.toBe(theme.accent)
      expect(choices[theme.id].source).toMatch(/^https:\/\//); expect(choices[theme.id].evidence.length).toBeGreaterThan(40)
      expect(sources).toContain(`\`${theme.id}\``)
      const channels = theme.background.slice(1).match(/../g)!.map(value => parseInt(value, 16))
      expect(Math.min(...channels)).toBeGreaterThanOrEqual(215)
      expect(channels.reduce((sum, value) => sum + value, 0) / 3).toBeLessThan(245)
      for (const text of ['#242c3e', '#526277', '#225ea4', '#234f8d', '#b42318']) expect(contrast(theme.background, text)).toBeGreaterThanOrEqual(4.5)
    }
    expect(universityThemeById('gbr-universityofglasgow')?.accent).toBe('#011451')
    expect(universityThemeById('gbr-londonschoolofeconomicsandpoliticalsciencelse')?.accent).toBe('#e60000')
    expect(universityThemeById('hkg-chineseuniversityofhongkongcuhk')?.accent).toBe('#750f6d')
    expect(universityThemeById('hkg-hongkonguniversityofscienceandtechnology')?.accent).toBe('#2b6297')
    expect(universityThemeById('cityu-dongguan')?.accent).not.toBe('#94070a')
    expect(universityThemeById('swe-chalmersuniversityoftechnology')?.accent).toBe('#472dbe')
  })
  it('uses explicit IDs and unique exact multilingual identities, never approximate names or an unsupported parent-campus substitution', () => {
    for (const university of UNIVERSITIES) for (const name of new Set([university.nameEn, ...Object.values(university.names), ...university.aliases])) {
      const matches = UNIVERSITIES.filter(row => row.nameEn === name || Object.values(row.names).includes(name) || row.aliases.includes(name))
      expect(schoolTheme(name)?.id).toBe(matches.length === 1 ? university.id : undefined)
    }
    expect(schoolTheme('My archive', [{ name: 'My archive', code: 'x', knowledgeId: 'monash-malaysia' }])?.id).toBe('monash-malaysia')
    expect(schoolBranding('My archive', [{ name: 'My archive', code: 'x', knowledgeId: 'monash-malaysia' }])).toBeUndefined()
    expect(schoolTheme('哈佛大学', [{ name: '哈佛大学', code: 'x', knowledgeId: 'unknown-campus' }])).toBeUndefined()
    for (const name of ['—', ' — ', '', '  ', 'constructor', '__proto__', 'Definitely not Harvard']) expect(schoolTheme(name)).toBeUndefined()
    expect(schoolTheme('—', [{ name: '—', code: 'x', knowledgeId: 'usa-harvarduniversity' }])).toBeUndefined()
    for (const ids of [['gbr-universityofnottingham', 'nottingham-ningbo', 'nottingham-malaysia'], ['hkg-chineseuniversityofhongkongcuhk', 'cuhk-shenzhen'], ['hkg-hongkonguniversityofscienceandtechnology', 'hkust-guangzhou'], ['hkg-cityuniversityofhongkongcityuhk', 'cityu-dongguan']]) {
      const paths = ids.map(id => universityBrandingById(id)?.path)
      expect(paths.every(Boolean)).toBe(true)
      const first = readFileSync(`public${paths[0]}`)
      for (const path of paths.slice(1)) expect(readFileSync(`public${path}`).equals(first)).toBe(true)
    }
  })
  it('keeps explicit saving, old backups, inactive grey, Offer celebrations, frozen dates and hidden-school identity boundaries intact', () => {
    const data = createInitialData(), program = data.programs[0]
    program.waiting = { source: 'application' }; program.stages.application.date = '2026-10-01'
    const before = structuredClone(data), themed = colorWaiting(data, program.id, 'university')
    expect(schoolBranding('维拉诺瓦大学')).toBeUndefined()
    expect(schoolTheme('维拉诺瓦大学')?.id).toBe('usa-villanovauniversity')
    const theme = schoolTheme(program.school, data.schools)!
    expect(theme).toBeDefined(); expect(waitingAppearance(themed.programs[0], '2026-11-03', theme).background).toBe(theme.background)
    expect(data).toEqual(before); expect(before.programs[0].waiting).not.toHaveProperty('color')
    expect(parseBackup(themed)).toEqual(themed)
    expect(serverStamped(before, themed, Date.parse('2026-11-03T08:00:00Z'))).toEqual(themed)
    expect(waitingAppearance(themed.programs[0], '2026-09-01', theme).background).toBe('#edf0f3')
    const offer = structuredClone(themed.programs[0]); offer.stages.admission.status = 'Offer'; offer.stages.admission.offerDate = '2026-10-15'; offer.waiting!.frozen = { start: '2026-10-01', end: '2026-10-15', recorded: false }
    expect(waitingAppearance(offer, '2026-11-03', theme).offer).toBe(true)
    expect(offer.waiting!.frozen).toEqual({ start: '2026-10-01', end: '2026-10-15', recorded: false })
    const hidden = restrictedDetail(themed, ['school'])
    expect(schoolTheme(hidden.programs[0].school, hidden.schools)).toBeUndefined()
    expect(waitingAppearance(hidden.programs[0], '2026-11-03').background).toBe('#deedff')
  })
})
