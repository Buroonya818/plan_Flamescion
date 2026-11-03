import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

// Private factual colour inspection. These institutional images are not licensed for public redistribution here.
const items = [
  ['che-ethzurich', 'https://ethz.ch/staffnet/en/service/communication/corporate-design/colours/_jcr_content/par/image_175356943/image.imageformat.1286.936248541.png', 'https://ethz.ch/staffnet/en/service/communication/corporate-design/colours.html'],
  ['birmingham-dubai', 'https://www.birmingham.ac.uk/Images/logos/uob/uob-dubai-logo-dark.svg', 'https://www.birmingham.ac.uk/dubai'],
  ['gtiit', 'https://www.gtiit.edu.cn/images/aboutlogo.png', 'https://www.gtiit.edu.cn/en/about-us.aspx'],
  ['wenzhou-kean', 'https://www.wku.edu.cn/sites/main.prod.dpmgr.wku.edu.cn/files/2023-05/wku_brand-2018_2.png', 'https://www.wku.edu.cn/en/'],
  ['fra-universityofmontpellier', 'https://www.umontpellier.fr/wp-content/uploads/2025/12/logo_um_2022_rouge_h73.png', 'https://www.umontpellier.fr/en/'],
  ['southampton-malaysia', 'https://www.southamptonmalaysia.edu.my/sites/default/files/UoSM_logo_v2.png', 'https://www.southamptonmalaysia.edu.my/'],
  ['cmu-qatar', 'https://www.qatar.cmu.edu/wp-content/uploads/2025/12/cropped-site-logo.png', 'https://www.qatar.cmu.edu/'],
]
const directory = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-theme-specific')
await mkdir(directory, { recursive: true })
const records = []
for (const [id, image, source] of items) {
  try {
    const response = await fetch(image, { signal: AbortSignal.timeout(30000), redirect: 'error' })
    if (!response.ok) throw new Error(`Image unavailable: ${response.status}`)
    const bytes = Buffer.from(await response.arrayBuffer()), type = response.headers.get('content-type')?.split(';')[0]
    if (bytes.length > 2_000_000 || !['image/svg+xml', 'image/png'].includes(type)) throw new Error('Unexpected reference image')
    if (type === 'image/svg+xml' && /<script|<foreignObject|<!ENTITY|\bon\w+\s*=|\b(?:href|src)\s*=\s*["'](?:https?:|data:|\/\/)/i.test(bytes.toString('utf8'))) throw new Error('Active SVG reference rejected')
    const filename = `${id}.${type === 'image/svg+xml' ? 'svg' : 'png'}`
    await writeFile(join(directory, filename), bytes)
    records.push({ id, image, source, filename, type, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), ...(type === 'image/svg+xml' ? { declaredFills: [...new Set([...bytes.toString('utf8').matchAll(/#[a-f\d]{3,6}\b/gi)].map(m => m[0].toLowerCase()))] } : {}) })
  } catch (error) { records.push({ id, image, source, failed: error.message }) }
  await writeFile('scripts/data/university-theme-specific-references.json', JSON.stringify({ policy: 'Private reference images only. Use factual representative colours after visual inspection; do not publish the image assets.', records }, null, 2) + '\n')
}
const web = JSON.parse(await readFile('scripts/data/university-theme-web-references.json', 'utf8'))
for (const id of ['fra-universityofstrasbourg', 'deu-chariteuniversitatsmedizinberlin', 'fin-universityofhelsinki']) {
  const path = join(process.env.LOCALAPPDATA, 'Temp', 'opencode', 'flamescion-theme-web', `${id}.html`)
  const html = await readFile(path, 'utf8')
  const snippets = [...html.matchAll(/(?:logo|logotype|brand)/gi)].slice(0, 8).map(m => html.slice(Math.max(0, m.index - 160), m.index + 220).replace(/\s+/g, ' '))
  console.log(JSON.stringify({ id, source: web.records.find(row => row.id === id)?.source, snippets }))
}
console.log(JSON.stringify({ images: records.filter(row => row.filename).length, failed: records.filter(row => row.failed) }))
