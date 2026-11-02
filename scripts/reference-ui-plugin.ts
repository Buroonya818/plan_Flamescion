import type { Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { DESTINATIONS } from '../src/data/destinations'

/** Compile display-only references instead of loading the ranking/CPT catalog on startup. */
export function referenceUiPlugin(): Plugin {
  const names = 'virtual:school-english', flags = 'virtual:destination-flags'
  return {
    name: 'flamescion-reference-ui',
    resolveId(id) { if (id === names || id === flags) return '\0' + id },
    load(id) {
      if (id === '\0' + names) {
        const entries = JSON.parse(readFileSync(resolve('src/data/universities.json'), 'utf8')) as { nameEn: string; names: Record<string, string>; aliases: string[] }[]
        const map = new Map<string, string>()
        // Preserve first-exact-match semantics, including intentional alias collisions.
        for (const u of entries) for (const name of [...Object.values(u.names), ...u.aliases]) if (!map.has(name)) map.set(name, u.nameEn)
        return `export default ${JSON.stringify(Object.fromEntries(map))}`
      }
      if (id === '\0' + flags) {
        const entries = DESTINATIONS.map(d => {
          const code = d.alpha2.toLowerCase(), bytes = readFileSync(resolve(`public/flags/${code}.svg`)), svg = bytes.toString('utf8')
          if (!svg.includes('<svg') || /<script|<foreignObject|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i.test(svg)) throw new Error('Unsafe flag source')
          // Tiny flags arrive with their UI chunk instead of 25 image round-trips; large artwork stays separate.
          return [code, bytes.length <= 4096 ? `data:image/svg+xml;base64,${bytes.toString('base64')}` : `/flags/${code}.svg`]
        })
        return `export default ${JSON.stringify(Object.fromEntries(entries))}`
      }
    },
  }
}
