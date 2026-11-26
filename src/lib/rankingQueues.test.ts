import { describe, expect, it } from 'vitest'
import { addMember, branchIds, groupedNodes, newQueue, parseRankingQueues, placeBranch, placeLinear, pyramidRows, withoutMembers, withoutPrivateRankings } from './rankingQueues'
import { createInitialData, parseBackup, updateProgress } from './domain'
import { restrictedDetail } from './detailAccess'
import { ADMIN_GUIDE, RELEASE_NOTES } from '../data/information'
import { USER_MANUAL } from '../data/userManual'
import { RANKING_BACKUP_GUIDE, RANKING_GUIDE, WAITING264_GUIDE } from '../data/rankingGuide'
import { phase40Messages } from '../locales/phase40'

const [a, b, c, d, e, f] = createInitialData().programs.map(p => p.id)
const queue = () => [a, b, c, d, e, f].reduce(addMember, newQueue('q', '就业优先'))
describe('personal ranking queues', () => {
  it('shares one linear order with pyramid tiers; graph links and order are independent', () => {
    const source = queue(), hierarchy = placeBranch(placeBranch(source, b, a, 'child'), c, b, 'child')
    const q = placeLinear(hierarchy, f, a), reordered = placeBranch(q, d, b, 'peer')
    expect(pyramidRows(q.order)).toEqual([[f], [a, b], [c, d, e]])
    expect(q.nodes).toEqual(hierarchy.nodes); expect(reordered.order).toEqual(q.order)
    expect(groupedNodes(reordered.nodes).get(a)?.map(n => n.id)).toEqual([b, d])
    expect(addMember(q, f)).toBe(q); expect(source).toEqual(queue())
  })
  it('moves whole subtrees, rejects cycles and promotes children when parents are removed', () => {
    let q = queue(); for (const [id, parent] of [[b, a], [c, b], [d, b], [e, a]]) q = placeBranch(q, id, parent, 'child')
    q = placeBranch(q, b, f, 'peer'); expect(branchIds(q.nodes, b)).toEqual(new Set([b, c, d]))
    expect(placeBranch(q, b, c, 'child')).toBe(q); expect(placeBranch(q, b, d, 'peer')).toBe(q)
    const pruned = withoutMembers(q, new Set([b, f])); expect(pruned.order).toEqual([a, c, d, e])
    expect(groupedNodes(pruned.nodes).get(null)?.map(n => n.id)).toEqual([a, c, d]); expect(pruned.nodes.find(n => n.id === e)?.parent).toBe(a)
    expect(parseRankingQueues([pruned], new Set(pruned.order))).toEqual([pruned])
  })
  it('round-trips private backups without changing business facts; reading old data never creates rankings', () => {
    const data = parseBackup(createInitialData()), q = queue(); q.nodes[0].mark = 'eliminated'
    expect(data).not.toHaveProperty('rankingQueues'); const next = { ...data, rankingQueues: [q, { ...newQueue('q2', '兴趣'), view: 'map' as const }] }
    const restored = parseBackup(JSON.parse(JSON.stringify(next))); expect(restored).toEqual(next)
    expect(withoutPrivateRankings(restored)).toEqual(data); expect(restrictedDetail(next, [])).not.toHaveProperty('rankingQueues')
    expect(() => parseBackup(next, true)).toThrow(); expect(() => parseBackup(next, false, false, true)).toThrow()
    expect(updateProgress(next, a, 'admission', { ...data.programs[0].stages.admission, status: 'Offer' }).rankingQueues).toEqual(next.rankingQueues)
  })
  it('rejects malformed or duplicate queues, marks, unknown references, cycles and mismatched membership', () => {
    const q = queue(), ids = new Set(q.order), patch = (fields: object) => [{ ...q, ...fields }]
    for (const bad of [null, {}, [q, q], patch({ name: ' ' }), patch({ view: 'tree' }), patch({ id: [] }), patch({ extra: true }), patch({ order: [a, a] }), patch({ order: [a] }), patch({ order: [a, b, c, d, e, 'unknown'] }), patch({ nodes: q.nodes.map(n => ({ ...n, mark: 'admitted' })) }), patch({ nodes: [q.nodes[0], ...q.nodes.slice(0, -1)] }), patch({ nodes: q.nodes.map(n => ({ ...n, parent: 'unknown' })) }), patch({ nodes: q.nodes.map(n => ({ ...n, parent: n.id === a ? b : n.id === b ? a : null })) }), patch({ nodes: q.nodes.map(n => ({ ...n, parent: n.id })) })]) expect(() => parseRankingQueues(bad, ids)).toThrow()
  })
  it('accepts the archive maximum as peers or as a chain without a per-node limit', () => {
    const order = Array.from({ length: 1000 }, (_, i) => `p${i}`)
    for (const shape of ['chain', 'peers']) { const q = { ...queue(), order, nodes: order.map((id, i) => ({ id, mark: 'default', parent: i ? order[shape === 'peers' ? 0 : i - 1] : null })) }; expect(parseRankingQueues([q], new Set(order))).toEqual([q]) }
  })
  it('documents the same controls in both manuals and retains the previous release', () => {
    expect(RELEASE_NOTES.find(r => r.version === '2.6.4')?.changes).toHaveLength(3); expect(RELEASE_NOTES.find(r => r.version === '2.6.3')?.changes).toHaveLength(2)
    for (const manual of [USER_MANUAL, ADMIN_GUIDE]) { const paragraphs = manual.flatMap(s => s.paragraphs); for (const text of [...RANKING_GUIDE, RANKING_BACKUP_GUIDE, WAITING264_GUIDE]) expect(paragraphs).toContain(text); expect(paragraphs.join(' ')).not.toContain('轻微摇摆') }
    for (const translations of Object.values(phase40Messages)) { expect(translations).toHaveLength(3); expect(translations.every(Boolean)).toBe(true); expect(translations[0] + translations[2]).not.toMatch(/[\u3400-\u9fff]/) }
  })
})
