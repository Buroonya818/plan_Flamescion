import { readFile, writeFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const downloads = JSON.parse(await readFile('scripts/data/university-branding-downloads.json', 'utf8'))
const review = JSON.parse(await readFile('scripts/data/university-branding-review.json', 'utf8'))
const rows = downloads.records.filter(row => row.path && !review.excluded[row.id])
assert.equal(new Set(rows.map(row => row.id)).size, rows.length)
for (const row of rows) {
  const userProvided = row.sourceType === 'user-provided'
  assert(catalog.some(university => university.id === row.id && university.nameEn === row.nameEn))
  assert.match(row.path, /^\/university-logos\/[a-z0-9-]+\.png$/)
  assert.equal(row.path, `/university-logos/${row.id}.png`)
  assert.match(row.accent, /^#[0-9a-f]{6}$/); assert.match(row.background, /^#[0-9a-f]{6}$/)
  assert(row.width > 0 && row.width <= 192 && row.height > 0 && row.height <= 192)
  if (userProvided) {
    assert.equal(row.source, 'user-provided')
    assert.match(row.sourceFile, /^Schools\/[^/]+\.(?:png|webp|svg)$/i)
    assert.match(row.license, /^User-provided; licensing not independently verified$/)
    assert.match(row.originalSha256, /^[a-f0-9]{64}$/)
    assert.match(row.credit, /Project owner|project owner/i)
    assert.match(row.restrictions, /Trademark|trademark|rights/i)
  } else {
    assert.match(row.source, /^https:\/\/commons\.wikimedia\.org\//)
    assert.match(row.license, /^(?:Public domain|CC0|CC BY(?:-SA)? (?:2\.5|3\.0(?: nl)?|4\.0))$/)
  }
  const bytes = await readFile(`public${row.path}`)
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.equal(bytes.length, row.bytes)
  assert.equal(createHash('sha256').update(bytes).digest('hex'), row.sha256)
}
const images = (await readdir('public/university-logos')).filter(file => file.endsWith('.png'))
assert.deepEqual(images.sort(), rows.map(row => `${row.id}.png`).sort(), 'Exclude rejected/unreviewed imagery before publishing')
await writeFile('src/data/universityBranding.json', JSON.stringify({ version: 1, reviewedAt: review.reviewedAt, records: rows.map(({ id, path, width, height, accent, background }) => ({ id, path, width, height, accent, background })) }, null, 2) + '\n')
await writeFile('src/data/universityBrandingCount.ts', `/** Generated from the reviewed branding catalog; keep manuals free of the full image index. */\nexport const UNIVERSITY_BRANDING_COUNT = ${rows.length}\n`)
const plain = text => String(text ?? '').replace(/[\\`*[\]<>|]/g, '').replaceAll('\n', ' ')
const link = value => { const url = new URL(value); if (url.protocol === 'http:' && ['creativecommons.org', 'commons.wikimedia.org'].includes(url.hostname)) url.protocol = 'https:'; assert.equal(url.protocol, 'https:'); return url.href.replaceAll('(', '%28').replaceAll(')', '%29') }
const notes = rows.map(row => {
  const university = catalog.find(university => university.id === row.id)
  if (row.sourceType === 'user-provided') return `## ${plain(university.names['zh-CN'])} / ${plain(row.nameEn)}\n\n- 文件：用户提供的 ${plain(row.sourceFile)}（原文件 SHA256 ${row.originalSha256}）。\n- 来源说明：${plain(row.credit)}\n- 许可：未独立核验，不作开放许可声明；${plain(row.restrictions)}\n- 共用关系：${row.sharedWith?.length ? plain(row.sharedWith.join('、')) : '仅本校'}\n- 本站处理：${plain(row.modifications)}\n- 本地文件：${row.path} · SHA256 ${row.sha256}\n`
  const licenseUrl = row.licenseUrl || (row.license === 'CC0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://commons.wikimedia.org/wiki/Commons:Public_domain')
  return `## ${plain(university.names['zh-CN'])} / ${plain(row.nameEn)}\n\n- 文件：${plain(row.sourceFile)} · [Commons来源及完整署名](${link(row.source)})\n- 作者：${plain(row.artist) || '来源API未给出作者姓名，请以来源文件页为准。'}\n- 来源说明：${plain(row.credit) || '见来源文件页。'}\n- 许可：[${plain(row.license)}](${link(licenseUrl)})；标识限制：${plain(row.restrictions) || '商标等非著作权限制仍可能适用。'}\n- 本站处理：仅等比缩放并转为PNG，不重绘图案或修改颜色。\n- 本地文件：${row.path} · SHA256 ${row.sha256}\n`
})
await writeFile('public/university-logos/ATTRIBUTION.md', `# 院校校徽／校标来源与许可\n\n核对日期：${review.reviewedAt}。覆盖现有${catalog.length}所院校中的${rows.length}所，其余未采用不明、错配、非正式或不适合的素材；其中${rows.filter(row => row.sourceType === 'user-provided').length}所为项目所有者提供，按明确指示纳入，身份已核对但未独立核验著作权许可。原目录与排名不因有无校徽改变。\n\n仅用于识别院校，不代表学校认可、合作或背书；开放著作权许可不等于放弃商标／徽章等权利。Commons素材分别保留其原许可，CC BY／CC BY-SA作品的PNG衍生版本继续按该许可提供，并链接原作者与原文件。用户提供素材不作开放许可声明，商标／徽章权利仍归各权利人。不得把本站开源代码的许可理解为统一覆盖这些第三方图案。\n\n等待卡片配色已与校徽图案分开，按逐校已核实的代表色生成柔和浅底，见 /university-themes/SOURCES.md；不是官方品牌色值或官方视觉规范。校徽图像仍按各自许可提供。\n\n${notes.join('\n')}`)
console.log(JSON.stringify({ supported: rows.length, notSupported: catalog.length - rows.length, bytes: rows.reduce((sum, row) => sum + row.bytes, 0), attribution: 'public/university-logos/ATTRIBUTION.md' }))
