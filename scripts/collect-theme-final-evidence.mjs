import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

// Public GETs for factual colour evidence only; no scripts run and no private reference images are redistributed.
const pages = {
  'cityu-dongguan': 'https://www.cityu-dg.edu.cn/zh/home.html',
  'xiamen-malaysia': 'https://www.xmu.edu.my/',
  'swe-chalmersuniversityoftechnology': 'https://www.chalmers.se/en/current/news/significant-attention-on-the-visual-identity/',
  'gbr-universityofglasgow': 'https://www.gla.ac.uk/myglasgow/staff/brandtoolkit/colour/',
  'fin-universityofhelsinki': 'https://www.helsinki.fi/en/brand-book/colours',
  'fra-universityofstrasbourg': 'https://langagevisuel.unistra.fr/index.php?id=328',
  'gbr-londonschoolofhygieneandtropicalmedicinelshtm': 'https://giftstore.lshtm.ac.uk/collections/clothing',
  'hkg-chineseuniversityofhongkongcuhk': 'https://www.cuhk.edu.hk/english/aboutus/emblem.html',
  'hkust-guangzhou': 'https://www.hkust-gz.edu.cn/',
  'southampton-malaysia-css': 'https://www.southamptonmalaysia.edu.my/sites/default/files/css/css_e5xaPA0y-D5Ih0rF3rHw1gy75Lyj3no2kkm4qbNoRR8.css',
  'chalmers-css': 'https://www.chalmers.se/_next/static/chunks/3gq287c7ewhba.css',
}
const images = {
  'cityu-dongguan': 'https://www.cityu-dg.edu.cn/static/images/logo.png',
  'deu-chariteuniversitatsmedizinberlin': 'https://www.charite.de/typo3conf/ext/charite_site/Resources/Public/img/svg/logo.svg',
  'birmingham-dubai-light': 'https://www.birmingham.ac.uk/Images/logos/uob/uob-dubai-logo-light.svg',
}
const directory = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-theme-final')
await mkdir(directory, { recursive: true })
const records = []
for (const [id, source] of [...Object.entries(pages), ...Object.entries(images)]) {
  try {
    const response = await fetch(source, { signal: AbortSignal.timeout(25000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const bytes = Buffer.from(await response.arrayBuffer()), type = response.headers.get('content-type')?.split(';')[0]
    if (bytes.length > 5_000_000) throw new Error('Reference too large')
    const text = bytes.toString('utf8')
    if (/<title>\s*Error\s*<\/title>/i.test(text) && /加载失败/.test(text)) throw new Error('Institution error page, not usable evidence')
    const image = Object.hasOwn(images, id), extension = image ? type === 'image/svg+xml' ? 'svg' : 'png' : 'txt'
    if (image && !['image/png', 'image/svg+xml'].includes(type)) throw new Error('Unexpected image type')
    if (type === 'image/svg+xml' && /<script|<foreignObject|<!ENTITY|\bon\w+\s*=|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i.test(text)) throw new Error('Active SVG rejected')
    await writeFile(join(directory, `${id}.${extension}`), bytes)
    const imageTags = [...text.matchAll(/<img\b[^>]*>/gi)].map(m => m[0]).filter(tag => /logo|brand/i.test(tag)).slice(0, 8)
    records.push({ id, source, type, sha256: createHash('sha256').update(bytes).digest('hex'), ...(image ? { filename: `${id}.${extension}`, declaredColors: [...new Set(text.match(/#[a-f\d]{3,6}\b/gi) ?? [])] } : { imageTags, colorSnippets: [...text.matchAll(/.{0,80}(?:#[a-f\d]{6}\b|--[\w-]*(?:brand|purple)[\w-]*:[^;}]+).{0,80}/gi)].slice(0, 20).map(m => m[0]) }) })
  } catch (error) { records.push({ id, source, failed: error.message }) }
  await writeFile('scripts/data/university-theme-final-references.json', JSON.stringify({ policy: 'Private image files; factual colour evidence only. Official pages are not executed. No automatic theme adoption.', records }, null, 2) + '\n')
}
// Explicitly invalidate the older error-page candidate rather than leaving it looking like evidence.
const web = JSON.parse(await readFile('scripts/data/university-theme-web-references.json', 'utf8'))
const old = web.records.find(row => row.id === 'cityu-dongguan')
if (old) { delete old.inlineColors; old.rejected = 'HTTP 200 Error / 加载失败 content, not institutional colour evidence. See university-theme-final-references.json for the actual homepage and mark.' }
await writeFile('scripts/data/university-theme-web-references.json', JSON.stringify(web, null, 2) + '\n')
console.log(JSON.stringify(records))
