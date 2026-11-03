import type { Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DESTINATIONS } from '../src/data/destinations'

/** Compile display-only references instead of loading the ranking/CPT catalog on startup. */
export function referenceUiPlugin(): Plugin {
  const names = 'virtual:school-english', flags = 'virtual:destination-flags', branding = 'virtual:university-branding', identities = 'virtual:school-identities'
  return {
    name: 'flamescion-reference-ui',
    resolveId(id) { if (id === names || id === flags || id === branding || id === identities) return '\0' + id },
    load(id) {
      if (id === '\0' + branding) {
        const source = JSON.parse(readFileSync(resolve('src/data/universityBranding.json'), 'utf8')) as { version: number; records: { id: string; path: string; width: number; height: number; accent: string; background: string }[] }
        if (source.version !== 1) throw new Error('Unsupported branding catalog')
        return `export default ${JSON.stringify({ byId: Object.fromEntries(source.records.map(row => [row.id, row])) })}`
      }
      if (id === '\0' + identities) {
        const catalog = JSON.parse(readFileSync(resolve('src/data/universities.json'), 'utf8')) as { id: string; nameEn: string; names: Record<string, string>; aliases: string[] }[]
        const matches = new Map<string, string | null>()
        // Ambiguous exact aliases must never silently borrow another institution's identity.
        for (const university of catalog) for (const name of [university.nameEn, ...Object.values(university.names), ...university.aliases]) {
          if (!matches.has(name)) matches.set(name, university.id)
          else if (matches.get(name) !== university.id) matches.set(name, null)
        }
        const byEnglish = Object.fromEntries(catalog.map(row => [row.nameEn, row.id]))
        return `export default ${JSON.stringify({ byEnglish, ambiguousNames: [...matches].filter(([, id]) => id === null).map(([name]) => name) })}`
      }
      if (id === '\0' + names) {
        const entries = JSON.parse(readFileSync(resolve('src/data/universities.json'), 'utf8')) as { nameEn: string; names: Record<string, string>; aliases: string[] }[]
        const map = new Map<string, string>()
        // Preserve first-exact-match semantics, including intentional alias collisions.
        for (const u of entries) for (const name of [...Object.values(u.names), ...u.aliases]) if (!map.has(name)) map.set(name, u.nameEn)
        return `export default ${JSON.stringify(Object.fromEntries(map))}`
      }
      if (id === '\0' + flags) {
        const entries = DESTINATIONS.map(d => {
          const code = d.alpha2.toLowerCase(), svg = readFileSync(resolve(`public/flags/${code}.svg`), 'utf8').replaceAll('\r\n', '\n'), bytes = Buffer.from(svg)
          if (!svg.includes('<svg') || /<script|<foreignObject|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i.test(svg)) throw new Error('Unsafe flag source')
          // Tiny flags arrive with their UI chunk instead of 25 image round-trips; large artwork stays separate.
          return [code, bytes.length <= 4096 ? `data:image/svg+xml;base64,${bytes.toString('base64')}` : `/flags/${code}.svg`]
        })
        return `export default ${JSON.stringify(Object.fromEntries(entries))}`
      }
    },
  }
}
