import { useEffect, useRef, useState } from 'react'
import type { AppData, Program, WaitingSource } from '../types'
import { localDate } from '../lib/dates'
import { moveWaiting, selectWaiting, WAITING_SOURCES, waitingPrograms, waitingResult } from '../lib/waiting'
import { currentLocale, Localized, tf, tr } from '../lib/i18n'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { MarqueeText } from './MarqueeText'

/** Refresh civil-day counts even when a workspace stays open past midnight. */
export function useToday() {
  const [today, setToday] = useState(localDate)
  useEffect(() => {
    const refresh = () => setToday(localDate())
    const timer = window.setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [])
  return today
}

export function WaitingLabel({ program, today }: { program: Program; today?: string }) {
  const result = waitingResult(program, today)
  if (!result) return null
  return <Localized><span className={`waiting-label ${result.offer ? 'waiting-offer' : ''}`}>
    {result.days === null ? result.issue : tf(result.offer ? 'Offer 用时 {0} 天' : '已等待 {0} 天', [result.days])}
  </span></Localized>
}

export function WaitingPanel({ data, onSave, readOnly = false, disabled = false }: { data: AppData; onSave: (data: AppData, businessChange?: boolean) => boolean | Promise<boolean>; readOnly?: boolean; disabled?: boolean }) {
  const today = useToday()
  const [configure, setConfigure] = useState(false), [id, setId] = useState(''), [source, setSource] = useState<WaitingSource | ''>('')
  const [saving, setSaving] = useState(false), [error, setError] = useState('')
  const candidates = data.programs.filter(p => p.stages.admission.status !== '拒信')
  const [editingOrder, setEditingOrder] = useState(false), [order, setOrder] = useState<string[]>([])
  const [deleting, setDeleting] = useState<Program | null>(null)
  const drag = useRef<{ id: string; initial: string[]; pointerId: number } | null>(null)
  const [grabbed, setGrabbed] = useState<string | null>(null)
  const tracked = waitingPrograms(data, editingOrder ? order : data.waitingOrder)
  const ids = tracked.map(p => p.id)
  const target = candidates.find(p => p.id === id)
  function endDrag(cancel = false) { if (cancel && drag.current) setOrder(drag.current.initial); drag.current = null; setGrabbed(null) }
  useEffect(() => { if (readOnly || disabled || !editingOrder) { drag.current = null; setGrabbed(null) } }, [readOnly, disabled, editingOrder])
  function choose(program?: Program) { setId(program?.id ?? ''); setSource(program?.waiting?.source ?? ''); setError('') }
  async function save() {
    if (!target || readOnly || disabled) return
    setSaving(true); setError('')
    try { if (await onSave(selectWaiting(data, id, source || null, today))) setConfigure(false); else setError('未能保存，设置草稿已保留。') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '等待设置保存失败。') }
    finally { setSaving(false) }
  }
  async function saveOrder() {
    if (readOnly || disabled || saving) return
    setSaving(true); setError('')
    try { if (await onSave({ ...data, waitingOrder: ids }, false)) setEditingOrder(false); else setError('未能保存，设置草稿已保留。') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '等待设置保存失败。') }
    finally { setSaving(false) }
  }
  async function removeTimer() {
    if (!deleting || readOnly || disabled || saving) return
    setSaving(true); setError('')
    try { if (await onSave(selectWaiting(data, deleting.id, null, today))) setDeleting(null); else setError('未能保存，设置草稿已保留。') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '等待设置保存失败。') }
    finally { setSaving(false) }
  }
     return <Localized><section className="panel waiting-panel" aria-labelledby="waiting-heading"><div className="section-heading"><h2 id="waiting-heading">美好即将抵达......</h2>{!readOnly && <div className="waiting-actions">{editingOrder ? <><button className="button small" disabled={disabled || saving} onClick={() => { endDrag(); setEditingOrder(false) }}>取消排序</button><button className="button small primary" disabled={disabled || saving || grabbed !== null} onClick={() => void saveOrder()}>保存项目顺序</button></> : <><button className="button small" disabled={disabled || saving || tracked.length < 2} onClick={() => { setOrder(ids); setEditingOrder(true); setError('') }}>编辑项目顺序</button><button className="button small" disabled={disabled || saving || !candidates.length} onClick={() => { choose(candidates[0]); setConfigure(true) }}>新建等待记录表</button></>}</div>}</div>
    <p className="field-hint">按每个专业选定环节的日期计时；Offer 后冻结，拒信不显示。</p>
    {editingOrder && <p className="field-hint" role="status">拖动排序手柄，或聚焦手柄使用方向键、Home／End；保存后生效，取消不修改。</p>}
    {error && !configure && <PopupNotice text={error} onClose={() => setError('')} />}
    {tracked.length ? <div className={`waiting-grid${editingOrder && !readOnly ? ' is-editing' : ''}`}
      onPointerMove={event => { if (!drag.current || drag.current.pointerId !== event.pointerId || readOnly || disabled || saving) return; const dragged = drag.current.id; const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-waiting-id]')?.dataset.waitingId; if (target) setOrder(current => moveWaiting(current, dragged, target)); if (event.clientY < 70) window.scrollBy(0, -18); else if (event.clientY > innerHeight - 70) window.scrollBy(0, 18) }}
      onPointerUp={event => { if (drag.current?.pointerId !== event.pointerId) return; endDrag(); if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId) }}
      onPointerCancel={() => endDrag(true)} onLostPointerCapture={() => endDrag(true)}>{tracked.map(program => {
      const result = waitingResult(program, today)!
      return <article className={`waiting-card${grabbed === program.id ? ' is-dragging' : ''}`} key={program.id} data-waiting-id={program.id} data-testid={`waiting-${program.id}`}>
        {editingOrder && !readOnly && <button type="button" className="button small waiting-drag" disabled={disabled || saving} aria-label={tf('拖动项目 {0}', [program.serial])}
          onPointerDown={event => { if (event.button !== 0 || !event.isPrimary || drag.current) return; drag.current = { id: program.id, initial: ids, pointerId: event.pointerId }; setGrabbed(program.id); event.currentTarget.closest<HTMLElement>('.waiting-grid')!.setPointerCapture(event.pointerId) }}
          onContextMenu={event => event.preventDefault()}
          onKeyDown={event => { const index = ids.indexOf(program.id); const target = event.key === 'Home' ? ids[0] : event.key === 'End' ? ids.at(-1) : ['ArrowUp', 'ArrowLeft'].includes(event.key) ? ids[index - 1] : ['ArrowDown', 'ArrowRight'].includes(event.key) ? ids[index + 1] : undefined; if (target) { event.preventDefault(); setOrder(moveWaiting(ids, program.id, target)) } }}
        >↕ <span>拖动排序</span></button>}
        <strong className="waiting-name"><MarqueeText focusable text={`${program.school} · ${currentLocale().startsWith('zh') || !program.nameEn ? program.nameZh : program.nameEn}`} /></strong><WaitingLabel program={program} today={today} /><small>{WAITING_SOURCES.find(s => s.value === program.waiting!.source)!.label} · <time>{result.start || tr('起点日期未设置')}</time>{result.offer && result.end && <> → <time>{result.end}</time></>}</small>{result.recorded && <small>结束日期为标记 Offer 当天，不代表实际录取日期。</small>}{!readOnly && <div className="waiting-actions"><button className="text-button" disabled={disabled || saving || editingOrder} aria-label={`${tr('调整等待起点')} ${program.serial}`} onClick={() => { choose(program); setConfigure(true) }}>调整等待起点</button><button className="text-button danger-quiet" disabled={disabled || saving || editingOrder} aria-label={tf('删除项目计时 {0}', [program.serial])} onClick={() => { setDeleting(program); setError('') }}>删除项目计时</button></div>}</article>
    })}</div> : <p className="waiting-empty">尚未设置等待起点。</p>}
    {configure && !readOnly && <Modal title="设置等待起点" onClose={() => { if (!saving) setConfigure(false) }}><form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void save() }}>
      <fieldset className="editor-fieldset" disabled={saving || disabled}>
        <label>选择专业<select aria-label="选择专业" value={id} onChange={event => choose(candidates.find(p => p.id === event.target.value))}>{candidates.map(p => <option data-verbatim key={p.id} value={p.id}>{p.serial}. {p.school} · {currentLocale().startsWith('zh') || !p.nameEn ? p.nameZh : p.nameEn}</option>)}</select></label>
        <label>计时起点<select aria-label="计时起点" value={source} onChange={event => setSource(event.target.value as WaitingSource | '')}><option value="">不显示等待天数</option>{WAITING_SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        <p className="field-hint">起点使用该环节已填写的计划日期，请确认它就是你希望开始计时的日期。已冻结的 Offer 再次保存会按当前起点重新计算。</p>
        {source && target && <p>所选日期：<time>{target.stages[source].date || tr('起点日期未设置')}</time></p>}
        {target?.stages.admission.status === 'Offer' && !target.stages.admission.offerDate && !target.waiting?.frozen && <p className="cloud-warning">旧 Offer 没有录取日期，请先在录取状态补填；不会用今天推测。</p>}
      </fieldset>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button className="button" type="button" disabled={saving} onClick={() => setConfigure(false)}>取消</button><button className="button primary" disabled={saving || disabled || !target}>{saving ? '正在保存…' : '保存等待设置'}</button></div>
    </form></Modal>}
    {deleting && !readOnly && <Modal title="删除项目计时" onClose={() => { if (!saving) setDeleting(null) }}><p data-verbatim>{deleting.school} · {deleting.nameZh}</p><p>确认删除该项目计时？只移除等待起点和冻结用时，不删除专业、录取日期或申请进度；以后可以重新新建计时。</p><div className="login-actions"><button className="button" disabled={saving} onClick={() => setDeleting(null)}>取消</button><button className="button danger-quiet" disabled={saving || disabled} onClick={() => void removeTimer()}>确认删除计时</button></div></Modal>}
  </section></Localized>
}
