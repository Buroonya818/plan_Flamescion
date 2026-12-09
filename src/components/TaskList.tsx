import type { AppData, Program, StageKey, Task } from '../types'
import { STAGES } from '../data/stages'
import { currentLocale, Localized } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { InterviewTime } from './AdmissionFields'
import { StatusBadge } from './Badges'
import { Icon } from './Icon'

export function programTitle(p: Program, schools: AppData['schools']) {
  const locale = currentLocale()
  return `${schoolDisplay(p.school, schools, locale)} · ${locale.startsWith('zh') || !p.nameEn ? p.nameZh : p.nameEn}`
}
export function TaskList({ tasks, programs, schools, onOpen }: { tasks: Task[]; programs: Program[]; schools: AppData['schools']; onOpen: (id: string, stage: StageKey) => void }) {
  const byId = new Map(programs.map(p => [p.id, p]))
  return <Localized><div className="day-task-list">{tasks.map(task => {
    const program = byId.get(task.programId); if (!program) return null
    const progress = program.stages[task.stage]
    const interview = task.followUp?.kind === '面试' ? task.followUp : undefined
    return <button type="button" key={`${task.programId}-${task.stage}-${task.followUp?.id ?? ''}`} className={`day-task${interview ? ' day-task-interview' : ''}`} onClick={() => onOpen(task.programId, task.stage)}><span className="mini-serial">{String(program.serial).padStart(2, '0')}</span><div><strong data-verbatim>{programTitle(program, schools)}</strong><div className="task-meta"><span>{interview ? '面试提醒' : task.followUp ? '录取跟进事项' : STAGES.find(s => s.key === task.stage)!.label}</span><StatusBadge stage={task.stage} status={task.followUp?.kind ?? progress.status} /></div>{interview ? <InterviewTime interview={interview} /> : <small>计划日期：<time>{task.date}</time></small>}{progress.note && <p data-verbatim>{progress.note}</p>}</div><Icon name="right" size={17} /></button>
  })}</div></Localized>
}
