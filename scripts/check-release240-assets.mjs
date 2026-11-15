import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'

const branding = JSON.parse(readFileSync('src/data/universityBranding.json', 'utf8'))
const themes = JSON.parse(readFileSync('src/data/universityThemes.json', 'utf8'))
if (branding.records.length !== 221 || themes.records.length !== 258) throw new Error('Unexpected reviewed catalog sizes')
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
const countries = jsCss.flatMap(file => file.match(/^_virtual_sailing-cities-([A-Z]{2})-/)?.[1] ?? []).sort()
if (countries.join(',') !== 'CN,DE,ES,FR,GB,HK,ID,IN,MO,MY,SG,TW,US') throw new Error('Country chunks missing or duplicated')
const textureFiles = readdirSync('dist/assets').filter(file => /^sailing-earth-.*\.png$/.test(file))
if (textureFiles.length !== 1) throw new Error('Expected exactly one shared earth texture')
const texture = readFileSync(`dist/assets/${textureFiles[0]}`), textureInfo = JSON.parse(readFileSync('scripts/data/sailing-texture.json', 'utf8'))
if (texture.length !== textureInfo.bytes || createHash('sha256').update(texture).digest('hex') !== textureInfo.sha256) throw new Error('Reviewed earth texture differs in dist')
console.log(JSON.stringify({ crests: branding.records.length, themes: themes.records.length, entries: hashes, jsCssAssets: jsCss.length, sailingChunks: chunks, countries, texture: { file: textureFiles[0], bytes: texture.length, sha256: textureInfo.sha256 }, files: readdirSync('dist').sort() }, null, 2))
