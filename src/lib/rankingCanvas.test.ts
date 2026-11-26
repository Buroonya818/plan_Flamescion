import { describe, expect, it } from 'vitest'
import { clampZoom, linearDrop } from './rankingCanvas'
import { addAssociation, mergeFrames, removeAssociation, splitFrame } from './rankingGraph'
import { addMember, groupedNodes, newQueue, parseRankingQueues, placeBranch, placeLinear, withoutMembers } from './rankingQueues'
import type { RankingQueue } from '../types'

const ids = ['a','b','c','d','e','f','g','h'], queue = () => ids.reduce(addMember, newQueue('q','Preferences'))
const check = (q: RankingQueue) => expect(parseRankingQueues([q], new Set(ids))).toEqual([q])
const children = (q: RankingQueue, parent: string | null) => (groupedNodes(q.nodes).get(parent) ?? []).map(n=>n.id)
describe('ranking canvas and mind-map frames', () => {
  it('bounds zoom and resolves unshifted list/pyramid slots without flickering at gaps', () => {
    expect([.1,1,3].map(clampZoom)).toEqual([.5,1,2]); const slots = [{id:'a',x:50,y:0,w:100,h:50},{id:'b',x:0,y:60,w:100,h:58},{id:'c',x:108,y:60,w:100,h:58}]
    expect(linearDrop(slots,109,82,true)).toEqual({area:'card',id:'c',side:'before'}); expect(linearDrop(slots,98,80,true)).toEqual({area:'card',id:'b',side:'after'}); expect(linearDrop(slots,40,100,false)).toEqual({area:'card',id:'b',side:'after'}); expect(linearDrop(slots,0,220,true)).toEqual({area:'board'})
  })
  it('merges nonconsecutive sibling frames in visual order; split retains marks, children, associations and linear rank', () => {
    let q=queue(); for(const [id,parent] of [['d','a'],['e','c'],['f','e'],['g','c']]) q=placeBranch(q,id,parent,'child')
    q=addAssociation(q,'d','f'); q.nodes=q.nodes.map(n=>n.id==='c'?{...n,mark:'offer'}:n)
    const merged=mergeFrames(q,['c','a','h']); check(merged); expect(merged.groups).toEqual([['a','c','h']]); expect(children(merged,null)).toEqual(['a','c','h','b']); expect(children(merged,'a')).toEqual(['d','e','g']); expect(children(merged,'c')).toEqual([]); expect(children(merged,'e')).toEqual(['f'])
    const split=splitFrame(merged,'c'); check(split); expect(split.groups).toBeUndefined(); expect(split.nodes).toEqual(merged.nodes); expect(split.links).toEqual(q.links); expect(split.order).toEqual(q.order); expect(split.nodes.find(n=>n.id==='c')?.mark).toBe('offer'); expect(() => mergeFrames(q,['a','e'])).toThrow()
  })
  it('moves frames as units, appends right of whole groups, rejects parent cycles and preserves children on deletion', () => {
    let q=mergeFrames(mergeFrames(queue(),['b','c']),['d','e']); q=placeBranch(q,'f','c','child'); expect(children(q,'b')).toEqual(['f'])
    q=placeBranch(q,'c','e','peer'); expect(children(q,null)).toEqual(['a','d','e','b','c','g','h']); check(q); expect(placeBranch(q,'c','f','child')).toBe(q)
    q=placeBranch(q,'e','b','child'); check(q); expect(children(q,'b')).toEqual(['f','d','e']); q=addAssociation(q,'b','d'); q=addAssociation(q,'a','e'); q=withoutMembers(q,new Set(['b'])); check(q); expect(q.groups).toEqual([['d','e']]); expect(children(q,'c')).toEqual(['f','d','e']); expect(q.links).toEqual([['a','e']]); q=withoutMembers(q,new Set(['d','e'])); check(q); expect(q.groups).toBeUndefined(); expect(q.links).toBeUndefined()
  })
  it('accepts undirected association cycles without changing the tree; rejects bad endpoints and invalid backup groups', () => {
    const base=queue(), q=addAssociation(addAssociation(addAssociation(base,'a','b'),'b','c'),'c','a'); check(q); expect(q.nodes).toEqual(base.nodes); expect(removeAssociation(q,'b','a').links).toHaveLength(2)
    for(const pair of [['b','a'],['a','a'],['a','absent']]) expect(()=>addAssociation(q,pair[0],pair[1])).toThrow()
    for(const patch of [{groups:[['a']]},{groups:[['a','c']]},{groups:[['b','a']]},{groups:[['a','b'],['b','c']]},{groups:[['absent','a']]},{links:[['a','b'],['b','a']]},{links:[['a','a']]},{links:[['a','unknown']]},{links:[['a','b','c']]},{groups:null},{links:null}]) expect(()=>parseRankingQueues([{...q,...patch}],new Set(ids))).toThrow()
    const parent=placeBranch(base,'h','b','child'); expect(()=>parseRankingQueues([{...parent,groups:[['a','b']]}],new Set(ids))).toThrow(); expect(()=>parseRankingQueues([{...parent,groups:[['b','h']]}],new Set(ids))).toThrow()
    expect(placeLinear(q,'c','a').links).toEqual(q.links)
  })
})
