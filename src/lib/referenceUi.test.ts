import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import flagAssets from 'virtual:destination-flags'
import englishNames from 'virtual:school-english'
import { UNIVERSITIES } from '../data/universities'
import { DESTINATIONS } from '../data/destinations'
import { schoolDisplay } from './schoolDisplay'

describe('compiled lightweight display references', () => {
  it('preserves every exact name/alias and first-match collision without importing rankings into the display module', () => {
    const names = new Set(UNIVERSITIES.flatMap(u => [...Object.values(u.names), ...u.aliases]))
    expect(Object.keys(englishNames)).toHaveLength(names.size)
    for (const name of names) {
      const original = UNIVERSITIES.find(u => Object.values(u.names).includes(name) || u.aliases.includes(name))!.nameEn
      expect(schoolDisplay(name, undefined, 'en')).toBe(original)
    }
    expect(schoolDisplay('Unknown __proto__', undefined, 'en')).toBe('Unknown __proto__')
    expect(schoolDisplay('constructor', undefined, 'en')).toBe('constructor')
    expect(schoolDisplay('—', [{ name: '—', code: 'x', nameEn: 'Never restore hidden' }], 'en')).toBe('—')
  })
  it('inlines 25 small self-hosted SVG flags with canonical LF bytes, keeps artwork intact and never adds an external image or EU flag', () => {
    expect(Object.keys(flagAssets)).toHaveLength(26)
    expect(flagAssets.es).toBe('/flags/es.svg')
    expect(flagAssets.eu).toBeUndefined()
    let inline = 0
    for (const d of DESTINATIONS) {
      const code = d.alpha2.toLowerCase(), value = flagAssets[code]
      if (!value.startsWith('data:')) continue
      inline++
      const bytes = Buffer.from(value.slice('data:image/svg+xml;base64,'.length), 'base64')
      expect(bytes.equals(Buffer.from(readFileSync(`public/flags/${code}.svg`, 'utf8').replaceAll('\r\n', '\n')))).toBe(true)
      expect(bytes.toString('utf8')).not.toMatch(/<script|<foreignObject|https?:\/\/(?!www.w3.org)/i)
    }
    expect(inline).toBe(25)
  })
})
