import { memo, useEffect, useMemo, useState } from 'react'
import { SORT_OPTIONS, STAGES } from '../data/stages'
import { filterPrograms, formatUpdatedAt, furthestStage, movePin, optionFor, referenceCny, sortPrograms } from '../lib/domain'
import type { Program, SchoolInfo, SortMode, StageKey, StatusFilter } from '../types'
import { Indicator, StatusBadge } from './Badges'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { formatAmount } from './MoneyFields'
import { useCustomization } from './CustomizationContext'
import { currentLocale, Localized, tf, tr, useLocale } from '../lib/i18n'
import { defaultCustomization, DEFAULT_MATERIAL_ITEMS, DEFAULT_RECOMMENDATION_ITEMS } from '../lib/customization'
import { MarqueeText } from './MarqueeText'
import { useDetailVisibility } from './DetailVisibilityContext'
import { useNarrowLayout } from '../hooks/useNarrowLayout'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'
import { schoolDisplay } from '../lib/schoolDisplay'
import { recommenderStatus } from '../lib/recommendations'
import { schoolBranding } from '../lib/universityBranding'
import { UniversityMark } from './UniversityMark'

function liveProgress(program: Program, customization: ReturnType<typeof useCustomization>) {
  const index = furthestStage(program, customization)
  const stage = program.stages.admission.status === '拒信' ? 'admission' : program.stages.decision.status === '已放弃' ? 'decision' : STAGES[Math.max(0, index - 1)].key
  const status = program.stages[stage].status
  return status ? `${tr(STAGES.find(s => s.key === stage)!.label)}-${status.startsWith('custom-') ? optionFor(stage, status, customization)?.label ?? status : tr(status)}` : tr('尚未开始')
}

// Tool dialogs and notices must not rebuild 154 unchanged progress cells. Context
// subscriptions still update language, customization and visibility independently.
export const ProgramTable = memo(function ProgramTable({ programs: storedPrograms, schools: schoolMetadata, sortMode, filter, onSort, onClearFilter, onEdit, highlighted, pinnedIds, onPins, readOnly = false, filterResetToken = 0 }: {
  programs: Program[]; schools?: SchoolInfo[]; sortMode: SortMode; filter: StatusFilter | null; onSort: (value: SortMode) => void; onClearFilter: () => void; onEdit: (id: string, stage: StageKey) => void; highlighted: string | null; pinnedIds: string[]; onPins: (ids: string[]) => void; readOnly?: boolean; filterResetToken?: number
}) {
   const locale = useLocale()
   const programs = useMemo(() => storedPrograms.map(p => ({ ...p, school: schoolDisplay(p.school, schoolMetadata, locale) })), [storedPrograms, schoolMetadata, locale])
   const collapse = usePanelCollapse('阶段任务规划')
   const [detailId, setDetailId] = useState<string | null>(null)
   const detail = programs.find(program => program.id === detailId)
   const customization = useCustomization()
    const { hiddenFields } = useDetailVisibility()
    const hiddenDifficulty = hiddenFields.includes('difficulty'), hiddenPriority = hiddenFields.includes('priority'), hiddenSchool = hiddenFields.includes('school'), hiddenMoney = hiddenFields.includes('money')
    // Resolve original identities, never translated names or a hidden school catalog.
    const marks = useMemo(() => new Map(hiddenSchool ? [] : storedPrograms.map(p => [p.id, schoolBranding(p.school, schoolMetadata)])), [hiddenSchool, storedPrograms, schoolMetadata])
    const mark = (id: string) => { const branding = marks.get(id); return branding ? <UniversityMark key={branding.path} branding={branding} className="task-school-mark" /> : null }
    const narrow = useNarrowLayout()
    const [schoolFilter, setSchoolFilter] = useState(''), [priorityFilter, setPriorityFilter] = useState(''), [difficultyFilter, setDifficultyFilter] = useState('')
    const schools = hiddenSchool ? [] : [...new Set(programs.map(p => p.school))]
    const config = customization ?? defaultCustomization()
    const school = schools.includes(schoolFilter) ? schoolFilter : '', priority = !hiddenPriority && config.priority.some(t => t.id === priorityFilter) ? priorityFilter : '', difficulty = !hiddenDifficulty && config.difficulty.some(t => t.id === difficultyFilter) ? difficultyFilter : ''
    const visible = sortPrograms(filterPrograms(programs, filter).filter(p => (!school || p.school === school) && (!priority || p.priority === priority) && (!difficulty || p.difficultyCode === difficulty)), sortMode, pinnedIds, customization)
    const clear = () => { setSchoolFilter(''); setPriorityFilter(''); setDifficultyFilter(''); onClearFilter() }
     useEffect(() => { if (highlighted) { setSchoolFilter(''); setPriorityFilter(''); setDifficultyFilter('') } }, [highlighted, filterResetToken])
     useEffect(() => { if (highlighted || filterResetToken) collapse.expand() }, [highlighted, filterResetToken])
  return <Localized><section className="panel table-panel" id="programs" aria-labelledby="programs-heading">
    <div className="section-heading"><div><span className="eyebrow">每一步，都离目标更近</span><h2 id="programs-heading"><Icon name="list" />阶段任务规划 <span className="count-pill">{visible.length} / {programs.length}</span></h2></div>{collapse.toggle}</div>
    <CollapseBody {...collapse}>
      <div className="program-controls"><div className="program-filters"><label>大学<select aria-label="筛选大学" disabled={hiddenSchool} value={school} onChange={e => setSchoolFilter(e.target.value)}><option value="">{hiddenSchool ? '已隐藏' : '全部大学'}</option>{schools.map(name => <option data-verbatim key={name} value={name}>{name}</option>)}</select></label>{([['priority', '优先度', priority, hiddenPriority, config.priority, setPriorityFilter], ['difficulty', '难度', difficulty, hiddenDifficulty, config.difficulty, setDifficultyFilter]] as const).map(([key, label, value, hidden, tags, set]) => <label key={key}>{label}<select aria-label={key === 'priority' ? '筛选优先度' : '筛选难度'} disabled={hidden} value={value} onChange={e => set(e.target.value)}><option value="">{hidden ? '已隐藏' : '全部'}</option>{!hidden && tags.map(tag => <option data-verbatim key={tag.id} value={tag.id}>{tag.label}</option>)}</select></label>)}</div>
        <label className="sort-label">查看顺序<select aria-label="查看顺序" value={sortMode} onChange={event => onSort(event.target.value as SortMode)}>{SORT_OPTIONS.filter(option => !(hiddenDifficulty && option.value === 'difficulty' || hiddenPriority && ['priority', 'custom'].includes(option.value))).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      </div>
    <div className="table-description"><span><Icon name="edit" size={14} />{readOnly ? '只读模式 · 点击进度查看完整信息' : '点击任意进度，安排你的下一步'}</span><span>{narrow ? '点击专业查看七个环节与完整信息' : '序号和专业固定 · 表格可横向滚动'}</span></div>
    {sortMode === 'custom' && <div className="pin-manager"><strong>自定义置顶</strong><p>{readOnly ? '管理员设置的置顶顺序；当前为只读。' : '在专业名称下点击「置顶」，用上移／下移排列。筛选不会隐藏此完整置顶列表。'}其余专业按优先度 A–E 排列。</p>
      {pinnedIds.length ? <ol className="pin-list">{pinnedIds.map((id, index) => {
        const program = programs.find(item => item.id === id)!
        return <li key={id} data-testid={`pin-${id}`}><span data-verbatim><b>{index + 1}</b>{program.school} · {program.nameZh}</span>{!readOnly && <div className="pin-actions"><button className="button small" disabled={index === 0} aria-label={`上移置顶 ${program.serial}`} onClick={() => onPins(movePin(pinnedIds, id, -1))}>上移</button><button className="button small" disabled={index === pinnedIds.length - 1} aria-label={`下移置顶 ${program.serial}`} onClick={() => onPins(movePin(pinnedIds, id, 1))}>下移</button><button className="text-button" aria-label={`取消置顶 ${program.serial}`} onClick={() => onPins(pinnedIds.filter(value => value !== id))}>取消置顶</button></div>}</li>
      })}</ol> : <p className="pin-empty">尚未置顶专业。</p>}
    </div>}
    {(filter || school || priority || difficulty) && <div className="filter-bar">{filter && <>正在筛选：{STAGES.find(stage => stage.key === filter.stage)!.label} · <StatusBadge stage={filter.stage} status={filter.status} /></>}<button className="text-button" onClick={clear}>清除筛选 <Icon name="close" size={13} /></button></div>}
    {narrow ? <div className="program-mobile-list">{visible.map(program => <article key={program.id} data-testid={`mobile-${program.id}`} className={`program-mobile-card ${highlighted === program.id ? 'highlighted-row' : ''}`}><button className="mobile-program-button" aria-label={tf('查看专业详情：{0} {1}', [program.serial, program.nameZh])} onClick={() => setDetailId(program.id)}><span className="row-serial">{program.serial}</span><span data-verbatim><strong>{program.school}</strong><span>{program.nameZh}</span></span>{mark(program.id)}<Icon name="list" size={18} /></button><p className="live-progress">{tf('当前实时进度：{0}', [liveProgress(program, customization)])}</p>{sortMode === 'custom' && !readOnly && <button className="text-button row-pin" aria-label={`${pinnedIds.includes(program.id) ? '取消置顶' : '置顶'}专业 ${program.serial}`} onClick={() => onPins(pinnedIds.includes(program.id) ? pinnedIds.filter(id => id !== program.id) : [...pinnedIds, program.id])}>{pinnedIds.includes(program.id) ? '取消置顶' : '↑ 置顶'}</button>}</article>)}{!visible.length && <div className="empty-state"><strong>暂时没有符合条件的专业</strong><button className="button" onClick={clear}>显示全部专业</button></div>}</div> : <div className="table-scroll" tabIndex={0} aria-label="专业阶段任务表，可横向滚动">
      <table className="program-table"><thead><tr><th scope="col" className="sticky-serial">序号</th><th scope="col" className="sticky-program">院校 / 专业</th><th scope="col" className="difficulty-col">难度</th><th scope="col" className="priority-col">优先度</th>{STAGES.map(stage => <th scope="col" key={stage.key}>{stage.label}</th>)}</tr></thead>
        <tbody>{visible.map(program => <tr key={program.id} id={`row-${program.id}`} data-testid={`row-${program.id}`} className={highlighted === program.id ? 'highlighted-row' : ''}>
          <td className="sticky-serial"><span className="row-serial">{String(program.serial).padStart(2, '0')}</span></td>
          <td className="sticky-program"><button className="program-button" aria-label={`查看专业详情：${program.serial} ${program.nameZh}`} onClick={() => setDetailId(program.id)}><span className="program-identity-text"><span data-verbatim className="school-name">{program.school}<span className="school-code">{program.schoolCode}</span></span><MarqueeText className="program-name" text={program.nameZh} /><MarqueeText className="program-english" text={program.nameEn} /></span>{mark(program.id)}</button>{sortMode === 'custom' && (readOnly ? pinnedIds.includes(program.id) && <span className="pin-marker">置顶 #{pinnedIds.indexOf(program.id) + 1}</span> : <button className="text-button row-pin" aria-label={`${pinnedIds.includes(program.id) ? '取消置顶' : '置顶'}专业 ${program.serial}`} onClick={() => onPins(pinnedIds.includes(program.id) ? pinnedIds.filter(id => id !== program.id) : [...pinnedIds, program.id])}>{pinnedIds.includes(program.id) ? `已置顶 #${pinnedIds.indexOf(program.id) + 1} · 取消` : '↑ 置顶'}</button>)}</td>
          <td className="difficulty-col">{hiddenDifficulty ? <span className="muted">已隐藏</span> : <Indicator program={program} type="difficulty" />}</td><td className="priority-col">{hiddenPriority ? <span className="muted">已隐藏</span> : <Indicator program={program} type="priority" />}</td>
          {STAGES.map(stage => {
            const progress = program.stages[stage.key]
            const tone = optionFor(stage.key, progress.status, customization)?.tone
            const cny = progress.money ? referenceCny(progress.money) : null
            return <td className={`progress-td ${tone ? `cell-${tone}` : ''}`} key={stage.key}><button id={`cell-${program.id}-${stage.key}`} className="progress-cell" aria-label={`${tr(stage.label)}：${program.serial} ${program.nameZh}`} onClick={() => onEdit(program.id, stage.key)}>
              <StatusBadge stage={stage.key} status={progress.status} />
              <span className={`cell-date ${progress.date ? '' : 'no-date'}`}>{progress.date || (readOnly ? '未设置日期' : '点击设置')}</span>
              {stage.key === 'admission' && progress.status === 'Offer' && progress.offerDate && <span className="cell-extra">录取 {progress.offerDate}</span>}
              {(stage.key === 'recommendation' && progress.status === '部分提交' || stage.key === 'ps' && progress.status === '材料欠缺') && progress.missing.length > 0 && <span className="cell-extra">缺：<span data-verbatim>{progress.missing.map(item => (stage.key === 'ps' ? DEFAULT_MATERIAL_ITEMS : DEFAULT_RECOMMENDATION_ITEMS).includes(item) ? tr(item) : item).join(currentLocale().startsWith('zh') ? '、' : ', ')}</span></span>}
              {stage.key === 'recommendation' && progress.recommenders?.map(r => <span className="cell-extra" key={r.name}><span data-verbatim>{r.name}</span> · {tr(recommenderStatus(r))}</span>)}
              {stage.key === 'ps' && !hiddenMoney && progress.materialFees?.length ? <span className="cell-extra">{tf('材料费用：{0} 笔', [progress.materialFees.length])}</span> : null}
              {!hiddenMoney && progress.money && <>
                {progress.money.planned !== null && <span className="cell-extra">计划 {formatAmount(progress.money.planned)} {progress.money.plannedCurrency}</span>}
                {progress.money.actual !== null && <span className="cell-extra">实际 {formatAmount(progress.money.actual)} {progress.money.actualCurrency}</span>}
                {cny !== null && progress.money.actualCurrency !== 'CNY' && <span className="cell-extra">≈ {formatAmount(cny)} CNY</span>}
              </>}
              {progress.note && <span data-verbatim className="cell-note" title={progress.note}>✎ {progress.note}</span>}
            </button></td>
          })}
        </tr>)}</tbody>
      </table>
      {visible.length === 0 && <div className="empty-state"><Icon name="list" size={28} /><strong>暂时没有符合条件的专业</strong><button className="button" onClick={clear}>显示全部专业</button></div>}
    </div>}
    <div className="table-footnote">难度与优先度沿用 Excel 配色；两者是选校指标，不代表申请进度。{sortMode === 'progress' && ' 当前按最远阶段排序；先比较该阶段档位，再向前比较，同值按序号。已放弃置底，拒信在其后。'}</div>
    </CollapseBody>
    {detail && <Modal title="专业详情" onClose={() => setDetailId(null)}>
      <div className="detail-body program-detail-body"><div className="detail-school"><span className="mini-serial">{String(detail.serial).padStart(2, '0')}</span><div data-verbatim><h3>{detail.school}</h3><span className="muted">{detail.schoolCode}</span></div></div><h3 data-verbatim>{detail.nameZh}</h3><p data-verbatim className="english-detail">{detail.nameEn}</p><p className="latest-update">专业最新修改：{formatUpdatedAt(detail.updatedAt, currentLocale())}</p><div className="detail-indicators"><span>难度 {hiddenDifficulty ? tr('已隐藏') : <Indicator program={detail} type="difficulty" />}</span><span>优先度 {hiddenPriority ? tr('已隐藏') : <Indicator program={detail} type="priority" />}</span></div><p className="live-progress">{tf('当前实时进度：{0}', [liveProgress(detail, customization)])}</p>
        <div className="program-stage-list">{STAGES.map(stage => { const progress = detail.stages[stage.key]; return <button className="program-stage-button" key={stage.key} aria-label={`${tr(stage.label)}：${detail.serial} ${detail.nameZh}`} onClick={() => { setDetailId(null); onEdit(detail.id, stage.key) }}><strong>{stage.label}</strong><StatusBadge stage={stage.key} status={progress.status} /><time>{progress.date || tr('未设置日期')}</time>{progress.note && <span data-verbatim className="stage-preview-note">{progress.note}</span>}{(stage.key === 'fee' || stage.key === 'deposit') && hiddenMoney && <small>费用金额已隐藏</small>}</button> })}</div>
        <p className="field-hint">默认专业来自 Excel；自定义信息由管理员维护，官网链接未在线核验。</p>{detail.url && <a href={detail.url} target="_blank" rel="noopener noreferrer" className="button primary">访问项目官网 <Icon name="link" size={16} /></a>}</div>
    </Modal>}
  </section></Localized>
})
