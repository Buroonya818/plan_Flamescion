import { describe, expect, it } from 'vitest'
import { createInitialData, parseBackup, tasksFor } from './domain'
import { restrictedDetail } from './detailAccess'
import { rankingCurve, grabCurve, relativePoint } from './rankingCurve'
import { addAssociation, MAX_LINK_POINTS } from './rankingGraph'
import { addMember, newQueue } from './rankingQueues'
import type { LinkPoint } from '../types'

const frame = {width:640,height:400}, a={x:40,y:50,w:70,h:45}, b={x:420,y:55,w:80,h:40}
describe('2.8.0 persistent curve edits and completed reminders', () => {
  it('always interpolates a smooth path, including legacy bends and cross-level automatic routes', () => {
    for(const y of [55,125,300]) {
      const curve=rankingCurve(a,{...b,y},frame,2); expect(curve.d).toMatch(/^M[^LHV]+ C/); expect(curve.d).not.toMatch(/NaN|Infinity/)
    }
    const curve=rankingCurve(a,b,frame,0,{bend:[.4,.5]}); expect(curve.inner).toEqual([[256,200]]); expect(curve.segments[0][3]).toEqual(curve.inner[0]); expect(curve.segments[1][0]).toEqual(curve.inner[0])
  })
  it('can add local anchors on either side of a saved bend without moving the bend itself', () => {
    let curve=rankingCurve(a,b,frame,0,{bend:[.4,.5]}); const original=curve.inner[0]
    for(const segment of [0,2]) {
      const [p,h,k,q]=curve.segments[segment], mid=[0,1].map(i=>(p[i]+3*h[i]+3*k[i]+q[i])/8) as LinkPoint
      const grip=grabCurve(curve,mid,4); expect(grip.index).toBe(segment); expect(grip.points[grip.index][0]).toBeCloseTo(mid[0]); const moved: LinkPoint=[mid[0]+10,mid[1]+25]; grip.points[grip.index]=moved
      curve=rankingCurve(a,b,frame,0,{points:grip.points.map(p=>relativePoint(p,frame))}); expect(curve.inner).toContainEqual(original)
    }
    expect(curve.inner).toHaveLength(3); expect(grabCurve(curve,original,4).points).toHaveLength(3)
  })
  it('keeps the grabbed stretch under the pointer even at the saved point limit', () => {
    const points=Array.from({length:MAX_LINK_POINTS},(_,i):LinkPoint=>[.2 + i*.015,.6])
    const curve=rankingCurve(a,b,frame,0,{points}), [p,h,k,q]=curve.segments[12]
    const mid=[0,1].map(i=>(p[i]+3*h[i]+3*k[i]+q[i])/8) as LinkPoint, grip=grabCurve(curve,mid,0)
    expect(grip.points).toHaveLength(MAX_LINK_POINTS); expect(grip.points[grip.index][0]).toBeCloseTo(mid[0])
  })
  it('round-trips only bounded, finite, unambiguous control points in private backups', () => {
    const data=createInitialData(), [a,b]=data.programs.map(p=>p.id), q=addAssociation([a,b].reduce(addMember,newQueue('q','Queue')),a,b)
    const archive=(style:unknown)=>({...data,rankingQueues:[{...q,links:[[a,b,style]]}]})
    const points=[[0,.1],[.2,1],[.45,.55]], parsed=parseBackup(archive({points,color:'cyan'})); expect(parsed.rankingQueues![0].links![0][2]).toEqual({points,color:'cyan'}); expect(restrictedDetail(parsed,[])).not.toHaveProperty('rankingQueues')
    for(const style of [{points:[]},{points:[['0',1]]},{points:[[1,Infinity]]},{points:[[-.1,1]]},{points:[[1,1,1]]},{points:Array(MAX_LINK_POINTS+1).fill([0,1])},{points,bend:[0,1]}]) expect(()=>parseBackup(archive(style))).toThrow()
  })
  it('removes only the completed follow-up, not another on the same date; keeps history and privacy after reload', () => {
    const data=createInitialData(), p=data.programs[0], date='2026-12-10', interview={id:'i',kind:'面试',date,time:'09:00'}, material={id:'m',kind:'补充材料',date}
    p.stages.admission={...p.stages.admission,status:'WL',date,admissionEvents:[interview,material]}
    expect(tasksFor(data.programs).map(t=>t.followUp)).toEqual([interview,material]); p.stages.admission.admissionEvents![0]={...interview,completed:true}
    expect(tasksFor(parseBackup(data).programs).map(t=>t.followUp)).toEqual([material]); p.stages.admission.admissionEvents![1]={...material,completed:true}
    const saved=parseBackup(data); expect(tasksFor(saved.programs)).toEqual([]); expect(saved.programs[0].stages.admission).toEqual(p.stages.admission); expect(restrictedDetail(saved,['notes']).programs[0].stages.admission).not.toHaveProperty('admissionEvents')
    p.stages.admission.admissionEvents![0]=interview; expect(tasksFor(parseBackup(data).programs).map(t=>t.followUp)).toEqual([interview])
    for(const completed of ['true',1,null]) { const bad=structuredClone(data); Object.assign(bad.programs[0].stages.admission.admissionEvents![0],{completed}); expect(()=>parseBackup(bad)).toThrow(/跟进/) }
  })
})
