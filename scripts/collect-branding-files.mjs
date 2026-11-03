import { readFile, writeFile } from 'node:fs/promises'

// Resolve public Commons metadata only. Downloading/display approval is a separate, reviewed step.
const additional = process.argv.includes('--additional')
const candidates = JSON.parse(await readFile(`scripts/data/university-branding-${additional ? 'additional-' : ''}candidates.json`, 'utf8'))
const names = [...new Set(candidates.rows.flatMap(row => row.files.map(file => file.file)))]
const path = `scripts/data/university-branding-${additional ? 'additional-' : ''}files.json`
let previous
try { previous = JSON.parse(await readFile(path, 'utf8')) } catch { previous = { files: [], aliases: [] } }
const files = new Map(previous.files.map(file => [file.title, file])), aliases = new Map(previous.aliases)
const plain = value => String(value ?? '').replace(/<[^>]*>/g, '').replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#039;', "'").trim()
const cleanUrl = value => { if (!value) return undefined; const url = new URL(value); url.search = ''; return url.href }
const requested = names.map(name => `File:${name}`)
const pending = requested.filter(title => !files.has(aliases.get(title) ?? title))
for (let at = 0; at < pending.length; at += 20) {
  const query = new URLSearchParams({ action: 'query', titles: pending.slice(at, at + 20).join('|'), prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '256', redirects: '1', format: 'json' })
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, { headers: { 'User-Agent': 'PlanFlamescion/2.3.1 (https://github.com/Buroonya818/plan_Flamescion; logo source and attribution review)' }, redirect: 'error', signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`Commons metadata unavailable: ${response.status}`)
  const result = await response.json()
  if (!result.query?.pages || result.error) throw new Error('Commons metadata invalid')
  for (const entry of [...result.query.normalized ?? [], ...result.query.redirects ?? []]) aliases.set(entry.from, entry.to)
  for (const page of Object.values(result.query.pages)) {
    const info = page.imageinfo?.[0], meta = info?.extmetadata ?? {}
    files.set(page.title, { title: page.title, ...(info ? { width: info.width, height: info.height, bytes: info.size, originalUrl: cleanUrl(info.url), thumbnailUrl: cleanUrl(info.thumburl), commonsUrl: cleanUrl(info.descriptionurl), license: plain(meta.LicenseShortName?.value), licenseUrl: plain(meta.LicenseUrl?.value), artist: plain(meta.Artist?.value), credit: plain(meta.Credit?.value), description: plain(meta.ImageDescription?.value).slice(0, 4000), copyrighted: plain(meta.Copyrighted?.value), attributionRequired: plain(meta.AttributionRequired?.value), restrictions: plain(meta.Restrictions?.value) } : { missing: true }) })
  }
  await writeFile(path, JSON.stringify({ collectedAt: new Date().toISOString(), source: 'https://commons.wikimedia.org/', aliases: [...aliases], files: [...files.values()] }, null, 2) + '\n')
  console.log(`Resolved ${Math.min(at + 20, pending.length)}/${pending.length} remaining Commons files`)
}
console.log(JSON.stringify({ requested: requested.length, files: files.size, missing: [...files.values()].filter(file => file.missing).length, licenses: Object.fromEntries([...new Set([...files.values()].map(file => file.license))].map(license => [license, [...files.values()].filter(file => file.license === license).length])) }, null, 2))
