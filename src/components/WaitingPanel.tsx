import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { AdmissionEvent, AppData, Program, WaitingColor, WaitingSort, WaitingSource } from '../types'
import { localDate } from '../lib/dates'
import { colorWaiting, moveWaiting, selectWaiting, WAITING_COLORS, WAITING_SORTS, WAITING_SOURCES, waitingAppearance, waitingCandidates, waitingPrograms, waitingResult } from '../lib/waiting'
import { currentLocale, Localized, tf, tr } from '../lib/i18n'
import { Modal } from './Modal'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'
import { PopupNotice } from './PopupNotice'
import { MarqueeText } from './MarqueeText'
import { useNarrowLayout } from '../hooks/useNarrowLayout'
import { schoolDisplay } from '../lib/schoolDisplay'
import { Celebration } from './Celebration'
import { schoolBranding } from '../lib/universityBranding'
import { schoolTheme } from '../lib/universityThemes'
import { UniversityMark } from './UniversityMark'
import { useDetailVisibility } from './DetailVisibilityContext'
import { FinalDecision, FinalProgramCard } from './FinalDecision'
import { finalProgram } from '../lib/finalDecision'
import { compareInterview, nextInterview } from '../lib/admission'
import { InterviewTime } from './AdmissionFields'
import { Icon } from './Icon'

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

export function WaitingLabel({ program, today, interview }: { program: Program; today?: string; interview?: AdmissionEvent }) {
  if (interview) return <span className="waiting-interview-time"><Icon name="calendar" size={16} /><InterviewTime interview={interview} /></span>
  const result = waitingResult(program, today)
  if (!result) return null
  return <Localized><span className={`waiting-label ${result.offer ? 'waiting-offer' : ''}`}>
    {result.rejected && <strong>再接再厉 · </strong>}{result.days === null ? result.issue : tf(result.rejected ? '过程用时 {0} 天' : result.offer ? 'Offer 用时 {0} 天' : '已等待 {0} 天', [result.days])}
  </span></Localized>
}

interface WaitingProps { data: AppData; onSave: (data: AppData, businessChange?: boolean) => boolean | Promise<boolean>; onRefresh: () => boolean | Promise<boolean>; readOnly?: boolean; disabled?: boolean }
export function WaitingPanel(props: WaitingProps) {
  const narrow = useNarrowLayout(), [open, setOpen] = useState(false), [busy, setBusy] = useState(false)
  const collapse = usePanelCollapse('美好即将抵达......')
  const today = useToday()
  if (!narrow || finalProgram(props.data)) return <WaitingRecords {...props} today={today} />
  const upcoming = props.data.programs.some(program => nextInterview(program, today))
  return <Localized><section className="panel waiting-panel waiting-entry"><div className="section-heading"><h2>美好即将抵达......</h2>{collapse.toggle}</div><CollapseBody {...collapse}><button className={`waiting-entry-button${upcoming ? ' has-interviews' : ''}`} onClick={() => setOpen(true)}><strong>美好即将抵达......</strong><span>{upcoming ? '有面试提醒 · 查看等待记录' : tf('查看 {0} 个项目的等待时间', [waitingPrograms(props.data).length])}</span></button></CollapseBody>{open && <Modal title="美好即将抵达......" wide onClose={() => { if (!busy) setOpen(false) }}><div className="waiting-dialog"><WaitingRecords {...props} today={today} embedded onBusyChange={setBusy} /></div></Modal>}</section></Localized>
}

function WaitingRecords({ data, onSave, onRefresh, readOnly = false, disabled: storeDisabled = false, onBusyChange, embedded = false, today }: WaitingProps & { today: string; onBusyChange?: (busy: boolean) => void; embedded?: boolean }) {
  const collapse = usePanelCollapse('美好即将抵达......')
  const hiddenSchool = useDetailVisibility().hiddenFields.includes('school')
  const brandingFor = (program: Program) => hiddenSchool ? undefined : schoolBranding(data.programs.find(row => row.id === program.id)?.school ?? program.school, data.schools)
  const themeFor = (program: Program) => hiddenSchool ? undefined : schoolTheme(data.programs.find(row => row.id === program.id)?.school ?? program.school, data.schools)
  const [configure, setConfigure] = useState<'new' | 'edit' | null>(null), [id, setId] = useState(''), [source, setSource] = useState<WaitingSource | ''>('')
  const [decisionOpen, setDecisionOpen] = useState(false)
  const selected = finalProgram(data)
  const [saving, setSaving] = useState(false), [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false), [refreshed, setRefreshed] = useState(false)
  const disabled = storeDisabled || refreshing
  const displayProgram = (p: Program) => ({ ...p, school: schoolDisplay(p.school, data.schools, currentLocale()) })
   const candidates = waitingCandidates(data).map(displayProgram)
  const [editingOrder, setEditingOrder] = useState(false), [order, setOrder] = useState<string[]>([])
  const [viewSort, setViewSort] = useState<WaitingSort | null>(null)
  const sort = readOnly ? viewSort ?? data.waitingSort ?? 'custom' : data.waitingSort ?? 'custom'
  const [deleting, setDeleting] = useState<Program | null>(null)
  const [colorTarget, setColorTarget] = useState<Program | null>(null), [color, setColor] = useState<WaitingColor>('sky')
  const drag = useRef<{ id: string; initial: string[]; pointerId: number; offsetX: number; offsetY: number; left: number; top: number } | null>(null)
  const [pickup, setPickup] = useState<{ id: string; left: number; top: number; width: number; height: number } | null>(null)
  const grabbed = pickup?.id ?? null
  const grid = useRef<HTMLDivElement>(null), floating = useRef<HTMLElement>(null)
  const previousRects = useRef(new Map<string, DOMRect>()), animations = useRef(new Map<string, Animation>())
  const tracked = waitingPrograms(data, editingOrder ? order : data.waitingOrder, editingOrder ? 'custom' : sort, today).map(displayProgram)
  const untrackedInterviews = selected ? [] : data.programs.flatMap(program => {
    if (program.waiting) return []
    const interview = nextInterview(program, today)
    return interview ? [{ program: displayProgram(program), interview }] : []
  }).sort((a, b) => compareInterview(a.interview, b.interview))
  const ids = tracked.map(p => p.id)
  const options = configure === 'edit' ? data.programs.filter(p => p.id === id).map(displayProgram) : candidates
  const target = options.find(p => p.id === id)
  function captureLayout() { previousRects.current = new Map([...grid.current?.querySelectorAll<HTMLElement>('[data-waiting-id]') ?? []].map(el => [el.dataset.waitingId!, el.getBoundingClientRect()])) }
  function endDrag(cancel = false) { if (cancel && drag.current) { captureLayout(); setOrder(drag.current.initial) } drag.current = null; setPickup(null) }
  useEffect(() => { if (readOnly || disabled || !editingOrder) { drag.current = null; setPickup(null) } }, [readOnly, disabled, editingOrder])
  useEffect(() => { onBusyChange?.(saving || refreshing); return () => onBusyChange?.(false) }, [saving, refreshing, onBusyChange])
  useEffect(() => { if (grabbed) { const cancel = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); endDrag(true) } }; document.body.classList.add('waiting-sorting'); window.addEventListener('keydown', cancel, true); return () => { document.body.classList.remove('waiting-sorting'); window.removeEventListener('keydown', cancel, true) } } }, [grabbed])
  const layoutKey = ids.join('|')
  useLayoutEffect(() => {
    for (const animation of animations.current.values()) animation.cancel()
    animations.current.clear()
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const el of grid.current?.querySelectorAll<HTMLElement>('[data-waiting-id]') ?? []) {
        const old = previousRects.current.get(el.dataset.waitingId!), rect = el.getBoundingClientRect()
        if (old && el.dataset.waitingId !== drag.current?.id && (Math.abs(old.left - rect.left) > 2 || Math.abs(old.top - rect.top) > 2)) animations.current.set(el.dataset.waitingId!, el.animate([{ translate: `${old.left - rect.left}px ${old.top - rect.top}px` }, { translate: '0px 0px' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }))
      }
    }
    previousRects.current.clear()
  }, [layoutKey])
  useEffect(() => () => { for (const animation of animations.current.values()) animation.cancel() }, [])
  function choose(program?: Program) { setId(program?.id ?? ''); setSource(program?.waiting?.source ?? ''); setError('') }
  async function save() {
    if (!target || readOnly || disabled) return
    setSaving(true); setError('')
    try { if (await onSave(selectWaiting(data, id, source || null, today))) setConfigure(null); else setError('未能保存，设置草稿已保留。') }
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
  async function changeSort(mode: WaitingSort) {
    if (disabled || saving || editingOrder) return
    if (readOnly) { setViewSort(mode); return }
    setSaving(true); setError('')
    try { if (!await onSave({ ...data, waitingSort: mode }, false)) setError('未能保存，设置草稿已保留。') }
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
  async function saveColor() {
    if (!colorTarget || readOnly || disabled || saving) return
    setSaving(true); setError('')
    try { if (await onSave(colorWaiting(data, colorTarget.id, color), false)) setColorTarget(null); else setError('未能保存，设置草稿已保留。') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '等待设置保存失败。') }
    finally { setSaving(false) }
  }
  async function refreshStatus() {
    if (disabled || saving || editingOrder) return
    setRefreshing(true); setRefreshed(false); setError('')
    try {
      if (await onRefresh()) setRefreshed(true)
      else setError('刷新状态失败，请稍后重试。')
    } catch { setError('刷新状态失败，请稍后重试。') }
    finally { setRefreshing(false) }
  }
  const nameFor = (program: Program) => `${program.school} · ${currentLocale().startsWith('zh') || !program.nameEn ? program.nameZh : program.nameEn}`
  function presentation(program: Program) {
    const branding = brandingFor(program), theme = themeFor(program), appearance = waitingAppearance(program, today, theme), interview = nextInterview(program, today)
    const universityColor = !program.waiting?.color || program.waiting.color === 'university'
    const state = interview ? ' is-interview' : appearance.rejected ? ' is-rejected' : appearance.inactive ? ' is-inactive' : appearance.offer ? ' is-offer' : universityColor && theme ? ' is-university' : ''
    return { state, appearance, interview, backgroundColor: interview ? undefined : appearance.background, branding: interview || appearance.inactive || appearance.rejected || universityColor ? branding : undefined }
  }
  return <Localized><section className="panel waiting-panel" aria-labelledby={embedded ? undefined : 'waiting-heading'} aria-label={embedded ? tr('美好即将抵达......') : undefined}>{!embedded && <div className="section-heading"><h2 id="waiting-heading">美好即将抵达......</h2>{collapse.toggle}</div>}<CollapseBody id={collapse.id} collapsed={!embedded && collapse.collapsed}>
    <div className="waiting-actions waiting-toolbar">
      {!readOnly && (editingOrder ? <><button className="button small" disabled={disabled || saving} onClick={() => { endDrag(); setEditingOrder(false) }}>取消排序</button><button className="button small primary" disabled={disabled || saving || grabbed !== null} onClick={() => void saveOrder()}>保存项目顺序</button></> : <button className="button small" disabled={disabled || saving || !!selected || sort !== 'custom' || tracked.length < 2} onClick={() => { setOrder(ids); setEditingOrder(true); setError('') }}>编辑项目顺序</button>)}
      {!selected && <label className="waiting-sort">等待排列方式<select aria-label="等待排列方式" value={sort} disabled={disabled || saving || editingOrder} onChange={event => void changeSort(event.target.value as WaitingSort)}>{WAITING_SORTS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>}
      {!readOnly && !editingOrder && <button className="button small" disabled={disabled || saving || !candidates.length} onClick={() => { choose(candidates[0]); setConfigure('new') }}>新建等待记录表</button>}
      <button className="button small celebrate-button" disabled={disabled || saving || editingOrder} onClick={() => setDecisionOpen(true)}>最终决策</button>
      <div className="waiting-actions waiting-feedback-actions"><Celebration /><button type="button" className="button small" disabled={disabled || saving || editingOrder} onClick={() => void refreshStatus()}>{refreshing ? '正在刷新状态…' : '刷新状态'}</button></div>
    </div>
    {refreshed && <p className="field-hint" role="status">等待状态已刷新。</p>}
    {!readOnly && !candidates.length && <p className="field-hint">所有专业都已有等待记录，可在对应卡片调整起点；删除计时后可重新新建。</p>}
    <p className="field-hint">按每个专业选定环节的日期计时；Offer 和拒信后冻结，拒信灰色置底保留。</p>
    {selected && !readOnly && <p className="final-instruction">如需撤销，请划到页面最下面，点击“撤销最终专业”。</p>}
    {editingOrder && <p className="field-hint" role="status">拖动排序手柄，或聚焦手柄使用方向键、Home／End；保存后生效，取消不修改。</p>}
    {error && !configure && !colorTarget && <PopupNotice text={error} onClose={() => setError('')} />}
    {untrackedInterviews.length > 0 && <div className="waiting-grid waiting-interviews" aria-label="面试提醒">{untrackedInterviews.map(({ program, interview }) => {
      const branding = brandingFor(program)
      return <article key={program.id} className="waiting-card is-interview" data-testid={`interview-${program.id}`}><strong className="waiting-name"><MarqueeText focusable text={nameFor(program)} /></strong><div className="waiting-details">{branding && <UniversityMark branding={branding} className="waiting-school-mark" />}<WaitingLabel program={program} interview={interview} /></div></article>
    })}</div>}
    {selected ? <FinalProgramCard data={data} program={selected} /> : tracked.length ? <div ref={grid} className={`waiting-grid${editingOrder && !readOnly ? ' is-editing' : ''}`}
      onPointerMove={event => {
        if (!drag.current || drag.current.pointerId !== event.pointerId || readOnly || disabled || saving) return
        const held = drag.current
        if (floating.current) floating.current.style.translate = `${event.clientX - held.offsetX - held.left}px ${event.clientY - held.offsetY - held.top}px`
        const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-waiting-id]')?.dataset.waitingId
        if (target && target !== held.id && ids.includes(target)) { captureLayout(); setOrder(current => moveWaiting(current, held.id, target)) }
        const scroller = event.currentTarget.closest<HTMLElement>('.waiting-dialog'), bounds = scroller?.getBoundingClientRect()
        const delta = event.clientY < (bounds?.top ?? 0) + 60 ? -18 : event.clientY > (bounds?.bottom ?? innerHeight) - 60 ? 18 : 0
        if (scroller) scroller.scrollTop += delta; else if (delta) window.scrollBy(0, delta)
      }}
      onPointerUp={event => { if (drag.current?.pointerId !== event.pointerId) return; endDrag(); if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId) }}
      onPointerCancel={event => { if (drag.current?.pointerId === event.pointerId) endDrag(true) }} onLostPointerCapture={event => { if (drag.current?.pointerId === event.pointerId) endDrag(true) }}>{tracked.map(program => {
       const result = waitingResult(program, today)!
       const { appearance, interview, state, branding, backgroundColor } = presentation(program)
       return <article style={{ backgroundColor }} className={`waiting-card${state}${grabbed === program.id ? ' is-placeholder' : ''}`} key={program.id} data-waiting-id={program.id} data-testid={`waiting-${program.id}`}>
        {editingOrder && !readOnly && <button type="button" className="button small waiting-drag" disabled={disabled || saving} aria-label={tf('拖动项目 {0}', [program.serial])}
          onPointerDown={event => { if (event.button !== 0 || !event.isPrimary || drag.current) return; const rect = event.currentTarget.closest<HTMLElement>('.waiting-card')!.getBoundingClientRect(); drag.current = { id: program.id, initial: ids, pointerId: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top, left: rect.left, top: rect.top }; setPickup({ id: program.id, left: rect.left, top: rect.top, width: rect.width, height: rect.height }); event.currentTarget.closest<HTMLElement>('.waiting-grid')!.setPointerCapture(event.pointerId) }}
          onContextMenu={event => event.preventDefault()}
          onKeyDown={event => { if (event.key === 'Escape' && drag.current) { event.preventDefault(); event.stopPropagation(); endDrag(true); return } const index = ids.indexOf(program.id); const target = event.key === 'Home' ? ids[0] : event.key === 'End' ? ids.at(-1) : ['ArrowUp', 'ArrowLeft'].includes(event.key) ? ids[index - 1] : ['ArrowDown', 'ArrowRight'].includes(event.key) ? ids[index + 1] : undefined; if (target) { event.preventDefault(); captureLayout(); setOrder(moveWaiting(ids, program.id, target)) } }}
        >↕ <span>拖动排序</span></button>}
         <strong className="waiting-name"><MarqueeText focusable text={nameFor(program)} /></strong><div className="waiting-details">
         {branding && <UniversityMark key={branding.path} branding={branding} className="waiting-school-mark" />}
         <WaitingLabel program={program} today={today} interview={interview} /><small>{WAITING_SOURCES.find(s => s.value === program.waiting!.source)!.label} · <time>{result.start || tr('起点日期未设置')}</time>{(result.offer || result.rejected) && result.end && <> → <time>{result.end}</time></>}</small>{result.recorded && !result.rejected && <small>结束日期为标记 Offer 当天，不代表实际录取日期。</small>}{!readOnly && <div className="waiting-actions"><button className="text-button" disabled={disabled || saving || editingOrder} aria-label={`${tr('调整等待起点')} ${program.serial}`} onClick={() => { choose(program); setConfigure('edit') }}>调整等待起点</button>{!appearance.inactive && !result.offer && !result.rejected && <button className="text-button" disabled={disabled || saving || editingOrder} aria-label={tf('卡片颜色 {0}', [program.serial])} onClick={() => { setColorTarget(program); setColor(program.waiting?.color ?? (themeFor(program) ? 'university' : 'sky')); setError('') }}>卡片颜色</button>}<button className="text-button danger-quiet" disabled={disabled || saving || editingOrder} aria-label={tf('删除项目计时 {0}', [program.serial])} onClick={() => { setDeleting(program); setError('') }}>删除项目计时</button></div>}</div></article>
    })}</div> : <p className="waiting-empty">尚未设置等待起点。</p>}
    {pickup && (() => { const program = tracked.find(p => p.id === pickup.id); if (!program) return null; const { state, branding, interview, backgroundColor } = presentation(program), result = waitingResult(program, today)!; return createPortal(<Localized><article ref={floating} className={`waiting-card waiting-floating is-dragging${state}`} aria-hidden="true" style={{ left: pickup.left, top: pickup.top, width: pickup.width, minHeight: pickup.height, backgroundColor }}><span className="button small waiting-drag">↕ {tr('拖动排序')}</span><strong className="waiting-name" data-verbatim>{nameFor(program)}</strong><div className="waiting-details">{branding && <UniversityMark key={branding.path} branding={branding} className="waiting-school-mark" />}<WaitingLabel program={program} today={today} interview={interview} /><small>{WAITING_SOURCES.find(s => s.value === program.waiting!.source)!.label} · {result.start || tr('起点日期未设置')}</small></div></article></Localized>, grid.current?.closest('dialog') ?? document.body) })()}
    </CollapseBody>
    {decisionOpen && <FinalDecision data={data} readOnly={readOnly} disabled={disabled} onSave={onSave} onClose={() => setDecisionOpen(false)} />}
    {configure && !readOnly && <Modal title="设置等待起点" onClose={() => { if (!saving) setConfigure(null) }}><form className="cloud-tool-form" onSubmit={event => { event.preventDefault(); void save() }}>
      <fieldset className="editor-fieldset" disabled={saving || disabled}>
        <label>选择专业<select aria-label="选择专业" value={id} disabled={configure === 'edit'} onChange={event => choose(options.find(p => p.id === event.target.value))}>{options.map(p => <option data-verbatim key={p.id} value={p.id}>{p.serial}. {p.school} · {currentLocale().startsWith('zh') || !p.nameEn ? p.nameZh : p.nameEn}</option>)}</select></label>
        <label>计时起点<select aria-label="计时起点" value={source} onChange={event => setSource(event.target.value as WaitingSource | '')}><option value="">不显示等待天数</option>{WAITING_SOURCES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        <p className="field-hint">起点使用该环节已填写的计划日期，请确认它就是你希望开始计时的日期。已冻结的 Offer 再次保存会按当前起点重新计算。</p>
        {source && target && <p>所选日期：<time>{target.stages[source].date || tr('起点日期未设置')}</time></p>}
        {target?.stages.admission.status === 'Offer' && !target.stages.admission.offerDate && !target.waiting?.frozen && <p className="cloud-warning">旧 Offer 没有录取日期，请先在录取状态补填；不会用今天推测。</p>}
      </fieldset>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button className="button" type="button" disabled={saving} onClick={() => setConfigure(null)}>取消</button><button className="button primary" disabled={saving || disabled || !target}>{saving ? '正在保存…' : '保存等待设置'}</button></div>
    </form></Modal>}
    {colorTarget && !readOnly && <Modal title="卡片颜色" closeOnBackdrop={false} onClose={() => { if (!saving) setColorTarget(null) }}>
      <fieldset className="waiting-palette" disabled={saving || disabled}><legend>选择颜色</legend>
        {WAITING_COLORS.map(option => <label key={option.value} style={{ backgroundColor: option.background }}><input type="radio" name="waiting-color" value={option.value} checked={color === option.value} onChange={() => setColor(option.value)} />{option.label}</label>)}
        <label style={{ backgroundColor: themeFor(colorTarget)?.background }}><input type="radio" name="waiting-color" value="university" disabled={!themeFor(colorTarget)} checked={color === 'university'} onChange={() => setColor('university')} />校徽特色方案（实验）</label>
      </fieldset>
      {!themeFor(colorTarget) ? <p className="field-hint">此院校暂无已核实的特色配色，仍可使用8种颜色。</p> : !brandingFor(colorTarget) && <p className="field-hint">此院校暂无可用校徽，仍可使用已核实的学校特色配色。</p>}
      <div className="waiting-palette-sources"><a className="university-source" href="/university-themes/SOURCES.md" target="_blank" rel="noreferrer">特色配色参考来源</a><a className="university-source" href="/university-logos/ATTRIBUTION.md" target="_blank" rel="noreferrer">校徽来源与许可</a></div>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button className="button" disabled={saving} onClick={() => setColorTarget(null)}>取消</button><button className="button primary" disabled={saving || disabled} onClick={() => void saveColor()}>保存颜色</button></div>
    </Modal>}
    {deleting && !readOnly && <Modal title="删除项目计时" onClose={() => { if (!saving) setDeleting(null) }}><p data-verbatim>{deleting.school} · {deleting.nameZh}</p><p>确认删除该项目计时？只移除等待起点和冻结用时，不删除专业、录取日期或申请进度；以后可以重新新建计时。</p><div className="login-actions"><button className="button" disabled={saving} onClick={() => setDeleting(null)}>取消</button><button className="button danger-quiet" disabled={saving || disabled} onClick={() => void removeTimer()}>确认删除计时</button></div></Modal>}
  </section></Localized>
}
