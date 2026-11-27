import { useState } from 'react'
import type { AppData, RankingQueue } from '../types'
import { newQueue, QUEUE_LIMIT, QUEUE_NAME_LIMIT, sameQueue, validQueueName } from '../lib/rankingQueues'
import { schoolBranding } from '../lib/universityBranding'
import { Localized, tf } from '../lib/i18n'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { UniversityMark } from './UniversityMark'
import { RankingEditor } from './RankingEditor'
import { RankingHelp } from './RankingHelp'
import './ranking.css'

export interface RankingStudioProps { data: AppData; disabled: boolean; onSave: (data: AppData) => Promise<boolean> | boolean; onClose: () => void }
export function RankingStudio({ data, disabled, onSave, onClose }: RankingStudioProps) {
  const queues = data.rankingQueues ?? []
  const [open, setOpen] = useState<RankingQueue | null>(null), [naming, setNaming] = useState<RankingQueue | 'new' | null>(null), [name, setName] = useState('')
  const [deleting, setDeleting] = useState<RankingQueue | null>(null), [saving, setSaving] = useState(false), [error, setError] = useState('')
  const locked = disabled || saving
  async function persist(next: RankingQueue[]) {
    if (locked) return false
    setSaving(true); setError('')
    try { if (await onSave({ ...data, rankingQueues: next })) return true; setError('未能保存，设置草稿已保留。') }
    catch (e) { setError(e instanceof Error ? e.message : '保存失败，请保留草稿。') }
    finally { setSaving(false) }
    return false
  }
  function unchanged(q: RankingQueue) {
    if (sameQueue(queues.find(other => other.id === q.id), q)) return true
    setError('该队列已在别处更改，请返回队列列表后重新打开。'); return false
  }
  async function saveName() {
    const value = name.trim()
    if (!naming || !validQueueName(value) || locked) return
    if (naming === 'new' ? queues.length >= QUEUE_LIMIT : !unchanged(naming)) return
    const next = naming === 'new' ? [...queues, newQueue(crypto.randomUUID(), value)] : queues.map(q => q.id === naming.id ? { ...q, name: value } : q)
    if (await persist(next)) setNaming(null)
  }
  const notice = error && <PopupNotice text={error} onClose={() => setError('')} />
  if (open) return <RankingEditor initial={open} data={data} disabled={locked} error={notice} onBack={() => { setOpen(null); setError('') }} onSave={async next => {
    if (!unchanged(open)) return false
    if (await persist(queues.map(q => q.id === open.id ? next : q))) { setOpen(next); return true }
    return false
  }} />
  return <Modal title="模拟排序" wide closeOnBackdrop={false} onClose={() => { if (!locked) onClose() }}><Localized><div className="rank-library">
    <div className="rank-library-bar"><button className="button primary" disabled={locked || queues.length >= QUEUE_LIMIT} onClick={() => { setName(''); setNaming('new') }}><Icon name="plus" size={16} />新建排名队列</button><span>{tf('共 {0} 个队列', [queues.length])}</span><RankingHelp disabled={locked} /></div>
    <p className="field-hint">模拟标记不改变录取结果，队列不会出现在只读分享中。</p>
    {queues.length === 0 ? <div className="rank-empty"><Icon name="list" size={28} /><strong>还没有排名队列</strong><span>可以按兴趣、费用或就业方向分别排一次。</span></div> : <div className="rank-queues">{queues.map(q => <article className="rank-tile" key={q.id}>
      <button type="button" className="rank-open" disabled={locked} onClick={() => setOpen(q)}><strong data-verbatim>{q.name}</strong><span>{tf('已排 {0} 个专业', [q.order.length])}</span><span className="rank-preview" aria-hidden="true">{q.order.slice(0, 3).map(id => { const p = data.programs.find(p => p.id === id), b = p && schoolBranding(p.school, data.schools); return b ? <UniversityMark key={id} branding={b} /> : null })}</span></button>
      <div className="rank-tile-actions"><button className="icon-button" aria-label={tf('重命名队列：{0}', [q.name])} title="重命名队列" disabled={locked} onClick={() => { setNaming(q); setName(q.name) }}><Icon name="edit" size={17} /></button><button className="icon-button danger-quiet" aria-label={tf('删除队列：{0}', [q.name])} title="删除队列" disabled={locked} onClick={() => setDeleting(q)}><Icon name="trash" size={17} /></button></div>
    </article>)}</div>}
    {!naming && !deleting && notice}
    {naming && <Modal title={naming === 'new' ? '新建排名队列' : '重命名队列'} closeOnBackdrop={false} onClose={() => { if (!locked) { setNaming(null); setError('') } }}><form className="rank-name-form" onSubmit={e => { e.preventDefault(); void saveName() }}><label>队列名称<input autoFocus required maxLength={QUEUE_NAME_LIMIT} disabled={locked} value={name} onChange={e => setName(e.target.value)} /></label>{notice}<div className="modal-footer"><button type="button" className="button" disabled={locked} onClick={() => { setNaming(null); setError('') }}>取消</button><button className="button primary" disabled={locked || !validQueueName(name.trim())}>保存名称</button></div></form></Modal>}
    {deleting && <Modal title="删除队列" closeOnBackdrop={false} onClose={() => { if (!locked) { setDeleting(null); setError('') } }}><p className="rank-confirm-name" data-verbatim>{deleting.name}</p><p>只删除这个队列及其模拟标记，不删除专业或其他队列。此操作无法撤销。</p>{notice}<div className="modal-footer"><button className="button" autoFocus disabled={locked} onClick={() => { setDeleting(null); setError('') }}>取消</button><button className="button danger-quiet" disabled={locked} onClick={async () => { if (unchanged(deleting) && await persist(queues.filter(q => q.id !== deleting.id))) setDeleting(null) }}>确认删除队列</button></div></Modal>}
  </div></Localized></Modal>
}
