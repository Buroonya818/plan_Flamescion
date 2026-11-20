import { useState } from 'react'
import { GLOBAL_TASKS, STAGES } from '../data/stages'
import { isComplete, monthDays, optionFor, statusCounts } from '../lib/domain'
import type { AppData, GlobalKey, Program, StageKey, StatusFilter, Task } from '../types'
import { StatusBadge } from './Badges'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { useCustomization } from './CustomizationContext'
import { configFor, globalComplete, globalOption, optionStyle } from '../lib/customization'
import { currentLocale, Localized, tf, tr } from '../lib/i18n'
import { taskUrgency } from '../lib/dates'
import { useToday } from './WaitingPanel'
import { useDetailVisibility } from './DetailVisibilityContext'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'
import { PreparationPanel } from './PreparationPanel'
import type { Preparation } from '../types'
import { finalProgram } from '../lib/finalDecision'
import { FinalProgramCard } from './FinalDecision'
import { InterviewTime } from './AdmissionFields'
import { compareInterview } from '../lib/admission'
import { schoolDisplay } from '../lib/schoolDisplay'

export function Overview({ programs, tasks, data }: { programs: Program[]; tasks: Task[]; data?: AppData }) {
  const collapse = usePanelCollapse('申请总览')
  const customization = useCustomization()
  const { hiddenFields } = useDetailVisibility()
  const stats = [
    { label: '材料 已备全', value: programs.filter(p => isComplete('ps', p.stages.ps.status, customization)).length, tone: 'purple', unit: '份材料清单', icon: 'edit' },
    { label: '网申已递交', value: programs.filter(p => isComplete('application', p.stages.application.status, customization)).length, tone: 'blue', unit: '个申请', icon: 'plane' },
    { label: '已获得 Offer', value: programs.filter(p => p.stages.admission.status === 'Offer').length, tone: 'green', unit: '个好消息', icon: 'spark' },
    { label: '待办任务', value: tasks.length, tone: 'orange', unit: '项已安排', icon: 'calendar' },
  ] as const
  const submitted = stats[1].value
  const selected = data && finalProgram(data)
  if (data && selected) return <Localized><section className="panel overview-panel final-overview" aria-labelledby="overview-heading"><div className="section-heading"><h2 id="overview-heading"><Icon name="chart" />申请总览</h2>{collapse.toggle}</div><CollapseBody {...collapse}><FinalProgramCard data={data} program={selected} compact /></CollapseBody></section></Localized>
  return <Localized><section className="panel overview-panel" aria-labelledby="overview-heading">
    <div className="section-heading"><h2 id="overview-heading"><Icon name="chart" />申请总览</h2>{collapse.toggle}</div>
    <CollapseBody {...collapse}>
    <div className="overview-hero"><div><span className="hero-label">目标申请专业</span><div className="hero-number">{programs.length}<span>个</span></div><span className="hero-caption">{hiddenFields.includes('school') ? '院校信息已隐藏' : tr(`跨越 ${new Set(programs.map(p => p.school)).size} 所院校，奔赴下一段旅程`)}</span></div><div className="hero-symbol"><Icon name="plane" size={42} /></div></div>
    <div className="overview-stats">{stats.map(stat => <div className={`stat-card stat-${stat.tone}`} key={stat.label}><span className="stat-icon"><Icon name={stat.icon} size={17} /></span><span className="stat-label">{stat.label}</span><div className="stat-number">{stat.value}<small>{stat.unit}</small></div></div>)}</div>
    <div className="overview-progress"><div><span>网申递交情况</span><strong>{submitted} / {programs.length}</strong></div><div className="track"><span style={{ width: `${submitted / (programs.length || 1) * 100}%` }} /></div><p>不必一步到位，每一次推进都值得记录。</p></div>
    </CollapseBody>
  </section></Localized>
}

export function TaskCalendar({ tasks, programs, schools, onOpen, readOnly = false }: { tasks: Task[]; programs: Program[]; schools?: AppData['schools']; onOpen: (id: string, stage: StageKey) => void; readOnly?: boolean }) {
  const collapse = usePanelCollapse('任务日历')
  const [month, setMonth] = useState(() => { const now = new Date(); return { year: now.getFullYear(), month: now.getMonth() } })
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const today = useToday()
  const counts = new Map<string, number>()
  const interviewCounts = new Map<string, number>()
  for (const task of tasks) {
    counts.set(task.date, (counts.get(task.date) ?? 0) + 1)
    if (task.interview) interviewCounts.set(task.date, (interviewCounts.get(task.date) ?? 0) + 1)
  }
  const dayTasks = tasks.filter(task => task.date === selectedDate).sort((a, b) => a.interview && b.interview ? compareInterview(a.interview, b.interview) : Number(!!b.interview) - Number(!!a.interview))
  const next = tasks.filter(task => task.interview && task.date >= today).sort((a, b) => compareInterview(a.interview!, b.interview!))[0]
  const nextProgram = next && programs.find(program => program.id === next.programId)
  const programName = (program: Program) => `${schoolDisplay(program.school, schools, currentLocale())} · ${currentLocale().startsWith('zh') || !program.nameEn ? program.nameZh : program.nameEn}`
  function move(delta: number) { const next = new Date(month.year, month.month + delta, 1); setMonth({ year: next.getFullYear(), month: next.getMonth() }) }
  function showDate(date: string) { const [year, month] = date.split('-').map(Number); setMonth({ year, month: month - 1 }); setSelectedDate(date) }
  return <Localized><section className="panel calendar-panel" aria-labelledby="calendar-heading">
    <div className="section-heading"><h2 id="calendar-heading"><Icon name="calendar" />任务日历</h2>{collapse.toggle}</div>
    <CollapseBody {...collapse}>
    <div className="calendar-inner">
      {next?.interview && nextProgram && <button className="calendar-interview-banner" type="button" onClick={() => showDate(next.date)}><Icon name="calendar" size={20} /><span><strong>最近的面试</strong><InterviewTime interview={next.interview} /><small data-verbatim>{programName(nextProgram)}</small></span><Icon name="right" size={17} /></button>}
      <div className="calendar-toolbar"><div className="month-controls"><button className="icon-button" aria-label="上个月" onClick={() => move(-1)}><Icon name="left" size={16} /></button><h3>{new Date(month.year, month.month).toLocaleDateString(currentLocale(), { year: 'numeric', month: 'long' })}</h3><button className="icon-button" aria-label="下个月" onClick={() => move(1)}><Icon name="right" size={16} /></button></div><button className="today-button" onClick={() => { const now = new Date(); setMonth({ year: now.getFullYear(), month: now.getMonth() }) }}>回到今天</button></div>
      <div className="weekdays">{['一','二','三','四','五','六','日'].map(day => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid">{monthDays(month.year, month.month).map(day => {
        const count = counts.get(day.date) ?? 0
        const interviews = interviewCounts.get(day.date) ?? 0
        const urgency = taskUrgency(day.date, today)
        return <button key={day.date} data-testid={`day-${day.date}`} aria-label={interviews ? tf('{0}，{1} 个待办任务，含 {2} 场面试', [day.date, count, interviews]) : `${day.date}，${count} 个待办任务`} title={interviews ? tr('面试提醒') : count ? tr(urgency.label) : undefined} style={count && !interviews ? { backgroundColor: urgency.background, borderColor: urgency.color } : undefined} aria-current={day.date === today ? 'date' : undefined} className={`calendar-day ${day.inMonth ? '' : 'outside-month'} ${day.date === today ? 'is-today' : ''} ${count ? 'has-tasks' : ''}${interviews ? ' has-interview' : ''}`} onClick={() => setSelectedDate(day.date)}><span>{day.day}{interviews > 0 && <i className="interview-day-mark" aria-hidden="true">!</i>}</span>{count > 0 && <strong className="task-count" style={{ backgroundColor: interviews ? '#5b21b6' : urgency.color, borderColor: interviews ? '#5b21b6' : urgency.color, color: '#FFFFFF' }}>{count}</strong>}</button>
      })}</div>
      <div className="calendar-legend"><span><i className="legend-dot" />数字 = 当天未完成任务数</span><span>{tasks.length ? `已安排 ${tasks.length} 项待办` : '设置计划日期，待办会出现在这里'}</span></div>
    </div>
    </CollapseBody>
    {selectedDate && <Modal title={`${selectedDate} · 待办任务`} onClose={() => setSelectedDate(null)}>
      <p className="day-intro">{dayTasks.length ? `共 ${dayTasks.length} 项未完成任务，点击可${tr(readOnly ? '查看' : '编辑')}对应进度。` : '这一天没有已安排的未完成任务。'}</p>
      <div className="day-task-list">{dayTasks.map(task => {
        const program = programs.find(p => p.id === task.programId)!
        const progress = program.stages[task.stage]
         return <button key={`${task.programId}-${task.stage}-${task.interview?.id ?? ''}`} className={`day-task${task.interview ? ' day-task-interview' : ''}`} onClick={() => { setSelectedDate(null); onOpen(task.programId, task.stage) }}><span className="mini-serial">{String(program.serial).padStart(2, '0')}</span><div><strong data-verbatim>{programName(program)}</strong><div className="task-meta"><span>{task.interview ? '面试提醒' : STAGES.find(s => s.key === task.stage)!.label}</span><StatusBadge stage={task.stage} status={progress.status} /></div>{task.interview ? <InterviewTime interview={task.interview} /> : <small>计划日期：{task.date}</small>}{progress.note && <p data-verbatim>{progress.note}</p>}</div><Icon name="right" size={17} /></button>
      })}</div>
      <div className="modal-footer"><span /><button className="button" onClick={() => setSelectedDate(null)}>关闭</button></div>
    </Modal>}
  </section></Localized>
}

export function StageSummary({ data, filter, onFilter, readOnly, disabled, onPreparation }: { data: AppData; filter: StatusFilter | null; onFilter: (filter: StatusFilter) => void; readOnly: boolean; disabled?: boolean; onPreparation: (preparation: Preparation) => boolean | Promise<boolean> }) {
  const collapse = usePanelCollapse('阶段汇总')
  const [tab, setTab] = useState('during')
  const tabs = [{ id: 'before', label: '申请前', desc: '材料筹备' }, { id: 'during', label: '申请中', desc: '申请与录取跟进' }, { id: 'after', label: '申请后', desc: '入学后置' }]
  const complete = GLOBAL_TASKS.filter(g => globalComplete(data, g.key)).length
  const customization = useCustomization()
  return <Localized><section className="panel summary-panel" aria-labelledby="summary-heading"><div className="section-heading"><h2 id="summary-heading"><Icon name="chart" />阶段汇总</h2>{collapse.toggle}</div>
    <CollapseBody {...collapse}>
    <p className="subtle-label">统计全部 {data.programs.length} 个专业 · 点击状态筛选</p>
    <div className="stage-tabs" role="tablist" aria-label="申请阶段">{tabs.map((item, index) => <button key={item.id} id={`tab-${item.id}`} role="tab" aria-selected={tab === item.id} aria-controls="stage-content" tabIndex={tab === item.id ? 0 : -1} className={`stage-tab tab-${item.id} ${tab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)} onKeyDown={event => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : 2)) % 3]; setTab(next.id); document.getElementById(`tab-${next.id}`)?.focus() } }}><span>{item.label}</span><span className="tab-separator">|</span>{item.desc}</button>)}</div>
    <div id="stage-content" role="tabpanel" aria-labelledby={`tab-${tab}`}>
      {tab === 'after' ? <div className="post-summary"><div className="post-summary-icon"><Icon name="plane" size={30} /></div><div><h3>入学准备，统一管理</h3><p>6 个全局任务，不按专业重复填写，也不受 Offer 状态限制。</p></div><a href="#post-tasks" className="button">查看全局任务 <Icon name="right" size={15} /></a><span className="post-ratio">{complete}<small> / 6 已完成</small></span></div>
        : <div className="summary-grid">{STAGES.filter(stage => tab !== 'before' || stage.key === 'ps').map((stage, index) => {
          const counts = statusCounts(data.programs, stage.key, customization)
          return <article className="summary-card" key={stage.key}><div className="summary-card-heading"><h3><span className="stage-number">{index + 1}</span>{stage.label}</h3><span>共 {data.programs.length}</span></div><div className="summary-rows">{[...counts].map(([status, count]) => {
            const option = optionFor(stage.key, status, customization)
            const label = option?.label ?? status ?? '未设置'
            const tone = option?.tone ?? 'gray'
            const selected = filter?.stage === stage.key && filter.status === status
            return <button key={status ?? '__unset'} className={`summary-row ${selected ? 'is-filtered' : ''}`} aria-label={`筛选${tr(stage.label)}：${status?.startsWith('custom-') ? label : tr(label)}，${count} 个专业`} aria-pressed={selected} onClick={() => onFilter({ stage: stage.key, status })}><span data-verbatim={status?.startsWith('custom-')} className="summary-status">{label}</span><span className="summary-track"><span className={`bar-${tone}`} style={{ width: `${count / (data.programs.length || 1) * 100}%`, ...(option?.color ? { backgroundColor: option.color } : {}) }} /></span><strong>{count}</strong><small>{Math.round(count / (data.programs.length || 1) * 100)}%</small></button>
          })}</div></article>
        })}</div>}
    </div>
    </CollapseBody>
  </section>{tab === 'before' && <PreparationPanel data={data} readOnly={readOnly} disabled={disabled} onSave={onPreparation} />}</Localized>
}

export function GlobalTasks({ data, onToggle, readOnly = false }: { data: AppData; onToggle: (key: GlobalKey, value: boolean | string) => void; readOnly?: boolean }) {
  const collapse = usePanelCollapse('申请后 · 入学准备')
  const complete = GLOBAL_TASKS.filter(g => globalComplete(data, g.key)).length
  return <Localized><section className="panel post-panel" id="post-tasks" aria-labelledby="post-heading"><div className="section-heading"><div><span className="eyebrow">开启下一段旅程</span><h2 id="post-heading"><Icon name="plane" />申请后 · 入学准备</h2></div>{collapse.toggle}</div><CollapseBody {...collapse}><span className="global-total">已完成 <strong>{complete}</strong> / 6</span><div className="global-grid">{GLOBAL_TASKS.map((task, index) => {
    const current = globalOption(data, task.key)
    const options = configFor(data).globals[task.key]
    return <div key={task.key}>
      <button disabled={readOnly} className={`global-card ${current.complete ? 'is-complete' : ''}`} aria-pressed={current.complete} aria-label={`${tr(task.label)}：${current.value.startsWith('custom-') ? current.label : tr(current.label!)}`} onClick={() => onToggle(task.key, !current.complete)}>
        <span className="global-icon">{current.complete ? <Icon name="check" size={21} /> : String(index + 1).padStart(2, '0')}</span><div><strong>{task.label}</strong><small>{task.hint}</small></div>
        <span data-verbatim={current.value.startsWith('custom-')} className={`status-badge tone-${current.tone}`} style={optionStyle(current)}>{current.label}</span>
      </button>
      {options.length > 2 && <label className="global-level">进度档位<select aria-label={`${tr(task.label)} ${tr('进度档位')}`} disabled={readOnly} value={String(data.globals[task.key])} onChange={e => onToggle(task.key, e.target.value === 'true' ? true : e.target.value === 'false' ? false : e.target.value)}>{options.map(o => <option data-verbatim={o.value.startsWith('custom-')} key={o.value} value={o.value}>{o.label ?? o.value}</option>)}</select></label>}
    </div>
  })}</div></CollapseBody></section></Localized>
}
