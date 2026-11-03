import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import downloads from '../../scripts/data/university-branding-downloads.json'
import review from '../../scripts/data/university-branding-review.json'
import locations from '../data/sailingLocations.json'
import { UNIVERSITIES } from '../data/universities'
import { universityBrandingById } from './universityBranding'
import { universityThemeById } from './universityThemes'

const shared = [
  ['gbr-universityofnottingham', 'nottingham-ningbo', 'nottingham-malaysia'],
  ['hkg-chineseuniversityofhongkongcuhk', 'cuhk-shenzhen'],
  ['hkg-hongkonguniversityofscienceandtechnology', 'hkust-guangzhou'],
  ['hkg-cityuniversityofhongkongcityuhk', 'cityu-dongguan'],
]

describe('2.4.1 supplied artwork provenance and exact sharing', () => {
  it('shares only the requested bytes while preserving separate institution IDs, locations and colour records', () => {
    for (const ids of shared) {
      const records = ids.map(id => downloads.records.find(row => row.id === id)!)
      expect(new Set(records.map(row => row.path)).size).toBe(ids.length)
      expect(new Set(records.map(row => row.sha256)).size).toBe(1)
      expect(new Set(ids.map(id => { const point = locations.records.find(row => row.id === id)!; return `${point.latitude},${point.longitude}` })).size).toBe(ids.length)
      for (const record of records) {
        expect(universityBrandingById(record.id)?.path).toBe(record.path)
        expect(universityThemeById(record.id)?.id).toBe(record.id)
        expect(record.sharedWith?.sort()).toEqual(ids.filter(id => id !== record.id).sort())
        expect(UNIVERSITIES.find(row => row.id === record.id)).toBeDefined()
      }
    }
  })

  it('replaces Nottingham, keeps readable rejection history and never invents Commons or open licensing for owner files', () => {
    const nottingham = downloads.records.find(row => row.id === 'gbr-universityofnottingham')!
    expect(nottingham.sha256).not.toBe(review.replaced['gbr-universityofnottingham'].previousSha256)
    expect(nottingham.previousSha256).toBe(review.replaced['gbr-universityofnottingham'].previousSha256)
    const attribution = readFileSync('public/university-logos/ATTRIBUTION.md', 'utf8')
    for (const record of downloads.records.filter(row => row.sourceType === 'user-provided')) {
      expect(record.source).toBe('user-provided')
      expect(record.licenseUrl).toBe('')
      expect(record.license).toBe('User-provided; licensing not independently verified')
      expect(attribution).toContain(record.originalSha256!)
    }
    for (const id of ['gbr-ucl', 'gbr-universityofedinburgh', 'usa-purdueuniversity', 'aus-universityofnewsouthwalesunswsydney']) {
      const retired = (review.retiredExclusions as Record<string, unknown>)[id] as { reason: string }
      expect(retired.reason.length).toBeGreaterThan(40)
      expect(Object.keys(retired).some(key => /^\d+$/.test(key))).toBe(false)
      expect(Object.hasOwn(review.excluded, id)).toBe(false)
    }
  })
})
