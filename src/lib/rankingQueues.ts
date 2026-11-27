import type { AppData, RankingMark, RankingNode, RankingQueue, RankingView } from '../types'

import { frameOf, parseGraphExtras, pruneGraph } from './rankingGraph'

export const RANKING_VIEWS = { list: '列表', pyramid: '金字塔', map: '导图' } as const
export const RANKING_MARKS = { default: '默认', offer: 'Offer', rejected: '被拒', eliminated: 'Offer淘汰', notAttending: '已拿不去' } as const
export const QUEUE_LIMIT = 100
export const QUEUE_NAME_LIMIT = 80
export const invalidQueue = '排名队列无效，请检查名称、专业和分支关系。'
const fail = (): never => { throw new Error(invalidQueue) }
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const keysAre = (o: Record<string, unknown>, keys: string[]) => Object.keys(o).every(k => keys.includes(k))
export const validQueueName = (name: unknown): name is string => typeof name === 'string' && !!name.trim() && name === name.trim() && name.length <= QUEUE_NAME_LIMIT && !/[\u0000-\u001f\u007f]/u.test(name)
export const newQueue = (id: string, name: string): RankingQueue => ({ id, name, view: 'list', order: [], nodes: [] })

/** Server validation can reorder object keys; member, child and edge array order still matters. */
export function sameQueue(a: RankingQueue | undefined, b: RankingQueue) {
  function equal(x: unknown, y: unknown): boolean {
    if (x === y) return true
    if (Array.isArray(x)) return Array.isArray(y) && x.length === y.length && x.every((v,i) => equal(v, y[i]))
    if (!record(x) || !record(y)) return false
    const keys = Object.keys(x)
    return keys.length === Object.keys(y).length && keys.every(k => Object.hasOwn(y, k) && equal(x[k], y[k]))
  }
  return equal(a, b)
}

export function groupedNodes(nodes: RankingNode[]) {
  const groups = new Map<string | null, RankingNode[]>()
  for (const node of nodes) {
    const group = groups.get(node.parent)
    if (group) group.push(node); else groups.set(node.parent, [node])
  }
  return groups
}

/** Shared by private backup import, local load and the server. Validate without recursion. */
export function parseRankingQueues(raw: unknown, programs: ReadonlySet<string>): RankingQueue[] | undefined {
  if (raw === undefined) return undefined
  if (!Array.isArray(raw) || raw.length > QUEUE_LIMIT) return fail()
  const queueIds = new Set<string>()
  return raw.map((q: unknown) => {
    if (!record(q) || !keysAre(q, ['id', 'name', 'view', 'order', 'nodes', 'groups', 'links']) || typeof q.id !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(q.id) || queueIds.has(q.id) || !validQueueName(q.name) || typeof q.view !== 'string' || !Object.hasOwn(RANKING_VIEWS, q.view)) return fail()
    queueIds.add(q.id)
    if (!Array.isArray(q.order) || q.order.length > programs.size || !Array.isArray(q.nodes) || q.nodes.length !== q.order.length) return fail()
    const order = new Set<string>()
    for (const id of q.order) { if (typeof id !== 'string' || !programs.has(id) || order.has(id)) return fail(); order.add(id) }
    const seen = new Set<string>()
    const nodes = q.nodes.map((n: unknown): RankingNode => {
      if (!record(n) || !keysAre(n, ['id', 'parent', 'mark']) || typeof n.id !== 'string' || !order.has(n.id) || seen.has(n.id) || !(n.parent === null || typeof n.parent === 'string' && order.has(n.parent)) || typeof n.mark !== 'string' || !Object.hasOwn(RANKING_MARKS, n.mark)) return fail()
      seen.add(n.id); return { id: n.id, parent: n.parent, mark: n.mark as RankingMark }
    })
    const groups = groupedNodes(nodes), stack = [...groups.get(null) ?? []]
    let reached = 0
    while (stack.length) { const n = stack.pop()!; reached++; stack.push(...groups.get(n.id) ?? []) }
    if (reached !== nodes.length) return fail() // disconnected cycle, including a self-parent
    return { id: q.id, name: q.name, view: q.view as RankingView, order: [...order], nodes, ...parseGraphExtras(q, nodes, groups) }
  })
}

export function pyramidRows<T>(order: readonly T[]) {
  const rows: T[][] = []
  for (let i = 0, width = 1; i < order.length; i += width++) rows.push(order.slice(i, i + width))
  return rows
}

export function addMember(q: RankingQueue, id: string): RankingQueue {
  return q.order.includes(id) ? q : { ...q, order: [...q.order, id], nodes: [...q.nodes, { id, parent: null, mark: 'default' }] }
}

/** List and pyramid share only this order. Map links and sibling order remain intact. */
export function placeLinear(q: RankingQueue, id: string, target: string | null, after = false): RankingQueue {
  if (id === target || target !== null && !q.order.includes(target)) return q
  const next = addMember(q, id), order = next.order.filter(n => n !== id)
  order.splice(target === null ? order.length : order.indexOf(target) + Number(after), 0, id)
  return { ...next, order }
}

export function branchIds(nodes: RankingNode[], root: string): Set<string> {
  const children = groupedNodes(nodes), stack = [root], branch = new Set<string>()
  while (stack.length) { const id = stack.pop()!; branch.add(id); for (const n of children.get(id) ?? []) stack.push(n.id) }
  return branch
}

/** A move changes only this node's parent and sibling position; its children travel with it. */
export function placeBranch(q: RankingQueue, id: string, target: string | null, relation: 'child' | 'peer'): RankingQueue {
  const moving = frameOf(q, id), anchors = target === null ? [] : frameOf(q, target)
  const anchor = q.nodes.find(n => n.id === anchors[0]), movingSet = new Set(moving)
  if (target !== null && (!anchor || movingSet.has(target) || branchIds(q.nodes, moving[0]).has(anchors[0]))) return q
  const next = addMember(q, id), rest = next.nodes.filter(n => !movingSet.has(n.id))
  const parent = anchor ? relation === 'child' ? anchor.id : anchor.parent : null
  const items = next.nodes.filter(n => movingSet.has(n.id)).map(n => ({ ...n, parent }))
  rest.splice(anchor && relation === 'peer' ? rest.findIndex(n => n.id === anchors.at(-1)) + 1 : rest.length, 0, ...items)
  return { ...next, nodes: rest }
}

/** Removing a parent promotes surviving children in place, even for multi-school deletions. */
export function withoutMembers(q: RankingQueue, removed: ReadonlySet<string>): RankingQueue {
  if (!q.order.some(id => removed.has(id))) return q
  const pruned = pruneGraph(q, removed)
  const groups = groupedNodes(pruned.nodes), nodes: RankingNode[] = []
  const stack = (groups.get(null) ?? []).slice().reverse().map(n => ({ n, parent: null as string | null }))
  while (stack.length) {
    const { n, parent } = stack.pop()!, keep = !removed.has(n.id)
    if (keep) nodes.push({ ...n, parent })
    for (const child of (groups.get(n.id) ?? []).slice().reverse()) stack.push({ n: child, parent: keep ? n.id : parent })
  }
  return { ...pruned, order: q.order.filter(id => !removed.has(id)), nodes }
}

export function withoutPrivateRankings(data: AppData): AppData {
  if (data.rankingQueues === undefined) return data
  const { rankingQueues: _private, ...view } = data
  return view
}
