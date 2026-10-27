import { useEffect, useState } from 'react'
import type { AppData, Program, WaitingSource } from '../types'
import { localDate } from '../lib/dates'
import { selectWaiting, WAITING_SOURCES, waitingResult } from '../lib/waiting'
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

export function WaitingPanel({ data, onSave, readOnly = false, disabled = false }: { data: AppData; onSave: (data: AppData) => boolean | Promise<boolean>; readOnly?: boolean; disabled?: boolean }) {
  const today = useToday()
  const [configure, setConfigure] = useState(false), [id, setId] = useState(''), [source, setSource] = useState<WaitingSource | ''>('')
  const [saving, setSaving] = useState(false), [error, setError] = useState('')
  const candidates = data.programs.filter(p => p.stages.admission.status !== '拒信')
  const tracked = candidates.filter(p => p.waiting)
  const target = candidates.find(p => p.id === id)
  function choose(program?: Program) { setId(program?.id ?? ''); setSource(program?.waiting?.source ?? ''); setError('') }
  async function save() {
    if (!target || readOnly || disabled) return
    setSaving(true); setError('')
    try { if (await onSave(selectWaiting(data, id, source || null, today))) setConfigure(false); else setError('未能保存，设置草稿已保留。') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '等待设置保存失败。') }
    finally { setSaving(false) }
  }
    return <Localized><section className="panel waiting-panel" aria-labelledby="waiting-heading"><div className="section-heading"><h2 id="waiting-heading">美好即将抵达......</h2>{!readOnly && <button className="button small" disabled={disabled || !candidates.length} onClick={() => { choose(candidates[0]); setConfigure(true) }}>新建等待记录表</button>}</div>
    <p className="field-hint">按每个专业选定环节的日期计时；Offer 后冻结，拒信不显示。</p>
    {tracked.length ? <div className="waiting-grid">{tracked.map(program => {
      const result = waitingResult(program, today)!
      return <article className="waiting-card" key={program.id} data-testid={`waiting-${program.id}`}><strong className="waiting-name"><MarqueeText focusable text={`${program.school} · ${currentLocale().startsWith('zh') || !program.nameEn ? program.nameZh : program.nameEn}`} /></strong><WaitingLabel program={program} today={today} /><small>{WAITING_SOURCES.find(s => s.value === program.waiting!.source)!.label} · <time>{result.start || tr('起点日期未设置')}</time>{result.offer && result.end && <> → <time>{result.end}</time></>}</small>{result.recorded && <small>结束日期为标记 Offer 当天，不代表实际录取日期。</small>}{!readOnly && <button className="text-button" disabled={disabled} aria-label={`${tr('调整等待起点')} ${program.serial}`} onClick={() => { choose(program); setConfigure(true) }}>调整等待起点</button>}</article>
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
  </section></Localized>
}
