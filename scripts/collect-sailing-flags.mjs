import { mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

await mkdir('public/sailing-flags', { recursive: true })
const records = []
for (const code of ['id', 'in']) {
  const source = `https://raw.githubusercontent.com/lipis/flag-icons/v7.5.0/flags/4x3/${code}.svg`
  const response = await fetch(source, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(`Flag unavailable: ${response.status}`)
  records.push({ code, source, bytes: Buffer.from(await response.arrayBuffer()), license: 'MIT', author: 'flag-icons contributors', licenseUrl: 'https://github.com/lipis/flag-icons/blob/v7.5.0/LICENSE' })
}
const source = 'https://commons.wikimedia.org/wiki/File:Flag_of_Chinese_Taipei_for_Olympic_Games.svg'
const query = new URLSearchParams({ action: 'query', titles: 'File:Flag of Chinese Taipei for Olympic Games.svg', prop: 'imageinfo', iiprop: 'url|extmetadata', format: 'json' })
const response = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, { signal: AbortSignal.timeout(30000) })
if (!response.ok) throw new Error(`Olympic flag metadata: ${response.status}`)
const result = await response.json(), info = Object.values(result.query?.pages ?? {})[0]?.imageinfo?.[0]
if (info?.extmetadata?.LicenseShortName?.value !== 'Public domain') throw new Error('Unverified flag license')
const url = new URL(info.url)
if (url.hostname !== 'upload.wikimedia.org' || url.protocol !== 'https:') throw new Error('Unexpected image host')
url.search = ''
const image = await fetch(url, { signal: AbortSignal.timeout(30000) })
if (!image.ok) throw new Error(`Olympic flag image: ${image.status}`)
records.push({ code: 'tpe', source, bytes: Buffer.from(await image.arrayBuffer()), license: 'Public domain', author: 'Pixeltoo; updated by Zscout370', licenseUrl: 'https://commons.wikimedia.org/wiki/Commons:Public_domain', restrictions: 'insignia; trademarked; Olympic symbols remain subject to separate restrictions' })
for (const row of records) {
  const svg = row.bytes.toString('utf8')
  if (!svg.includes('<svg') || /<script|<foreignObject|<!ENTITY|\bon\w+\s*=|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)|url\s*\(\s*["']?(?:https?:|data:|\/\/)/i.test(svg)) throw new Error(`Active or external SVG content: ${row.code}`)
  row.path = `/sailing-flags/${row.code}.svg`
  row.sha256 = createHash('sha256').update(row.bytes).digest('hex')
  await writeFile(`public${row.path}`, row.bytes)
  delete row.bytes
}
await writeFile('scripts/data/sailing-flags-sources.json', JSON.stringify({ checkedAt: new Date().toISOString(), records }, null, 2) + '\n')
await writeFile('public/sailing-flags/ATTRIBUTION.md', '# 启航地图旗帜来源\n\n仅用于地点选择，不代表任何组织背书。中华台北奥运旗作为中国台湾出发地的指定识别图，未改绘图案；奥运标志、徽章及商标另有法律限制。其余既有旗帜沿用 /flags/LICENSE。\n\n' + records.map(r => `- ${r.path}: [来源](${r.source}); ${r.author}; [${r.license}](${r.licenseUrl}); SHA256 ${r.sha256}${r.restrictions ? `; ${r.restrictions}` : ''}`).join('\n') + '\n')
console.log(JSON.stringify({ flags: records.map(r => r.code) }))
