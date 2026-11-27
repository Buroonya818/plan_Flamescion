import { describe, expect, it } from 'vitest'
import { createInitialData, parseBackup } from './domain'
import { extended } from './customization'
import { restrictedDetail } from './detailAccess'
import { addMember, newQueue, sameQueue, withoutMembers } from './rankingQueues'
import { addAssociation, LINK_COLORS, removeAssociation, styleAssociation } from './rankingGraph'
import { overviewProgress } from './overview'
import { sortedWaitingPrograms } from './waiting'
import type { LinkColor, RankingQueue } from '../types'
import { RANKING_QUICK_HELP } from '../data/rankingQuickHelp'
import { OVERVIEW_GUIDE } from '../data/overviewGuide'
import { RANKING_GUIDE } from '../data/rankingGuide'
import { USER_MANUAL } from '../data/userManual'
import { ADMIN_GUIDE } from '../data/information'
import { messages } from '../locales/messages'

function fixture() {
  const data = extended(createInitialData()); data.programs = data.programs.slice(0, 7); const [a,b,c] = data.programs.map(p => p.id)
  const q = addAssociation([a,b,c].reduce(addMember, newQueue('q','A')), a, b)
  return { data, q, a, b, c }
}
describe('adjustable ranking links and overview details', () => {
  it('round-trips all seven link colors and a relative bend alongside the new private mark without changing applications', () => {
    const { data, q, a, b } = fixture(); q.nodes[0].mark = 'notAttending'
    const old = parseBackup({ ...data, rankingQueues: [q] }); expect(old.rankingQueues![0].links).toEqual([[a,b]])
    expect(Object.keys(LINK_COLORS)).toHaveLength(7)
    for (const color of Object.keys(LINK_COLORS) as LinkColor[]) {
      const next = styleAssociation(q,b,a,{color,bend:[0,1]}); const archive = parseBackup({ ...old, rankingQueues: [next] })
      expect(archive.rankingQueues).toEqual([next]); expect(archive.programs).toEqual(old.programs); expect(archive.updatedAt).toBe(old.updatedAt); expect(restrictedDetail(archive,[])).not.toHaveProperty('rankingQueues')
      expect(styleAssociation(next,a,b,{})).toEqual(q); expect(removeAssociation(next,b,a).links).toBeUndefined(); expect(withoutMembers(next,new Set([a])).links).toBeUndefined()
    }
    expect(q.links).toEqual([[a,b]]); const styled = styleAssociation(q,a,b,{color:'red',bend:[.1,.2]}); const reordered = {...styled, links:[[a,b,{bend:[.1,.2],color:'red'}]]} as RankingQueue
    expect(sameQueue(styled,reordered)).toBe(true); expect(sameQueue(styled,q)).toBe(false)
  })
  it('rejects malformed, unbounded, unrecognized or duplicate styled associations just like legacy links', () => {
    const { data, q, a, b } = fixture()
    for (const invalid of [null, {}, 'red', {color:'black'}, {color:'__proto__'}, {color:42}, {bend:[-1,0]}, {bend:[0,1.1]}, {bend:[NaN,1]}, {bend:[1,Infinity]}, {bend:['0',0]}, {bend:[0]}, {bend:[0,1,1]}, {bend:{x:0,y:0}}, {color:'green',path:'M0 0'}]) expect(() => parseBackup({...data,rankingQueues:[{...q,links:[[a,b,invalid]]}]})).toThrow()
    expect(() => parseBackup({...data,rankingQueues:[{...q,links:[[a,b],[b,a,{color:'blue'}]]}]})).toThrow()
  })
  it('counts configured materials and application completion, explicit all-submitted references, and only actual Offer or rejection results', () => {
    const {data} = fixture(), [a,b,c,d] = data.programs
    data.customization!.stages.ps.push({ value:'custom-ready', label:'OK', tone:'green', advances:true, complete:true }); a.stages.ps.status='custom-ready'; b.stages.application.status='已递交'; c.stages.application.status='填表完成'
    a.stages.recommendation.status='全部提交'; b.stages.recommendation.status='部分提交'; c.stages.recommendation.status='不需要·需二次确认'; b.stages.recommendation.recommenders=[{name:'R',submitted:true,communicated:true}]
    a.stages.admission.status='Offer'; b.stages.admission.status='拒信'; c.stages.admission.status='WL'; d.stages.decision.status='已放弃'
    const groups=overviewProgress(data); expect(groups.materials).toEqual(data.programs.slice(1)); expect(groups.applications).toEqual(data.programs.filter(p=>p!==b)); expect(groups.recommendations).toBe(1); expect(groups.offers).toEqual([a]); expect(groups.results).toBe(2); expect(groups.waiting).toEqual(data.programs.slice(2)); expect(overviewProgress({...data,programs:[]})).toEqual({materials:[],applications:[],recommendations:0,offers:[],waiting:[],results:0})
  })
  it('sorts all qualifying programs including those without timers; unknown or future dates last, with no guessed history or archive mutation', () => {
    const {data} = fixture(), [a,b,c,d,e,f,g]=data.programs; for (const p of [a,b,c,g]) p.stages.admission.status='Offer'
    a.stages.admission.offerDate='2026-04-03'; c.waiting={source:'application',frozen:{start:'2026-02-01',end:'2026-04-01',recorded:true}}; g.stages.admission.offerDate='2028-01-01'; e.waiting={source:'fee'}; e.stages.fee.date='2026-04-10'; f.waiting={source:'fee'}; f.stages.fee.date='2026-04-22'; const before=structuredClone(data)
    const groups=overviewProgress(data); const offers=sortedWaitingPrograms(data,groups.offers,'offer','2026-05-01'); expect(offers.slice(0,2)).toEqual([c,a]); expect(new Set(offers.slice(2))).toEqual(new Set([b,g])); expect(sortedWaitingPrograms(data,groups.waiting,'duration','2026-05-01')).toEqual([e,f,d]); expect(data).toEqual(before)
  })
  it('documents six details and current controls in both manuals with translated quick help', () => {
    for (const guide of [USER_MANUAL, ADMIN_GUIDE]) for (const s of [...RANKING_GUIDE,...OVERVIEW_GUIDE]) expect(guide.flatMap(section=>section.paragraphs)).toContain(s)
    for (const s of [...OVERVIEW_GUIDE,...RANKING_QUICK_HELP,...RANKING_GUIDE]) { expect(messages[s]).toHaveLength(3); expect(messages[s][0]+messages[s][2]).not.toMatch(/[\u3400-\u9fff]/) }
  })
})
