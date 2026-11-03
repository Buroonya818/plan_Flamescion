import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'

const branding = JSON.parse(readFileSync('src/data/universityBranding.json', 'utf8'))
const themes = JSON.parse(readFileSync('src/data/universityThemes.json', 'utf8'))
if (branding.records.length !== 191 || themes.records.length !== 258) throw new Error('Unexpected reviewed catalog sizes')
for (const record of branding.records) {
  if (!readFileSync(`public${record.path}`).equals(readFileSync(`dist${record.path}`))) throw new Error(`Crest differs in dist: ${record.id}`)
}
for (const path of ['university-themes/SOURCES.md', 'university-logos/ATTRIBUTION.md', 'sailing/ATTRIBUTION.md', 'sailing-flags/ATTRIBUTION.md', 'sailing-flags/tpe.svg', 'sailing-flags/id.svg', 'sailing-flags/in.svg']) {
  if (!existsSync(`dist/${path}`)) throw new Error(`Missing dist resource: ${path}`)
}
const html = readFileSync('dist/index.html', 'utf8')
const entries = [...html.matchAll(/(?:src|href)="(\/assets\/(?:index-|i18n-)[^"]+\.(?:js|css))"/g)].map(match => match[1])
if (!entries.length) throw new Error('No entry assets found')
const hashes = entries.map(path => {
  const bytes = readFileSync(`dist${path}`)
  return { path, bytes: bytes.length, gzip: gzipSync(bytes).length, sha256: createHash('sha256').update(bytes).digest('hex') }
})
const jsCss = readdirSync('dist/assets').filter(file => /\.(js|css)$/.test(file))
const chunks = jsCss.filter(file => /^(?:SailingMap|SailingGlobe)-/.test(file)).sort()
const mapDataIncluded = chunks.length === 2
if (!mapDataIncluded) throw new Error('Sailing lazy chunks missing')
console.log(JSON.stringify({ crests: branding.records.length, themes: themes.records.length, entries: hashes, jsCssAssets: jsCss.length, sailingChunks: chunks, files: readdirSync('dist').sort() }, null, 2))
