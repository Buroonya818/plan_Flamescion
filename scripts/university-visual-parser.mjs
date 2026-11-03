export function plainVisualText(html) {
  return html.replace(/<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>/gi, '').replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&#x([a-f\d]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&(?:nbsp|amp|quot|lt|gt);/g, s => ({ '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&lt;': '<', '&gt;': '>' })[s]).replace(/\s+/g, ' ').trim()
}

/** Strict first infobox only. No style defaults, navbox palettes, article prose, scripts or HTML execution. */
export function parseUniversityVisualFacts(html) {
  const clean = html.replace(/<(?:style|script)\b[^>]*>[\s\S]*?<\/(?:style|script)>/gi, '')
  const start = clean.search(/<table\b[^>]*class="[^"]*\binfobox\b/i)
  if (start < 0) return { colors: [], colorText: '', files: [] }
  let depth = 0, end = start
  for (const match of clean.slice(start).matchAll(/<\/?table\b[^>]*>/gi)) {
    depth += /^<\//.test(match[0]) ? -1 : 1
    if (depth === 0) { end = start + match.index + match[0].length; break }
  }
  if (end === start) throw new Error('Unbalanced infobox')
  const box = clean.slice(start, end)
  const colorCells = []
  for (const heading of box.matchAll(/<th\b[^>]*>([\s\S]*?)<\/th>\s*(?=<td\b)/gi)) {
    if (!/^(?:(?:University|School) )?Colou?rs?$/i.test(plainVisualText(heading[1]))) continue
    const tail = box.slice(heading.index + heading[0].length)
    let depth = 0
    for (const cell of tail.matchAll(/<\/?td\b[^>]*>/gi)) {
      depth += /^<\//.test(cell[0]) ? -1 : 1
      if (depth === 0) { colorCells.push(tail.slice(0, cell.index + cell[0].length)); break }
    }
  }
  const colorHtml = colorCells.join('\n')
  const colors = [...new Set([...colorHtml.matchAll(/background(?:-color)?\s*:\s*(#[a-f\d]{3,8}|[a-z]+)/gi)].map(m => m[1].toLowerCase()))]
  const files = [...new Set([...box.matchAll(/(?:href|resource)="([^"]+)"/g)].flatMap(m => {
    const path = decodeURIComponent(m[1]).replaceAll('&amp;', '&').replace(/^https?:\/\/(?:en\.wikipedia|commons\.wikimedia)\.org/, '').replace(/^(?:\.\/|\/wiki\/)/, '')
    return path.startsWith('File:') ? [path.slice(5).replaceAll('_', ' ')] : []
  }))]
  return { colors, colorText: plainVisualText(colorHtml), files }
}
