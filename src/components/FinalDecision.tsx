import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { AppData, FinalDecision as Decision, Program } from '../types'
import { chooseFinalProgram, decisionPrograms, finalProgram } from '../lib/finalDecision'
import { moveWaiting } from '../lib/waiting'
import { currentLocale, Localized, tf } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { schoolBranding, universityBrandingById } from '../lib/universityBranding'
import { schoolTheme } from '../lib/universityThemes'
import { useDetailVisibility } from './DetailVisibilityContext'
import { UniversityMark } from './UniversityMark'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'

export function FinalProgramCard({ data, program, compact = false }: { data: AppData; program: Program; compact?: boolean }) {
  const hidden = useDetailVisibility().hiddenFields.includes('school')
  const identity = data.finalIdentity?.programId === program.id && finalProgram(data)?.id === program.id ? data.finalIdentity : undefined
  const card = identity ?? program
  const schools = identity ? [{ name: identity.school, code: '', ...(identity.schoolNameEn ? { nameEn: identity.schoolNameEn } : {}) }] : data.schools
  const branding = identity ? identity.schoolId === null ? undefined : identity.schoolId ? universityBrandingById(identity.schoolId) : schoolBranding(identity.school) : hidden ? undefined : program.offerSchoolId ? universityBrandingById(program.offerSchoolId) : schoolBranding(program.school, data.schools)
  return <Localized><article className={`final-program-card${compact ? ' is-compact' : ''}`} data-testid="final-program">
    <span className="final-kicker">最终选定 · 奔赴新程</span>
    {branding && <UniversityMark branding={branding} className="final-school-mark" />}
    <h2 data-verbatim>{schoolDisplay(card.school, schools, currentLocale())}</h2>
    <p className="final-program-name" data-verbatim>{currentLocale().startsWith('zh') || !card.nameEn ? card.nameZh : card.nameEn}</p>
    <span className="final-offer-total">{tf('合计 {0} 个 Offer', [data.programs.filter(p => p.stages.admission.status === 'Offer').length])}</span>
  </article></Localized>
}

interface Props { data: AppData; readOnly: boolean; disabled: boolean; onSave: (data: AppData, businessChange?: boolean) => boolean | Promise<boolean>; onClose: () => void }
export function FinalDecision({ data, readOnly, disabled, onSave, onClose }: Props) {
  const [draft, setDraft] = useState<Decision>(() => structuredClone(data.finalDecision ?? { order: [], abandoned: [] }))
  const [editing, setEditing] = useState(false), [choosing, setChoosing] = useState(false), [confirm, setConfirm] = useState<Program | null>(null)
  const [saving, setSaving] = useState(false), [error, setError] = useState('')
  const hidden = useDetailVisibility().hiddenFields.includes('school')
  const grid = useRef<HTMLDivElement>(null), floating = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: string; pointer: number; initial: string[]; offsetX: number; offsetY: number; left: number; top: number } | null>(null)
  const [pickup, setPickup] = useState<{ id: string; left: number; top: number; width: number; height: number } | null>(null)
  const rects = useRef(new Map<string, DOMRect>()), animations = useRef<Animation[]>([])
  const programs = decisionPrograms(data, draft), ids = programs.map(p => p.id), selected = finalProgram(data)
  const changed = JSON.stringify(draft) !== JSON.stringify(data.finalDecision ?? { order: [], abandoned: [] })
  const capture = () => { rects.current = new Map([...grid.current?.querySelectorAll<HTMLElement>('[data-decision-id]') ?? []].map(el => [el.dataset.decisionId!, el.getBoundingClientRect()])) }
  function end(cancel = false) { const held = drag.current; if (cancel && held) { capture(); setDraft(d => ({ ...d, order: held.initial })) } drag.current = null; setPickup(null) }
  useLayoutEffect(() => {
    animations.current.forEach(a => a.cancel()); animations.current = []
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) for (const el of grid.current?.querySelectorAll<HTMLElement>('[data-decision-id]') ?? []) {
      const old = rects.current.get(el.dataset.decisionId!), now = el.getBoundingClientRect()
      if (old && el.dataset.decisionId !== drag.current?.id) animations.current.push(el.animate([{ translate: `${old.left - now.left}px ${old.top - now.top}px` }, { translate: '0 0' }], { duration: 220, easing: 'ease-out' }))
    }
    rects.current.clear()
  }, [ids.join('|')])
  useEffect(() => () => { animations.current.forEach(a => a.cancel()); document.body.classList.remove('decision-sorting') }, [])
  useEffect(() => {
    if (!pickup) return
    document.body.classList.add('decision-sorting')
    const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(true) } }
    window.addEventListener('keydown', escape, true)
    return () => { document.body.classList.remove('decision-sorting'); window.removeEventListener('keydown', escape, true) }
  }, [pickup?.id])
  async function save(id?: string) {
    if (readOnly || saving || disabled) return
    setSaving(true); setError('')
    try {
      const next = { ...data, finalDecision: draft }
      if (await onSave(id ? chooseFinalProgram(next, id) : next, !!id)) {
        setDraft(id ? { ...draft, selectedId: id } : draft); setEditing(false); setChoosing(false); setConfirm(null)
      } else setError('未能保存，设置草稿已保留。')
    } catch (e) { setError(e instanceof Error ? e.message : '最终决策保存失败。') }
    finally { setSaving(false) }
  }
  function move(id: string, target: string) { capture(); setDraft(d => ({ ...d, order: moveWaiting(ids, id, target) })) }
  const name = (p: Program) => `${schoolDisplay(p.school, data.schools, currentLocale())} · ${currentLocale().startsWith('zh') || !p.nameEn ? p.nameZh : p.nameEn}`
  function content(p: Program, index: number, ghost = false) {
    const branding = hidden ? undefined : schoolBranding(p.school, data.schools), abandoned = draft.abandoned.includes(p.id)
    return <><span className="decision-number">{index + 1}</span><div className="decision-content">
      {branding && <UniversityMark branding={branding} className="decision-school-mark" />}
      <strong data-verbatim>{name(p)}</strong><span className="decision-status">{abandoned ? '已标记放弃' : 'Offer'}</span>
      {!ghost && choosing && !abandoned && !readOnly && <button className="button final-select" disabled={saving || disabled} onClick={() => setConfirm(p)}>选择本专业</button>}
      {!ghost && !choosing && !readOnly && p.id !== selected?.id && <div className="waiting-actions">
        {editing && <button className="button small waiting-drag" disabled={saving || disabled} aria-label={tf('拖动决策项目 {0}', [index + 1])}
          onPointerDown={e => { if (e.button !== 0 || !e.isPrimary || drag.current) return; const rect = e.currentTarget.closest<HTMLElement>('[data-decision-id]')!.getBoundingClientRect(); drag.current = { id: p.id, pointer: e.pointerId, initial: ids, offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top, left: rect.left, top: rect.top }; setPickup({ id: p.id, left: rect.left, top: rect.top, width: rect.width, height: rect.height }); grid.current!.setPointerCapture(e.pointerId) }} onContextMenu={e => e.preventDefault()}
          onKeyDown={e => { const target = e.key === 'Home' ? ids[0] : e.key === 'End' ? ids.at(-1) : ['ArrowUp', 'ArrowLeft'].includes(e.key) ? ids[index - 1] : ['ArrowDown', 'ArrowRight'].includes(e.key) ? ids[index + 1] : undefined; if (target) { e.preventDefault(); move(p.id, target) } }}>↕ <span>拖动排序</span></button>}
        <button className="text-button" disabled={saving || disabled || !!pickup} onClick={() => { capture(); setDraft(d => ({ ...d, abandoned: abandoned ? d.abandoned.filter(id => id !== p.id) : [...d.abandoned, p.id] })) }}>{abandoned ? '取消标记放弃' : '标记放弃'}</button>
      </div>}
    </div></>
  }
  return <Modal title="最终决策" wide closeOnBackdrop={false} onClose={() => { if (!saving && !pickup) onClose() }}><Localized><div className="final-decision">
    {!readOnly && !selected && <button className="button final-decide-button" disabled={saving || disabled || !!pickup || !programs.some(p => !draft.abandoned.includes(p.id))} aria-pressed={choosing} onClick={() => { setChoosing(v => !v); setEditing(false) }}>最终决定</button>}
    {choosing && <p className="final-instruction" role="status">点击闪金光的专业，确认你的最终选择。</p>}
    <p className="field-hint">只列出已获得 Offer 的专业；放弃标记不改变录取结果，灰色项目固定置底。</p>
    {selected && <><FinalProgramCard data={data} program={selected} /><p className="final-instruction">如需撤销，请划到页面最下面，点击“撤销最终专业”。</p></>}
    {!readOnly && !choosing && <div className="waiting-actions">{editing ? <><button className="button small" disabled={saving || !!pickup} onClick={() => { setDraft(structuredClone(data.finalDecision ?? { order: [], abandoned: [] })); setEditing(false) }}>取消排序</button><button className="button small primary" disabled={saving || disabled || !!pickup} onClick={() => void save()}>保存决策顺序</button></> : <><button className="button small" disabled={saving || disabled || programs.length < 2} onClick={() => { setDraft(d => ({ ...d, order: ids })); setEditing(true) }}>修改决策排序</button>{changed && <button className="button small primary" disabled={saving || disabled} onClick={() => void save()}>保存决策设置</button>}</>}</div>}
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div ref={grid} className={`decision-list${choosing ? ' is-choosing' : ''}${editing ? ' is-editing' : ''}`}
      onPointerMove={e => { const held = drag.current; if (!held || held.pointer !== e.pointerId) return; if (floating.current) floating.current.style.translate = `${e.clientX - held.offsetX - held.left}px ${e.clientY - held.offsetY - held.top}px`; const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-decision-id]')?.dataset.decisionId; if (target && target !== held.id && ids.includes(target)) move(held.id, target); const bounds = e.currentTarget.closest('dialog')!.getBoundingClientRect(), delta = e.clientY < bounds.top + 65 ? -18 : e.clientY > bounds.bottom - 65 ? 18 : 0; if (delta) e.currentTarget.closest('dialog')!.scrollTop += delta }}
      onPointerUp={e => { if (drag.current?.pointer !== e.pointerId) return; end(); if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId) }} onPointerCancel={e => { if (drag.current?.pointer === e.pointerId) end(true) }} onLostPointerCapture={e => { if (drag.current?.pointer === e.pointerId) end(true) }}>
      {programs.map((p, i) => { if (p.id === selected?.id) return null; const abandoned = draft.abandoned.includes(p.id), theme = hidden ? undefined : schoolTheme(p.school, data.schools); return <article key={p.id} data-decision-id={p.id} onClick={() => { if (choosing && !abandoned && !readOnly && !saving && !disabled) setConfirm(p) }} className={`decision-card${abandoned ? ' is-abandoned' : ''}${pickup?.id === p.id ? ' is-placeholder' : ''}`} style={{ backgroundColor: abandoned ? '#e0e3e7' : theme?.background ?? '#deedff' }}>{content(p, i)}</article> })}
    </div>
    {!programs.length && <p>尚未获得 Offer，最终决策将在收到 Offer 后可用。</p>}
    {pickup && (() => { const p = programs.find(p => p.id === pickup.id); return p ? createPortal(<div ref={floating} aria-hidden="true" className={`decision-card decision-floating${draft.abandoned.includes(p.id) ? ' is-abandoned' : ''}`} style={{ left: pickup.left, top: pickup.top, width: pickup.width, minHeight: pickup.height, backgroundColor: draft.abandoned.includes(p.id) ? '#e0e3e7' : hidden ? '#deedff' : schoolTheme(p.school, data.schools)?.background ?? '#deedff' }}>{content(p, ids.indexOf(p.id), true)}</div>, grid.current!.closest('dialog')!) : null })()}
    {confirm && !readOnly && <Modal title="你是否最终选定本专业？" closeOnBackdrop={false} onClose={() => { if (!saving) setConfirm(null) }}><div className="final-confirm"><p data-verbatim>{name(confirm)}</p><p>选定后将突出展示这个专业，并开启喜庆主题；仍可在页面最底部撤销。</p><p>最终大卡的校名、专业名和可用校徽将无需解锁即可查看；其它敏感信息仍受保护，撤销后恢复隐藏。</p>{error && <p role="alert">{error}</p>}<div className="login-actions"><button className="button" disabled={saving} onClick={() => setConfirm(null)}>否，继续考虑</button><button className="button final-decide-button" disabled={saving || disabled} onClick={() => void save(confirm.id)}>是，最终选定</button></div></div></Modal>}
  </div></Localized></Modal>
}

export function RevokeFinalProgram({ data, disabled, onSave }: { data: AppData; disabled: boolean; onSave: (data: AppData) => boolean | Promise<boolean> }) {
  const [confirm, setConfirm] = useState(false), [saving, setSaving] = useState(false), [error, setError] = useState('')
  if (!finalProgram(data)) return null
  return <Localized><section className="revoke-final"><button className="text-button danger-quiet" disabled={disabled || saving} onClick={() => setConfirm(true)}>撤销最终专业</button>
    {confirm && <Modal title="撤销最终专业" closeOnBackdrop={false} onClose={() => { if (!saving) setConfirm(false) }}><p>确定撤销最终专业？将恢复全部等待卡片和普通主题，Offer、决策排序及放弃标记会保留。</p>{error && <p role="alert">{error}</p>}<div className="login-actions"><button className="button" disabled={saving} onClick={() => setConfirm(false)}>取消</button><button className="button danger-quiet" disabled={saving || disabled} onClick={async () => { setSaving(true); setError(''); try { if (await onSave(chooseFinalProgram(data, null))) setConfirm(false); else setError('未能保存，设置草稿已保留。') } catch (e) { setError(e instanceof Error ? e.message : '最终决策保存失败。') } finally { setSaving(false) } }}>确认撤销最终专业</button></div></Modal>}
  </section></Localized>
}
