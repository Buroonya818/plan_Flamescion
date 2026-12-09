import type { LinkColor, LinkStyle, RankingLink, RankingNode, RankingQueue } from '../types'

export const LINK_COLORS = {
  red: { label: '红色', stroke: '#c73241' }, orange: { label: '橙色', stroke: '#c15b12' },
  yellow: { label: '黄色', stroke: '#aa8100' }, green: { label: '绿色', stroke: '#2f8552' },
  cyan: { label: '青色', stroke: '#008592' }, blue: { label: '蓝色', stroke: '#2869bd' },
  purple: { label: '紫色', stroke: '#7647a4' },
} satisfies Record<LinkColor, { label: string; stroke: string }>

export const MAX_RANK_LINKS = 5000
export const MAX_LINK_POINTS = 32
const invalid = (): never => { throw new Error('导图组合或关联无效。') }
const linkKey = (a: string, b: string) => a < b ? `${a}\0${b}` : `${b}\0${a}`
export const frameOf = (q: RankingQueue, id: string) => q.groups?.find(g => g.includes(id)) ?? [id]
export function frameIndex(q: RankingQueue) {
  const map = new Map<string, string[]>()
  for (const group of q.groups ?? []) for (const id of group) map.set(id, group)
  return map
}
function parseStyle(raw: unknown): LinkStyle {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return invalid()
  const style = raw as Record<string, unknown>, keys = Object.keys(style)
  if (!keys.length || keys.some(k => !['color', 'bend', 'points'].includes(k)) || ('bend' in style && 'points' in style)) return invalid()
  const result: LinkStyle = {}
  if ('color' in style) {
    if (typeof style.color !== 'string' || !Object.hasOwn(LINK_COLORS, style.color)) return invalid()
    result.color = style.color as LinkColor
  }
  function point(p: unknown): [number, number] {
    const valid = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1
    if (!Array.isArray(p) || p.length !== 2 || !valid(p[0]) || !valid(p[1])) return invalid()
    return [p[0],p[1]]
  }
  if ('points' in style) {
    if (!Array.isArray(style.points) || !style.points.length || style.points.length > MAX_LINK_POINTS) return invalid()
    result.points = style.points.map(point)
  }
  if ('bend' in style) {
    result.bend = point(style.bend)
  }
  return result
}
/** Keep unstyled associations in the original two-endpoint format. */
export function styleAssociation(q: RankingQueue, a: string, b: string, style: LinkStyle): RankingQueue {
  if (!q.links) return q
  const next = Object.keys(style).length ? parseStyle(style) : {}
  if (next.color === 'purple') delete next.color // the original automatic purple needs no metadata
  return { ...q, links: q.links.map(edge => {
    const [x, y] = edge
    if (linkKey(x, y) !== linkKey(a, b)) return edge
    return next.color || next.bend || next.points ? [x, y, next] : [x, y]
  }) }
}
export function parseGraphExtras(raw: Record<string, unknown>, nodes: RankingNode[], children: Map<string | null, RankingNode[]>): Pick<RankingQueue, 'groups' | 'links'> {
  const result: Pick<RankingQueue, 'groups' | 'links'> = {}, byId = new Map(nodes.map(n => [n.id, n]))
  if (raw.groups !== undefined) {
    if (!Array.isArray(raw.groups) || raw.groups.length > nodes.length / 2) return invalid()
    const seen = new Set<string>()
    result.groups = raw.groups.map((g: unknown) => {
      if (!Array.isArray(g) || g.length < 2 || g.length > nodes.length) return invalid()
      const lead = byId.get(g[0]); if (!lead) return invalid()
      const peers = children.get(lead.parent)!, first = peers.indexOf(lead)
      return g.map((id, i) => {
        if (typeof id !== 'string' || peers[first + i]?.id !== id || seen.has(id) || i > 0 && children.has(id)) return invalid()
        seen.add(id); return id
      })
    })
  }
  if (raw.links !== undefined) {
    if (!Array.isArray(raw.links) || raw.links.length > Math.min(MAX_RANK_LINKS, nodes.length * (nodes.length - 1) / 2)) return invalid()
    const seen = new Set<string>()
    result.links = raw.links.map((edge: unknown): RankingLink => {
      if (!Array.isArray(edge) || (edge.length !== 2 && edge.length !== 3)) return invalid()
      const [a, b] = edge
      if (!byId.has(a) || !byId.has(b) || a === b || seen.has(linkKey(a, b))) return invalid()
      seen.add(linkKey(a, b)); return edge.length === 2 ? [a, b] : [a, b, parseStyle(edge[2])]
    })
  }
  return result
}
export function addAssociation(q: RankingQueue, a: string, b: string): RankingQueue {
  if (a === b || !q.order.includes(a) || !q.order.includes(b)) throw new Error('请选择另一个专业。')
  if (q.links?.some(([x, y]) => linkKey(x, y) === linkKey(a, b))) throw new Error('这两个专业已有关联。')
  if ((q.links?.length ?? 0) >= MAX_RANK_LINKS) throw new Error('此队列的关联数已达上限。')
  return { ...q, links: [...q.links ?? [], [a, b]] }
}
export function removeAssociation(q: RankingQueue, a: string, b: string): RankingQueue {
  const { links, ...rest } = q, next = links?.filter(([x, y]) => linkKey(x, y) !== linkKey(a, b))
  return next?.length ? { ...rest, links: next } : rest
}
export function mergeFrames(q: RankingQueue, ids: string[]): RankingQueue {
  const byId = new Map(q.nodes.map(n => [n.id, n])), frames = frameIndex(q)
  const heads = [...new Set(ids.map(id => frames.get(id)?.[0] ?? id))], lead = byId.get(heads[0])
  if (!lead || heads.length < 2 || heads.some(id => !byId.has(id) || byId.get(id)!.parent !== lead.parent)) throw new Error('请选择同一父节点下的至少两个框。')
  const chosen = new Set(heads.flatMap(id => frames.get(id) ?? [id])), peers = q.nodes.filter(n => n.parent === lead.parent)
  const merged = peers.filter(n => chosen.has(n.id)), first = merged[0], index = peers.indexOf(first)
  const arranged = peers.filter(n => !chosen.has(n.id)); arranged.splice(index, 0, ...merged)
  // Gather each frame's children as a block; nested merged frames remain adjacent after promotion.
  const children = new Map<string, RankingNode[]>()
  for (const n of q.nodes) if (n.parent !== null && chosen.has(n.parent)) {
    const group = children.get(n.parent) ?? []; group.push({ ...n, parent: first.id }); children.set(n.parent, group)
  }
  const combined = merged.flatMap(n => children.get(n.id) ?? [])
  let p = 0, c = 0
  const nodes = q.nodes.map(n => n.parent === lead.parent ? arranged[p++] : n.parent !== null && chosen.has(n.parent) ? combined[c++] : n)
  return { ...q, nodes, groups: [...(q.groups ?? []).filter(g => !chosen.has(g[0])), merged.map(n => n.id)] }
}
export function splitFrame(q: RankingQueue, id: string): RankingQueue {
  const { groups, ...rest } = q, next = groups?.filter(g => !g.includes(id))
  return next?.length ? { ...rest, groups: next } : rest
}
/** Removing a group leader gives its branches to the next surviving member; deleting the whole frame promotes its children normally. */
export function pruneGraph(q: RankingQueue, removed: ReadonlySet<string>): RankingQueue {
  const { groups, links, ...rest } = q, successors = new Map<string, string>()
  const surviving = (groups ?? []).map(group => {
    const ids = group.filter(id => !removed.has(id)); if (ids.length && ids[0] !== group[0]) successors.set(group[0], ids[0]); return ids
  }).filter(group => group.length >= 2)
  const edges = links?.filter(([a, b]) => !removed.has(a) && !removed.has(b))
  return { ...rest, nodes: successors.size ? q.nodes.map(n => n.parent && successors.has(n.parent) ? { ...n, parent: successors.get(n.parent)! } : n) : q.nodes,
    ...(surviving.length ? { groups: surviving } : {}), ...(edges?.length ? { links: edges } : {}) }
}
