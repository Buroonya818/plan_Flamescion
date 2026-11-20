import { memo, useEffect, useId, useMemo, useRef, useState } from 'react'
import { SORT_OPTIONS, STAGES } from '../data/stages'
import { filterPrograms, formatUpdatedAt, furthestStage, movePin, optionFor, referenceCny, sortPrograms } from '../lib/domain'
import type { Program, SchoolInfo, SortMode, StageKey, StatusFilter, Tag } from '../types'
import { Indicator, StatusBadge } from './Badges'
import { Icon } from './Icon'
import { Modal } from './Modal'
import { formatAmount } from './MoneyFields'
import { useCustomization } from './CustomizationContext'
import { currentLocale, Localized, tf, tr, useLocale } from '../lib/i18n'
import { contrast, defaultCustomization, DEFAULT_MATERIAL_ITEMS, DEFAULT_RECOMMENDATION_ITEMS } from '../lib/customization'
import { MarqueeText } from './MarqueeText'
import { useDetailVisibility } from './DetailVisibilityContext'
import { useNarrowLayout } from '../hooks/useNarrowLayout'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'
import { schoolDisplay } from '../lib/schoolDisplay'
import { recommenderStatus } from '../lib/recommendations'
import { schoolBranding } from '../lib/universityBranding'
import { UniversityMark } from './UniversityMark'
import type { ProgramTagKind } from '../lib/programConfiguration'
import { PopupNotice } from './PopupNotice'

type FilterKind = 'school' | ProgramTagKind
const FILTER_LABELS = { school: '大学', priority: '优先度', difficulty: '难度' }
const FILTER_NAMES = { school: '筛选大学', priority: '筛选优先度', difficulty: '筛选难度' }
const emptyFilters = () => ({ school: [] as string[], priority: [] as string[], difficulty: [] as string[] })

function ProgramTagEditor({ program, kind, tags, disabled, onClose, onSave }: {
  program: Program; kind: ProgramTagKind; tags: Tag[]; disabled: boolean; onClose: () => void; onSave: (tagId: string) => Promise<boolean>
}) {
  const current = kind === 'priority' ? program.priority : program.difficultyCode
  const [tagId, setTagId] = useState(current), [saving, setSaving] = useState(false), [error, setError] = useState('')
  async function save() {
    if (disabled || saving || tagId === current) return
    setSaving(true); setError('')
    try { if (await onSave(tagId)) onClose(); else setError('未能保存，请查看存储提示弹窗。编辑内容已保留。') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '专业或标签已变化，请重新选择。') }
    finally { setSaving(false) }
  }
  return <Modal title={kind === 'priority' ? '更换优先度' : '更换难度'} closeOnBackdrop={false} onClose={() => { if (!saving) onClose() }}>
    <p className="program-tag-target" data-verbatim>{program.school} · {program.nameZh}</p>
    <form onSubmit={event => { event.preventDefault(); void save() }}>
      <fieldset className="editor-fieldset program-tag-options" disabled={saving || disabled}>
        <legend>{kind === 'priority' ? '优先度' : '难度'}</legend>
        {tags.map(tag => <label key={tag.id}><input type="radio" name="program-tag" checked={tagId === tag.id} onChange={() => setTagId(tag.id)} /><span data-verbatim className="indicator" style={{ backgroundColor: tag.color, color: contrast(tag.color) }}>{tag.label}</span></label>)}
      </fieldset>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      <div className="modal-footer"><button type="button" className="button" disabled={saving} onClick={onClose}>取消</button><button className="button primary" disabled={saving || disabled || tagId === current}>{saving ? '正在保存…' : '保存'}</button></div>
    </form>
  </Modal>
}

function liveProgress(program: Program, customization: ReturnType<typeof useCustomization>) {
  const index = furthestStage(program, customization)
  const stage = program.stages.admission.status === '拒信' ? 'admission' : program.stages.decision.status === '已放弃' ? 'decision' : STAGES[Math.max(0, index - 1)].key
  const status = program.stages[stage].status
  return status ? `${tr(STAGES.find(s => s.key === stage)!.label)}-${status.startsWith('custom-') ? optionFor(stage, status, customization)?.label ?? status : tr(status)}` : tr('尚未开始')
}

// Tool dialogs and notices must not rebuild 154 unchanged progress cells. Context
// subscriptions still update language, customization and visibility independently.
export const ProgramTable = memo(function ProgramTable({ programs: storedPrograms, schools: schoolMetadata, sortMode, filter, onSort, onClearFilter, onEdit, onTag, highlighted, pinnedIds, onPins, readOnly = false, disabled = false, filterResetToken = 0 }: {
  programs: Program[]; schools?: SchoolInfo[]; sortMode: SortMode; filter: StatusFilter | null; onSort: (value: SortMode) => void; onClearFilter: () => void; onEdit: (id: string, stage: StageKey) => void; onTag: (id: string, kind: ProgramTagKind, tagId: string) => Promise<boolean>; highlighted: string | null; pinnedIds: string[]; onPins: (ids: string[]) => void; readOnly?: boolean; disabled?: boolean; filterResetToken?: number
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
  const [filters, setFilters] = useState(emptyFilters)
  const [openFilter, setOpenFilter] = useState<FilterKind | null>(null)
  const filterId = useId(), openFilterControl = useRef<HTMLDivElement>(null)
  const [tagEditor, setTagEditor] = useState<{ id: string; kind: ProgramTagKind } | null>(null)
  const tagTarget = tagEditor && programs.find(p => p.id === tagEditor.id)
  const config = customization ?? defaultCustomization()
  const choices = {
    school: hiddenSchool ? [] : [...new Set(storedPrograms.map(p => p.school))].map(id => ({ id, label: schoolDisplay(id, schoolMetadata, locale) })),
    priority: hiddenPriority ? [] : config.priority, difficulty: hiddenDifficulty ? [] : config.difficulty,
  }
  const hidden = { school: hiddenSchool, priority: hiddenPriority, difficulty: hiddenDifficulty }
  const expandedFilter = openFilter && !collapse.collapsed && choices[openFilter].length > 0 ? openFilter : null
  const active = { school: new Set(choices.school.filter(c => filters.school.includes(c.id)).map(c => c.id)), priority: new Set(choices.priority.filter(c => filters.priority.includes(c.id)).map(c => c.id)), difficulty: new Set(choices.difficulty.filter(c => filters.difficulty.includes(c.id)).map(c => c.id)) }
  const visibleIds = new Set(storedPrograms.filter(p => (!active.school.size || active.school.has(p.school)) && (!active.priority.size || active.priority.has(p.priority)) && (!active.difficulty.size || active.difficulty.has(p.difficultyCode))).map(p => p.id))
  const visible = sortPrograms(filterPrograms(programs, filter).filter(p => visibleIds.has(p.id)), sortMode, pinnedIds, customization)
  const clear = () => { setFilters(emptyFilters()); setOpenFilter(null); onClearFilter() }
  const indicator = (program: Program, kind: ProgramTagKind) => hidden[kind] ? <span className="muted">已隐藏</span> : readOnly ? <Indicator program={program} type={kind} /> :
    <button type="button" className="program-tag-button" aria-label={tf(kind === 'priority' ? '更换优先度：{0}' : '更换难度：{0}', [program.serial])} disabled={disabled} onClick={() => setTagEditor({ id: program.id, kind })}><Indicator program={program} type={kind} /></button>
  useEffect(() => {
    if (!expandedFilter) {
      if (openFilter) setOpenFilter(null)
      return
    }
    const dismiss = (event: PointerEvent) => {
      if (!openFilterControl.current?.contains(event.target as Node)) setOpenFilter(null)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [expandedFilter, openFilter])
  useEffect(() => { if (highlighted) { setFilters(emptyFilters()); setOpenFilter(null) } }, [highlighted, filterResetToken])
  useEffect(() => { if (highlighted || filterResetToken) collapse.expand() }, [highlighted, filterResetToken])
  return <Localized><section className="panel table-panel" id="programs" aria-labelledby="programs-heading">
    <div className="section-heading"><div><span className="eyebrow">每一步，都离目标更近</span><h2 id="programs-heading"><Icon name="list" />阶段任务规划 <span className="count-pill">{visible.length} / {programs.length}</span></h2></div>{collapse.toggle}</div>
    <CollapseBody {...collapse}>
      <div className="program-controls">
        {(['school', 'priority', 'difficulty'] as const).map(kind => {
          const expanded = expandedFilter === kind, id = `${filterId}-${kind}`, selected = active[kind]
          return <div className="program-filter-control" key={kind} ref={expanded ? openFilterControl : undefined}
            onBlur={event => { if (expanded && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenFilter(null) }}
            onKeyDown={event => {
              if (!expanded || event.key !== 'Escape') return
              event.preventDefault()
              event.stopPropagation()
              event.currentTarget.querySelector<HTMLButtonElement>('.program-filter-button')?.focus()
              setOpenFilter(null)
            }}>
            <span>{FILTER_LABELS[kind]}</span>
            <button type="button" className="button program-filter-button" aria-label={FILTER_NAMES[kind]} aria-describedby={`${id}-summary`} aria-expanded={expanded} aria-controls={expanded ? id : undefined} disabled={!choices[kind].length} onClick={() => setOpenFilter(expanded ? null : kind)}>
              <span id={`${id}-summary`}>{hidden[kind] ? '已隐藏' : selected.size ? tf('已选 {0} 项', [selected.size]) : kind === 'school' ? '全部大学' : '全部'}</span><Icon name="down" size={14} />
            </button>
            {expanded && <div className="program-filter-dropdown" role="group" aria-label={FILTER_LABELS[kind]} id={id}>
              <p className="field-hint">可选择一项或多项；未选择时显示全部。</p>
              <div className="program-filter-options">{choices[kind].map(choice => <label key={choice.id}>
                <input type="checkbox" checked={selected.has(choice.id)} onChange={event => {
                  const checked = event.target.checked
                  setFilters(previous => ({ ...previous, [kind]: checked ? [...previous[kind], choice.id] : previous[kind].filter(value => value !== choice.id) }))
                }} /><span data-verbatim>{choice.label}</span>
              </label>)}</div>
              <button type="button" className="text-button program-filter-reset" onClick={() => setFilters(previous => ({ ...previous, [kind]: [] }))}>重置此筛选</button>
            </div>}
          </div>
        })}
        <label className="sort-label">查看顺序<select aria-label="查看顺序" value={sortMode} onChange={event => onSort(event.target.value as SortMode)}>{SORT_OPTIONS.filter(option => !(hiddenDifficulty && option.value === 'difficulty' || hiddenPriority && ['priority', 'custom'].includes(option.value))).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
      </div>
    <div className="table-description"><span><Icon name="edit" size={14} />{readOnly ? '只读模式 · 点击进度查看完整信息' : '点击任意进度，安排你的下一步'}</span><span>{narrow ? '点击专业查看七个环节与完整信息' : '序号和专业固定 · 表格可横向滚动'}</span></div>
    {sortMode === 'custom' && <div className="pin-manager"><strong>自定义置顶</strong><p>{readOnly ? '管理员设置的置顶顺序；当前为只读。' : '在专业名称下点击「置顶」，用上移／下移排列。筛选不会隐藏此完整置顶列表。'}其余专业按优先度 A–E 排列。</p>
      {pinnedIds.length ? <ol className="pin-list">{pinnedIds.map((id, index) => {
        const program = programs.find(item => item.id === id)!
        return <li key={id} data-testid={`pin-${id}`}><span data-verbatim><b>{index + 1}</b>{program.school} · {program.nameZh}</span>{!readOnly && <div className="pin-actions"><button className="button small" disabled={index === 0} aria-label={`上移置顶 ${program.serial}`} onClick={() => onPins(movePin(pinnedIds, id, -1))}>上移</button><button className="button small" disabled={index === pinnedIds.length - 1} aria-label={`下移置顶 ${program.serial}`} onClick={() => onPins(movePin(pinnedIds, id, 1))}>下移</button><button className="text-button" aria-label={`取消置顶 ${program.serial}`} onClick={() => onPins(pinnedIds.filter(value => value !== id))}>取消置顶</button></div>}</li>
      })}</ol> : <p className="pin-empty">尚未置顶专业。</p>}
    </div>}
    {(filter || active.school.size || active.priority.size || active.difficulty.size) ? <div className="filter-bar">{filter && <>正在筛选：{STAGES.find(stage => stage.key === filter.stage)!.label} · <StatusBadge stage={filter.stage} status={filter.status} /></>}<button className="text-button" onClick={clear}>清除筛选 <Icon name="close" size={13} /></button></div> : null}
    {narrow ? <div className="program-mobile-list">{visible.map(program => <article key={program.id} data-testid={`mobile-${program.id}`} className={`program-mobile-card ${highlighted === program.id ? 'highlighted-row' : ''}`}><button className="mobile-program-button" aria-label={tf('查看专业详情：{0} {1}', [program.serial, program.nameZh])} onClick={() => setDetailId(program.id)}><span className="row-serial">{program.serial}</span><span data-verbatim><strong>{program.school}</strong><span>{program.nameZh}</span></span>{mark(program.id)}<Icon name="list" size={18} /></button><p className="live-progress">{tf('当前实时进度：{0}', [liveProgress(program, customization)])}</p>{!readOnly && <div className="mobile-tag-actions"><span>难度</span>{indicator(program, 'difficulty')}<span>优先度</span>{indicator(program, 'priority')}</div>}{sortMode === 'custom' && !readOnly && <button className="text-button row-pin" aria-label={`${pinnedIds.includes(program.id) ? '取消置顶' : '置顶'}专业 ${program.serial}`} onClick={() => onPins(pinnedIds.includes(program.id) ? pinnedIds.filter(id => id !== program.id) : [...pinnedIds, program.id])}>{pinnedIds.includes(program.id) ? '取消置顶' : '↑ 置顶'}</button>}</article>)}{!visible.length && <div className="empty-state"><strong>暂时没有符合条件的专业</strong><button className="button" onClick={clear}>显示全部专业</button></div>}</div> : <div className="table-scroll" tabIndex={0} aria-label="专业阶段任务表，可横向滚动">
      <table className="program-table"><thead><tr><th scope="col" className="sticky-serial">序号</th><th scope="col" className="sticky-program">院校 / 专业</th><th scope="col" className="difficulty-col">难度</th><th scope="col" className="priority-col">优先度</th>{STAGES.map(stage => <th scope="col" key={stage.key}>{stage.label}</th>)}</tr></thead>
        <tbody>{visible.map(program => <tr key={program.id} id={`row-${program.id}`} data-testid={`row-${program.id}`} className={highlighted === program.id ? 'highlighted-row' : ''}>
          <td className="sticky-serial"><span className="row-serial">{String(program.serial).padStart(2, '0')}</span></td>
          <td className="sticky-program"><button className="program-button" aria-label={`查看专业详情：${program.serial} ${program.nameZh}`} onClick={() => setDetailId(program.id)}><span className="program-identity-text"><span data-verbatim className="school-name">{program.school}<span className="school-code">{program.schoolCode}</span></span><MarqueeText className="program-name" text={program.nameZh} /><MarqueeText className="program-english" text={program.nameEn} /></span>{mark(program.id)}</button>{sortMode === 'custom' && (readOnly ? pinnedIds.includes(program.id) && <span className="pin-marker">置顶 #{pinnedIds.indexOf(program.id) + 1}</span> : <button className="text-button row-pin" aria-label={`${pinnedIds.includes(program.id) ? '取消置顶' : '置顶'}专业 ${program.serial}`} onClick={() => onPins(pinnedIds.includes(program.id) ? pinnedIds.filter(id => id !== program.id) : [...pinnedIds, program.id])}>{pinnedIds.includes(program.id) ? `已置顶 #${pinnedIds.indexOf(program.id) + 1} · 取消` : '↑ 置顶'}</button>)}</td>
          <td className="difficulty-col">{indicator(program, 'difficulty')}</td><td className="priority-col">{indicator(program, 'priority')}</td>
          {STAGES.map(stage => {
            const progress = program.stages[stage.key]
            const tone = optionFor(stage.key, progress.status, customization)?.tone
            const cny = progress.money ? referenceCny(progress.money) : null
            return <td className={`progress-td ${tone ? `cell-${tone}` : ''}`} key={stage.key}><button id={`cell-${program.id}-${stage.key}`} className="progress-cell" aria-label={`${tr(stage.label)}：${program.serial} ${program.nameZh}`} onClick={() => onEdit(program.id, stage.key)}>
              <StatusBadge stage={stage.key} status={progress.status} />
              <span className={`cell-date ${progress.date ? '' : 'no-date'}`}>{progress.date || (readOnly ? '未设置日期' : '点击设置')}</span>
               {stage.key === 'admission' && progress.status === 'Offer' && progress.offerDate && <span className="cell-extra">录取 {progress.offerDate}</span>}
               {stage.key === 'admission' && !!progress.admissionEvents?.length && <span className="cell-extra">{tf('跟进事项：{0} 项', [progress.admissionEvents.length])}</span>}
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
    {tagEditor && tagTarget && !readOnly && !hidden[tagEditor.kind] && <ProgramTagEditor key={`${tagEditor.id}-${tagEditor.kind}`} program={tagTarget} kind={tagEditor.kind} tags={config[tagEditor.kind]} disabled={disabled} onClose={() => setTagEditor(null)} onSave={tagId => onTag(tagEditor.id, tagEditor.kind, tagId)} />}
    {detail && <Modal title="专业详情" onClose={() => setDetailId(null)}>
      <div className="detail-body program-detail-body"><div className="detail-school"><span className="mini-serial">{String(detail.serial).padStart(2, '0')}</span><div data-verbatim><h3>{detail.school}</h3><span className="muted">{detail.schoolCode}</span></div></div><h3 data-verbatim>{detail.nameZh}</h3><p data-verbatim className="english-detail">{detail.nameEn}</p><p className="latest-update">专业最新修改：{formatUpdatedAt(detail.updatedAt, currentLocale())}</p><div className="detail-indicators"><span>难度 {hiddenDifficulty ? tr('已隐藏') : <Indicator program={detail} type="difficulty" />}</span><span>优先度 {hiddenPriority ? tr('已隐藏') : <Indicator program={detail} type="priority" />}</span></div><p className="live-progress">{tf('当前实时进度：{0}', [liveProgress(detail, customization)])}</p>
        <div className="program-stage-list">{STAGES.map(stage => { const progress = detail.stages[stage.key]; return <button className="program-stage-button" key={stage.key} aria-label={`${tr(stage.label)}：${detail.serial} ${detail.nameZh}`} onClick={() => { setDetailId(null); onEdit(detail.id, stage.key) }}><strong>{stage.label}</strong><StatusBadge stage={stage.key} status={progress.status} /><time>{progress.date || tr('未设置日期')}</time>{progress.note && <span data-verbatim className="stage-preview-note">{progress.note}</span>}{(stage.key === 'fee' || stage.key === 'deposit') && hiddenMoney && <small>费用金额已隐藏</small>}</button> })}</div>
        <p className="field-hint">默认专业来自 Excel；自定义信息由管理员维护，官网链接未在线核验。</p>{detail.url && <a href={detail.url} target="_blank" rel="noopener noreferrer" className="button primary">访问项目官网 <Icon name="link" size={16} /></a>}</div>
    </Modal>}
  </section></Localized>
})
