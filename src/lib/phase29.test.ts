import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import branding from '../data/universityBranding.json'
import { UNIVERSITY_BRANDING_COUNT } from '../data/universityBrandingCount'
import reviewed from '../../scripts/data/university-branding-review.json'
import downloads from '../../scripts/data/university-branding-downloads.json'
import review260 from '../../scripts/data/university-branding260-review.json'
import { createInitialData, parseBackup } from './domain'
import { restrictedDetail } from './detailAccess'
import { colorWaiting, selectWaiting, waitingAppearance } from './waiting'
import { schoolBranding, universityBrandingById } from './universityBranding'
import { serverStamped } from '../../server/handler'
import { UNIVERSITIES } from '../data/universities'

describe('reviewed university marks and waiting appearance', () => {
  it('publishes only reviewed raster files with intact source hashes and pale readable colors', () => {
    expect(branding.records).toHaveLength(221)
    expect(UNIVERSITY_BRANDING_COUNT).toBe(branding.records.length)
    expect(readdirSync('public/university-logos').filter(file => file.endsWith('.png')).sort()).toEqual(branding.records.map(row => `${row.id}.png`).sort())
    const sourceById = new Map(downloads.records.map(row => [row.id, row]))
    for (const row of branding.records) {
      expect(Object.hasOwn(reviewed.excluded, row.id)).toBe(false)
      const bytes = readFileSync(`public${row.path}`), source = sourceById.get(row.id)!
      expect(bytes.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(source.sha256)
      expect(Math.max(row.width, row.height)).toBeLessThanOrEqual(192)
      expect(row.background).toMatch(/^#[0-9a-f]{6}$/)
      expect(row.background.match(/[0-9a-f]{2}/g)!.every(channel => parseInt(channel, 16) >= 229)).toBe(true)
      if (source.sourceType === 'user-provided') {
        expect(source.source).toBe('user-provided')
        expect(source.sourceFile).toMatch(/^Schools\//)
        expect(source.license).toBe('User-provided; licensing not independently verified')
        expect(source.originalSha256).toMatch(/^[a-f0-9]{64}$/)
      } else {
        expect(source.source).toMatch(/^https:\/\/commons\.wikimedia\.org\//)
        expect(source.license).toMatch(/Public domain|CC0|CC BY/)
      }
    }
    expect(branding.records.filter(row => sourceById.get(row.id)?.sourceType === 'user-provided')).toHaveLength(25)
    expect(readFileSync('public/university-logos/ATTRIBUTION.md', 'utf8')).toContain('CC BY-SA')
    expect(readFileSync('public/university-logos/ATTRIBUTION.md', 'utf8')).toContain('用户提供')
  })

  it('adds only six reviewed exact-identity marks and keeps unresolved source/licence candidates unpublished', () => {
    const added = Object.keys(review260.accepted)
    expect(added).toHaveLength(6)
    for (const id of added) { expect(universityBrandingById(id)).toBeDefined(); expect(downloads.records.find(row => row.id === id)?.source).toMatch(/^https:\/\/commons\.wikimedia\.org\//) }
    expect(downloads.records.find(row => row.id === 'usa-rutgersthestateuniversityofnewjerseynewbrunswick')?.sourceFile).toBe('File:Rutgers University New Brunswick logotype.svg')
    expect(universityBrandingById('nzl-universityofauckland')).toBeUndefined()
    expect(universityBrandingById('swe-kthroyalinstituteoftechnology')).toBeUndefined()
    expect(review260.rejectedCandidate['nzl-universityofauckland'].reason).toContain('CC BY-SA 4.0')
  })

  it('uses explicit IDs or unambiguous exact aliases without restoring a hidden school or borrowing a different campus', () => {
    expect(schoolBranding('帝国理工学院')?.id).toBe('gbr-imperialcollegelondon')
    expect(schoolBranding('Imperial College London')).toEqual(schoolBranding('帝国理工学院'))
    expect(schoolBranding('My archive name', [{ name: 'My archive name', code: 'x', knowledgeId: 'gbr-imperialcollegelondon' }])?.id).toBe('gbr-imperialcollegelondon')
    expect(schoolBranding('—', [{ name: '—', code: 'x', knowledgeId: 'gbr-imperialcollegelondon' }])).toBeUndefined()
    expect(schoolBranding('哈佛大学', [{ name: '哈佛大学', code: 'x', knowledgeId: 'unknown-campus' }])).toBeUndefined()
    expect(schoolBranding('constructor')).toBeUndefined()
    expect(schoolBranding('Unknown school')).toBeUndefined()
    expect(universityBrandingById('monash-malaysia')).toBeUndefined()
    expect(universityBrandingById('aus-monashuniversity')).toBeDefined()
    for (const university of UNIVERSITIES.filter(row => universityBrandingById(row.id))) {
      for (const name of new Set([university.nameEn, ...Object.values(university.names), ...university.aliases])) {
        const matches = UNIVERSITIES.filter(row => row.nameEn === name || Object.values(row.names).includes(name) || row.aliases.includes(name))
        expect(schoolBranding(name)?.id).toBe(matches.length === 1 ? university.id : undefined)
      }
    }
  })

  it('strictly round-trips the optional theme without inventing defaults, changing business timestamps or revealing a protected school', () => {
    const initial = createInitialData(), id = initial.programs[0].id
    initial.programs[0].stages.application.date = '2026-10-01'
    const selected = selectWaiting(initial, id, 'application', '2026-11-02')
    const before = structuredClone(selected), themed = colorWaiting(selected, id, 'university')
    expect(themed.updatedAt).toBe(before.updatedAt)
    expect(themed.programs[0].updatedAt).toBe(before.programs[0].updatedAt)
    expect(parseBackup(themed)).toEqual(themed)
    const saved = serverStamped(before, themed, Date.parse('2026-11-02T15:00:00.000Z'))
    expect(saved.updatedAt).toBe(before.updatedAt); expect(saved.programs[0].updatedAt).toBe(before.programs[0].updatedAt)
    expect(saved.programs[0].waiting?.color).toBe('university')
    expect(colorWaiting(themed, id, 'university')).toBe(themed)
    expect(waitingAppearance(themed.programs[0], '2026-11-02', { background: '#e7edf6' }).background).toBe('#e7edf6')
    expect(waitingAppearance(themed.programs[0], '2026-09-01', { background: '#e7edf6' }).background).toBe('#edf0f3')
    const hidden = restrictedDetail(themed, ['school'])
    expect(schoolBranding(hidden.programs[0].school, hidden.schools)).toBeUndefined()
    expect(waitingAppearance(hidden.programs[0], '2026-11-02').background).toBe('#deedff')
    const invalid = structuredClone(themed); (invalid.programs[0].waiting as any).color = 'https://untrusted/logo.png'
    expect(() => parseBackup(invalid)).toThrow()
    expect(selected.programs[0].waiting).not.toHaveProperty('color')
  })
})
