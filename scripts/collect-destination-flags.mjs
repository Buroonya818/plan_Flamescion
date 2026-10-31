// Development-only vendoring of flag-icons (MIT), not a runtime dependency.
import { mkdir, writeFile } from 'node:fs/promises'
const version = 'v7.5.0'
const base = `https://raw.githubusercontent.com/lipis/flag-icons/${version}/`
const flags = 'ae at au ca ch cn de dk es fi fr gb hk it jp kr mo my nl nz ru sg se th us eu'.split(' ')
await mkdir('public/flags', { recursive: true })
for (const flag of flags) {
  const response = await fetch(`${base}flags/4x3/${flag}.svg`, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`Flag ${flag} HTTP ${response.status}`)
  const svg = await response.text()
  if (!svg.includes('<svg') || /<script|<foreignObject|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i.test(svg)) throw new Error(`Unexpected active/external content: ${flag}`)
  await writeFile(`public/flags/${flag}.svg`, svg)
}
const response = await fetch(`${base}LICENSE`)
if (!response.ok) throw new Error(`License HTTP ${response.status}`)
await writeFile('public/flags/LICENSE', await response.text())
console.log('Vendored 26 flag-icons SVGs:', version, '(MIT); no runtime network requests.')
