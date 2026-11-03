import { mkdir, readFile, writeFile } from 'node:fs/promises'

const universities = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const review = JSON.parse(await readFile('scripts/data/university-theme-review.json', 'utf8'))
if (review.status !== 'reviewed' || Object.keys(review.choices).length !== universities.length) throw new Error('An independently reviewed colour choice is required for every institution')
const rgb = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
const hex = channels => '#' + channels.map(value => Math.round(value * 255).toString(16).padStart(2, '0')).join('')
const luminance = color => rgb(color).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0)
export const contrastRatio = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05)
function soften(accent) {
  const channels = rgb(accent), max = Math.max(...channels), min = Math.min(...channels), delta = max - min
  if (delta < .08) return '#e5e7e8' // Deliberately verified neutral identities; not the inactive grey.
  const lightness = (max + min) / 2, saturation = delta / (1 - Math.abs(2 * lightness - 1))
  const hue = ((max === channels[0] ? (channels[1] - channels[2]) / delta : max === channels[1] ? (channels[2] - channels[0]) / delta + 2 : (channels[0] - channels[1]) / delta + 4) + 6) % 6
  // Preserve institutional hue, limit saturation and use a visible pastel instead of a near-white image average.
  const s = Math.min(.58, Math.max(.32, saturation)), l = .905, c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(hue % 2 - 1)), m = l - c / 2
  return hex(([ [c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x] ][Math.floor(hue)]).map(value => value + m))
}
const textColors = ['#242c3e', '#526277', '#225ea4', '#234f8d', '#b42318']
const records = universities.map(university => {
  const choice = review.choices[university.id]
  if (!choice || !/^#[a-f\d]{6}$/.test(choice.accent) || !/^https:\/\//.test(choice.source) || !choice.evidence) throw new Error(`Invalid reviewed colour: ${university.id}`)
  const background = soften(choice.accent), contrast = Math.min(...textColors.map(text => contrastRatio(text, background)))
  if (contrast < 4.5) throw new Error(`Unreadable left-side card text: ${university.id}: ${contrast}`)
  return { id: university.id, accent: choice.accent, background }
})
await writeFile('src/data/universityThemes.json', JSON.stringify({ version: 1, records }, null, 2) + '\n')
await mkdir('public/university-themes', { recursive: true })
await writeFile('public/university-themes/SOURCES.md', [
  '# 院校特色配色参考 / University theme colour references', '',
  '本实验配色覆盖既有258所院校，与校徽是否有可再分发素材无关。代表色事实与应用浅底分开记录；浅底仅为本应用可读性设计，不是大学官方品牌规范，也不表示校方授权、赞助或认可。相同代表色可由多校共同使用，不为凑差异杜撰颜色。', '',
  'Representative colour facts and softened application backgrounds are separate. Sampled/article RGB values are not certified brand specifications. Some institutions deliberately use neutral, monochrome identities. Artwork reviewed privately for colour evidence is not redistributed here; see the separately licensed crest catalog for public images.', '',
  '左侧标题、计时、说明、操作和删除文字对浅底均验证 WCAG 对比度 ≥4.5:1；Offer与未开始灰色仍使用各自既有规则。此处不含任何申请资料或出发城市偏好。', '',
  ...records.flatMap(row => { const university = universities.find(u => u.id === row.id), choice = review.choices[row.id]; return [
    `## ${university.nameEn}`, `- ID: \`${row.id}\``, `- Representative: \`${row.accent}\`; application background: \`${row.background}\`.`,
    `- Source: ${choice.source}`, `- Evidence (${choice.kind}): ${choice.evidence}`,
    ...(choice.additionalSources ?? []).map(source => `- Additional reference: ${source}`), '',
  ] }),
].join('\n').trimEnd() + '\n')
console.log(JSON.stringify({ themes: records.length, minimumTextContrast: Math.min(...records.flatMap(row => textColors.map(text => contrastRatio(text, row.background)))) }))
