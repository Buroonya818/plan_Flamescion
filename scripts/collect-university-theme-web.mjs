import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

// Public institutional visual-reference research only. No applicant/account data; no page scripts, fonts or tracking execute.
const references = {
  'birmingham-dubai': 'https://www.birmingham.ac.uk/dubai',
  'cityu-dongguan': 'https://www.cityu-dg.edu.cn/en/location.html',
  gtiit: 'https://www.gtiit.edu.cn/en/about-us.aspx',
  'wenzhou-kean': 'https://www.wku.edu.cn/en/',
  'fra-universityofmontpellier': 'https://www.umontpellier.fr/en/',
  'fra-universityofstrasbourg': 'https://www.unistra.fr/',
  'monash-malaysia': 'https://www.monash.edu.my/',
  'southampton-malaysia': 'https://www.southamptonmalaysia.edu.my/',
  'cmu-qatar': 'https://www.qatar.cmu.edu/',
  'che-ethzurich': 'https://ethz.ch/staffnet/en/service/communication/corporate-design/colours.html',
  'deu-chariteuniversitatsmedizinberlin': 'https://www.charite.de/en/',
  'fin-universityofhelsinki': 'https://www.helsinki.fi/en/',
  'fra-aixmarseilleuniversity': 'https://www.univ-amu.fr/en',
  'fra-institutpolytechniquedeparis': 'https://www.ip-paris.fr/en',
  'gbr-londonschoolofhygieneandtropicalmedicinelshtm': 'https://www.lshtm.ac.uk/',
  'swe-chalmersuniversityoftechnology': 'https://www.chalmers.se/en/',
}
const directory = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-theme-web')
await mkdir(directory, { recursive: true })
const records = []
for (const [id, source] of Object.entries(references)) {
  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(25000), headers: { 'User-Agent': 'PlanFlamescion/2.4.0-pre1 (https://github.com/Buroonya818/plan_Flamescion; public visual reference)' } })
    if (!response.ok) { records.push({ id, source, status: response.status }); continue }
    const html = await response.text()
    await writeFile(join(directory, `${id}.html`), html)
    if (/<title>\s*Error\s*<\/title>/i.test(html) && /加载失败/.test(html)) throw new Error('Source returned an error page, not institutional content')
    const imageTags = [...html.matchAll(/<img\b[^>]*>/gi)].map(match => match[0]).filter(tag => /logo|brand|crest|emblem|header/i.test(tag)).slice(0, 12)
    const images = imageTags.flatMap(tag => { const value = tag.match(/\bsrc\s*=\s*["']([^"']+)/i)?.[1]; if (!value || value.startsWith('data:')) return []; const url = new URL(value.replaceAll('&amp;', '&'), response.url); return url.protocol === 'https:' ? [url.href] : [] })
    const svgFiles = [...html.matchAll(/(?:src|href)=["']([^"']*?(?:logo|brand)[^"']*?\.svg(?:\?[^"']*)?)["']/gi)].map(match => new URL(match[1].replaceAll('&amp;', '&'), response.url).href)
    const styles = [...html.matchAll(/<link\b[^>]*>/gi)].map(match => match[0]).filter(tag => /stylesheet/i.test(tag)).map(tag => tag.match(/href\s*=\s*["']([^"']+)/i)?.[1]).filter(Boolean).map(value => new URL(value.replaceAll('&amp;', '&'), response.url).href).slice(0, 5)
    records.push({ id, source, resolved: response.url, checkedAt: new Date().toISOString(), sha256: createHash('sha256').update(html).digest('hex'), images: [...new Set([...images, ...svgFiles])], styles, inlineColors: [...new Set([...html.matchAll(/#[a-f\d]{6}\b/gi)].map(match => match[0].toLowerCase()))].slice(0, 30) })
  } catch (error) { records.push({ id, source, failed: error.message }) }
  await writeFile('scripts/data/university-theme-web-references.json', JSON.stringify({ policy: 'Candidates only; inspect the actual institutional mark/brand guidance. Do not infer a color from generic page CSS or borrow parent identity.', records }, null, 2) + '\n')
}
console.log(JSON.stringify({ reached: records.filter(row => row.images).length, blocked: records.filter(row => !row.images).map(row => ({ id: row.id, status: row.status, failed: row.failed })) }))
