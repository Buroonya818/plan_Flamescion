import type { AdmissionEvent, Progress } from '../types'
import { ADMISSION_EVENT_LIMIT, admissionEventOptions } from '../lib/admission'
import { currentLocale, Localized, tf, tr } from '../lib/i18n'
import { StatusBadge } from './Badges'
import { useCustomization } from './CustomizationContext'
import { Icon } from './Icon'

export function InterviewTime({ interview }: { interview: AdmissionEvent }) {
  if (!interview.date) return <span>{tr('面试：日期待定')}</span>
  const date = new Date(`${interview.date}T00:00:00Z`).toLocaleDateString(currentLocale(), { month: 'long', day: 'numeric', timeZone: 'UTC' })
  return <time dateTime={interview.time ? `${interview.date}T${interview.time}` : interview.date}>{tf('面试：{0} · {1}', [date, interview.time ?? tr('时间待定')])}</time>
}

export function AdmissionFields({ progress, readOnly, onChange }: { progress: Progress; readOnly: boolean; onChange: (value: Progress) => void }) {
  const events = progress.admissionEvents ?? []
  const options = admissionEventOptions(useCustomization())
  if (readOnly && !events.length) return null
  function save(events: AdmissionEvent[]) {
    const { admissionEvents: previous, ...base } = progress
    onChange({ ...base, ...(events.length ? { status: previous?.length ? progress.status : progress.status ?? '等待中', admissionEvents: events } : {}) })
  }
  function change(id: string, patch: Partial<AdmissionEvent>) {
    save(events.map(event => {
      if (event.id !== id) return event
      const { completed, time, ...row } = { ...event, ...patch }
      return { ...row, ...(completed ? { completed: true } : {}), ...(row.kind === '面试' && row.date && time ? { time } : {}) }
    }))
  }
  return <Localized><fieldset className="admission-fields">
    <legend>录取跟进事项（第二类别）</legend>
    {!readOnly && <p className="field-hint">可分别记录补充材料、笔试和面试等事项。首次添加时，未设置的主状态会变为等待中；已设置的主状态保持不变。</p>}
    {events.map((event, index) => readOnly ? <div key={event.id} className="admission-event-summary"><StatusBadge stage="admission" status={event.kind} /><span>{event.date || tr('日期未设置')}{event.time ? ` · ${event.time}` : ''}</span>{event.completed && <strong>已完成</strong>}</div> :
      <div className="admission-event-row" key={event.id}>
        <label>跟进类型<select aria-label={tf('跟进类型 {0}', [index + 1])} value={event.kind} onChange={e => change(event.id, { kind: e.target.value })}>
          {options.map(option => <option key={option.value} data-verbatim={option.value.startsWith('custom-')} value={option.value}>{option.label ?? option.value}</option>)}
        </select></label>
        <label>事项日期<input aria-label={tf('事项日期 {0}', [index + 1])} type="date" min="1000-01-01" max="9999-12-31" value={event.date} onChange={e => change(event.id, { date: e.target.value })} /></label>
        {event.kind === '面试' && <label>面试时间<input aria-label={tf('面试时间 {0}', [index + 1])} type="time" disabled={!event.date} value={event.time ?? ''} onChange={e => change(event.id, { time: e.target.value })} /></label>}
        <label className="check-label"><input type="checkbox" aria-label={tf('跟进事项 {0} 已完成', [index + 1])} checked={event.completed === true} onChange={e => change(event.id, { completed: e.target.checked })} />已完成</label>
        <button className="button small danger-quiet" type="button" aria-label={tf('移除此跟进事项 {0}', [index + 1])} onClick={() => save(events.filter(row => row.id !== event.id))}>移除</button>
      </div>)}
    {!readOnly && <><button className="button small" type="button" disabled={events.length >= ADMISSION_EVENT_LIMIT || !options.length} onClick={() => save([...events, { id: crypto.randomUUID(), kind: options[0].value, date: '' }])}><Icon name="plus" size={14} />添加跟进事项</button>
      <p className="field-hint">有日期的未完成跟进会出现在待办和日历。勾选「已完成」并保存可结束提醒；取消勾选并保存可恢复。</p></>}
  </fieldset></Localized>
}
