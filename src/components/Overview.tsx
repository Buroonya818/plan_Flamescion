import { useMemo, useState } from 'react'
import type { Program, StageKey, Task } from '../types'
import { overviewProgress } from '../lib/overview'
import { sortedWaitingPrograms } from '../lib/waiting'
import { finalProgram } from '../lib/finalDecision'
import { Localized, tr } from '../lib/i18n'
import { FinalProgramCard } from './FinalDecision'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'
import { useDetailVisibility } from './DetailVisibilityContext'
import { StatusBadge } from './Badges'
import { RecommendationBoardBody, type BoardProps } from './RecommendationBoard'
import { TaskList, programTitle } from './TaskList'
import { WaitingCard } from './WaitingCard'
import { useToday } from './WaitingPanel'

const metrics = [
  { id: 'materials', label: '材料已备全', title: '材料尚未备全的专业', tone: 'purple', icon: 'edit', unit: '份材料清单' },
  { id: 'applications', label: '网申已递交', title: '尚未递交的网申', tone: 'blue', icon: 'plane', unit: '个申请' },
  { id: 'recommendations', label: '网推已全部提交', title: '推荐人看板', tone: 'teal', icon: 'check', unit: '个项目' },
  { id: 'offers', label: '已获得 Offer', title: '已获得 Offer', tone: 'green', icon: 'spark', unit: '个好消息' },
  { id: 'tasks', label: '待办任务', title: '待办任务', tone: 'orange', icon: 'calendar', unit: '项已安排' },
  { id: 'results', label: '已获得结果', title: '尚未获得结果的专业', tone: 'indigo', icon: 'list', unit: '个项目' },
] as const
type Metric = typeof metrics[number]['id']
type OverviewProps = BoardProps & { tasks: Task[]; onOpen: (id: string, stage: StageKey) => void }

function Empty({ text, success = false }: { text: string; success?: boolean }) {
  return <Localized><p role="status" className={success ? 'overview-success' : 'overview-empty'}>{success && <Icon name="spark" size={23} />}<span>{text}</span></p></Localized>
}
function OutcomeCards({ data, rows, offers }: Pick<BoardProps, 'data'> & { rows: Program[]; offers: boolean }) {
  const today = useToday(), sorted = useMemo(() => sortedWaitingPrograms(data, rows, offers ? 'offer' : 'duration', today), [data, rows, offers, today])
  if (!rows.length) return offers ? <Empty text="静待佳音......" /> : data.programs.length ? <Empty success text="申请季结束！祝贺你闯关成功！" /> : <Empty text="暂无申请项目。" />
  return <Localized><p className="field-hint">{offers ? '按获得 Offer 顺序（早→晚）' : '按等待天数排列（长→短）'}</p><div className="waiting-grid">{sorted.map(program => <WaitingCard key={program.id} program={program} schools={data.schools} today={today} />)}</div></Localized>
}
function Outstanding({ data, rows, stage }: Pick<BoardProps, 'data'> & { rows: Program[]; stage: 'ps' | 'application' }) {
  const notesHidden = useDetailVisibility().hiddenFields.includes('notes')
  if (!rows.length) return data.programs.length ? <Empty success text={stage === 'ps' ? '材料已经全部备齐！' : '你已递交全部申请，祝好运！'} /> : <Empty text="暂无申请项目。" />
  return <Localized><ul className="overview-outstanding">{rows.map(p => <li key={p.id}><span className="mini-serial">{String(p.serial).padStart(2,'0')}</span><div><strong data-verbatim>{programTitle(p, data.schools)}</strong>{stage === 'ps' && !notesHidden && p.stages.ps.missing.length > 0 && <small data-verbatim>{p.stages.ps.missing.join(' · ')}</small>}</div><StatusBadge stage={stage} status={p.stages[stage].status} /></li>)}</ul></Localized>
}
export function Overview({ tasks, onOpen, ...board }: OverviewProps) {
  const { data } = board, { programs } = data, collapse = usePanelCollapse('申请总览'), { hiddenFields } = useDetailVisibility()
  const [open, setOpen] = useState<Metric | null>(null), active = metrics.find(m => m.id === open)
  const progress = useMemo(() => overviewProgress(data), [programs, data.customization]), n = programs.length
  const counts = { materials: n - progress.materials.length, applications: n - progress.applications.length, recommendations: progress.recommendations, offers: progress.offers.length, tasks: tasks.length, results: progress.results }
  const selected = finalProgram(data), complete = n > 0 && counts.applications === n
  return <Localized><section className={`panel overview-panel${selected ? ' final-overview' : ''}`} aria-labelledby="overview-heading">
    <div className="section-heading"><h2 id="overview-heading"><Icon name="chart" />申请总览</h2>{collapse.toggle}</div><CollapseBody {...collapse}>
    {selected ? <FinalProgramCard data={data} program={selected} compact /> : <div className="overview-hero"><div><span className="hero-label">目标申请专业</span><div className="hero-number">{n}<span>个</span></div><span className="hero-caption">{hiddenFields.includes('school') ? '院校信息已隐藏' : tr(`跨越 ${new Set(programs.map(p => p.school)).size} 所院校，奔赴下一段旅程`)}</span></div><div className="hero-symbol"><Icon name="plane" size={42} /></div></div>}
    <div className="overview-stats">{metrics.map(m => <button type="button" aria-haspopup="dialog" data-metric={m.id} className={`stat-card stat-${m.tone}`} key={m.id} onClick={() => setOpen(m.id)}><span className="stat-icon"><Icon name={m.icon} size={16} /></span><span className="stat-label">{m.label}</span><span className="stat-number">{counts[m.id]}<small>{m.unit}</small></span></button>)}</div>
    <div className={`overview-progress${complete ? ' is-complete' : ''}`}><div><span>网申递交情况</span><strong>{counts.applications} / {n}</strong></div><div className="track"><span style={{ width: `${counts.applications / (n || 1) * 100}%` }} /></div><p>{complete ? '你已递交全部申请，祝好运！' : '不必一步到位，每一次推进都值得记录。'}</p></div>
    </CollapseBody>
    {active && <Modal title={active.title} wide={open === 'offers' || open === 'results'} className="overview-detail" onClose={() => setOpen(null)}>
      {open === 'materials' && <Outstanding data={data} rows={progress.materials} stage="ps" />}
      {open === 'applications' && <Outstanding data={data} rows={progress.applications} stage="application" />}
      {open === 'recommendations' && <RecommendationBoardBody {...board} />}
      {open === 'offers' && <OutcomeCards data={data} rows={progress.offers} offers />}
      {open === 'results' && <OutcomeCards data={data} rows={progress.waiting} offers={false} />}
      {open === 'tasks' && (tasks.length ? <TaskList tasks={[...tasks].sort((a,b) => a.date.localeCompare(b.date) || (a.interview?.time ?? '').localeCompare(b.interview?.time ?? ''))} programs={programs} schools={data.schools} onOpen={(id,stage) => { setOpen(null); onOpen(id,stage) }} /> : <Empty text="当前暂无待办任务" />)}
    </Modal>}
  </section></Localized>
}
