import { useLayoutEffect, useRef, useState } from 'react'
import { CURRENCIES, GLOBAL_TASKS, STAGES } from '../data/stages'
import { configFor, contrast, customId, extended, materialItems, recommendationItems, TONE_COLORS } from '../lib/customization'
import { createProgram, parseBackup } from '../lib/domain'
import type { AppData, Currency, ExpenseSettlement, GlobalKey, ProgramInfo, SchoolInfo, StageKey, StatusOption } from '../types'
import { configureSchool, programGroups, schoolsFor } from '../lib/programConfiguration'
import { Modal } from './Modal'
import { currentLocale, tf, tr } from '../lib/i18n'
import { MissingItemFields } from './MissingItemFields'
import { configureMaterials, configureRecommendations } from '../lib/recommendations'
import { PopupNotice } from './PopupNotice'
import { DestinationSelector } from './DestinationSelector'
import { destinationFor } from '../data/destinations'
import { UNIVERSITIES } from '../data/universities'
import { UniversityAutocomplete } from './UniversityAutocomplete'
import { schoolFromUniversity } from '../lib/universities'
import { withoutMembers } from '../lib/rankingQueues'
import { reconcileFinalDecision } from '../lib/finalDecision'
import { useAccount } from './AccountGateway'
import { accountUsage, CAPACITY_ERROR, CAPACITY_HELP, DIRECT_LIMITS, exceedsAccountCapacity } from '../lib/accountCapacity'
import { isPrimaryAdmission } from '../lib/admission'
import { RECOMMENDATION_CURRENCY_TAB } from '../data/release262Guide'

export function AdvancedAdmin({ data, onSave, onClose, disabled = false }: { data: AppData; onSave: (data: AppData, businessChange?: boolean) => Promise<boolean>; onClose: () => void; disabled?: boolean }) {
  const [draft, setDraft] = useState(() => extended(data))
  const account = useAccount(), plan = account?.plan ?? 'unlimited', usage = accountUsage(draft)
  function checkCapacity(next: AppData) { if (exceedsAccountCapacity(next, plan)) throw new Error(CAPACITY_ERROR) }
  const [tab, setTab] = useState<'programs' | 'tags' | 'levels' | 'recommendation' | 'materials'>('programs')
  const [recommendations, setRecommendations] = useState(() => recommendationItems(data.customization).map(value => ({ id: value, previous: value as string | null, value })))
  const [materials, setMaterials] = useState(() => materialItems(data.customization).map(value => ({ id: value, previous: value as string | null, value })))
  const [settlement, setSettlement] = useState<ExpenseSettlement | undefined>(data.expenseSettlement)
  const [editing, setEditing] = useState<ProgramInfo | null>(null)
  const [schoolEdit, setSchoolEdit] = useState<{ previous: string | null; value: SchoolInfo } | null>(null)
  const form = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!form.current) return
    const first = form.current.querySelector<HTMLElement>('input, select')
    first?.focus({ preventScroll: true })
    first?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
  }, [editing?.id, schoolEdit?.previous, !!schoolEdit])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [group, setGroup] = useState('ps')
  const config = configFor(draft)
  const isStage = STAGES.some(s => s.key === group)
  const levels = isStage ? config.stages[group as StageKey] : config.globals[group as GlobalKey]
  function patchConfig(next: typeof config) { setDraft({ ...draft, customization: next }) }
  function updateLevel(index: number, patch: Partial<StatusOption>) {
    const next = levels.map((o, i) => i === index ? { ...o, ...patch } : o)
    patchConfig(isStage ? { ...config, stages: { ...config.stages, [group]: next } } : { ...config, globals: { ...config.globals, [group]: next } })
  }
  function remove(ids: string[], name: string, schoolName?: string) {
    if (!window.confirm(tr(`确定删除「${name}」及其 ${ids.length} 个专业的所有进度吗？保存配置后生效，无法撤销，请先导出备份。`))) return
    const removed = new Set(ids)
    setDraft(reconcileFinalDecision({ ...draft, ...(draft.rankingQueues ? { rankingQueues: draft.rankingQueues.map(q => withoutMembers(q, removed)) } : {}), programs: draft.programs.filter(p => !ids.includes(p.id)), pinnedIds: draft.pinnedIds.filter(id => !ids.includes(id)), ...(draft.waitingOrder ? { waitingOrder: draft.waitingOrder.filter(id => !ids.includes(id)) } : {}), ...(draft.schools ? { schools: draft.schools.filter(s => s.name !== schoolName) } : {}) }))
    if (editing && ids.includes(editing.id)) setEditing(null)
  }
  function newProgram(school: SchoolInfo) {
    if (plan === 'limited' && usage.programs >= DIRECT_LIMITS.programs) { setError(CAPACITY_ERROR); return }
    setEditing({ id: customId(), serial: Math.max(0, ...draft.programs.map(p => p.serial)) + 1, school: school.name, schoolCode: school.code, nameZh: '', nameEn: '', url: '', priority: 'E', difficulty: config.difficulty.find(t => t.id === 'D1')!.label, difficultyCode: 'D1' })
  }
  function keepSchool() {
    if (!schoolEdit) return
    try { const next = configureSchool(draft, schoolEdit.previous, schoolEdit.value); parseBackup(next); checkCapacity(next); setDraft(next); setSchoolEdit(null); setError('') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '院校配置无效。') }
  }
  function keepProgram() {
    if (!editing) return
    const old = draft.programs.find(p => p.id === editing.id)
    const school = schoolsFor(draft).find(s => s.name === editing.school)
    const merged = old ? { ...old, ...editing } : createProgram(editing, destinationFor(school?.country)?.currency)
    const program = old && JSON.stringify(old) === JSON.stringify(merged) ? old : { ...merged, updatedAt: new Date().toISOString() }
    const next = { ...draft, programs: old ? draft.programs.map(p => p.id === old.id ? program : p) : [...draft.programs, { ...program, updatedAt: new Date().toISOString() }] }
    try { parseBackup(next); checkCapacity(next); setDraft(next); setEditing(null); setError('') } catch (e) { setError(e instanceof Error ? e.message : '专业基础信息无效。') }
  }
  async function save() {
    if (disabled) return
    if (editing || schoolEdit) { setError('请先保留或取消当前编辑。'); return }
    setSaving(true); setError('')
    try {
      const configured = configureMaterials(configureRecommendations(draft, recommendations), materials)
      const configurationChanged = JSON.stringify(configured) !== JSON.stringify(extended(data))
      if (!configurationChanged && JSON.stringify(settlement) === JSON.stringify(data.expenseSettlement)) { onClose(); return }
      const next = parseBackup({ ...(configurationChanged ? { ...configured, programs: programGroups(configured).flatMap(group => group.programs) } : data), expenseSettlement: settlement })
      checkCapacity(next)
      if (await onSave(next, configurationChanged)) onClose(); else setError('配置未保存，草稿已保留。请检查存储提示弹窗。')
    }
    catch (e) { setError(e instanceof Error ? e.message : '标签配置格式无效。') }
    finally { setSaving(false) }
  }
  const editingExisting = editing && draft.programs.some(p => p.id === editing.id)
  const editingAny = !!editing || !!schoolEdit
  const schoolForm = schoolEdit && <div ref={form} className="advanced-program-form advanced-school-form">
    <UniversityAutocomplete universities={UNIVERSITIES} value={schoolEdit.value.name} onChange={name => setSchoolEdit({ ...schoolEdit, value: { ...schoolEdit.value, name, knowledgeId: undefined } })} onPick={university => setSchoolEdit({ ...schoolEdit, value: schoolFromUniversity(university, currentLocale()) })} />
    <label>英文院校名称<input value={schoolEdit.value.nameEn ?? ''} maxLength={500} onChange={e => setSchoolEdit({ ...schoolEdit, value: { ...schoolEdit.value, nameEn: e.target.value } })} /></label>
    <label>其它名称（选填）<input value={schoolEdit.value.otherName ?? ''} maxLength={500} onChange={e => setSchoolEdit({ ...schoolEdit, value: { ...schoolEdit.value, otherName: e.target.value } })} /></label>
    <label>院校简称<input value={schoolEdit.value.code} maxLength={100} onChange={e => setSchoolEdit({ ...schoolEdit, value: { ...schoolEdit.value, code: e.target.value } })} /></label>
    <DestinationSelector value={schoolEdit.value.country ?? ''} onChange={country => setSchoolEdit({ ...schoolEdit, value: { ...schoolEdit.value, country, knowledgeId: country === schoolEdit.value.country ? schoolEdit.value.knowledgeId : undefined } })} />
    <p className="field-hint">新增专业按目的地预选计划币种；既有费用与手动币种不改写。</p>
    <p className="field-hint">院校修改会同步所有所属专业，保留专业进度。</p>
    <div className="login-actions"><button className="button" onClick={() => setSchoolEdit(null)}>取消院校编辑</button><button className="button primary" onClick={keepSchool}>保留院校到草稿</button></div>
  </div>
  const programForm = editing && <div ref={form} className="advanced-program-form">
    <label>所属院校<select aria-label="所属院校" value={editing.school} onChange={e => { const school = schoolsFor(draft).find(s => s.name === e.target.value)!; setEditing({ ...editing, school: school.name, schoolCode: school.code }) }}>{schoolsFor(draft).map(s => <option data-verbatim key={s.name} value={s.name}>{s.name}</option>)}</select></label>
    {([['nameZh', '专业名称'], ['nameEn', '英文专业名称'], ['url', '官网链接（选填）']] as const).map(([key, label]) => <label key={key}>{label}<input value={editing[key]} maxLength={key === 'url' ? 2000 : 500} onChange={e => setEditing({ ...editing, [key]: e.target.value })} /></label>)}
    <label>原始序号<input type="number" min="1" max="1000000" value={editing.serial} onChange={e => setEditing({ ...editing, serial: Number(e.target.value) })} /></label>
    <label>优先度<select aria-label="优先度" value={editing.priority} onChange={e => setEditing({ ...editing, priority: e.target.value })}>{config.priority.map(t => <option data-verbatim key={t.id} value={t.id}>{t.label}</option>)}</select></label>
    <label>难度<select aria-label="难度" value={editing.difficultyCode} onChange={e => setEditing({ ...editing, difficultyCode: e.target.value, difficulty: config.difficulty.find(t => t.id === e.target.value)!.label })}>{config.difficulty.map(t => <option data-verbatim key={t.id} value={t.id}>{t.label}</option>)}</select></label>
    <div className="login-actions"><button className="button" onClick={() => setEditing(null)}>取消专业编辑</button><button className="button primary" onClick={keepProgram}>保留到配置草稿</button></div>
  </div>
  return <Modal title="管理院校、标签与档位" wide closeOnBackdrop={false} onClose={() => { if (!saving) onClose() }}>
    <p className="readonly-caption">当前为配置草稿，点击保存配置后统一生效；取消不会改变存档。建议先导出备份。</p>
    {plan === 'limited' && <div className="capacity-help"><p>{CAPACITY_HELP}</p><p>{tr('院校')} {usage.schools} / 5 · {tr('专业')} {usage.programs} / 15</p></div>}
    {disabled && <p className="cloud-warning">授权已到期，草稿保留为只读，请复制需要的内容后重新获取授权。</p>}
    <fieldset className="editor-fieldset" disabled={saving || disabled}>
      <div className="advanced-tabs">{([['programs', '院校 / 专业'], ['tags', '难度 / 优先度标签'], ['levels', '进度档位与颜色'], ['materials', '材料多选项'], ['recommendation', RECOMMENDATION_CURRENCY_TAB]] as const).map(([key, label]) => <button type="button" className={`button ${tab === key ? 'primary' : ''}`} key={key} onClick={() => setTab(key)}>{label}</button>)}</div>
      <div className="advanced-body">
        {tab === 'recommendation' && <>
          <section className="expense-settlement-settings">
            <h3>实际费用结算</h3>
            <div><label>结算币种<select aria-label="结算币种" value={settlement?.currency ?? 'CNY'} onChange={e => setSettlement(e.target.value === 'CNY' ? undefined : { currency: e.target.value as Currency })}>{CURRENCIES.map(currency => <option key={currency.value} value={currency.value}>{currency.label}</option>)}</select></label>
              {settlement && settlement.currency !== 'CNY' && <label>手动结算汇率<span className="rate-input"><span>1 {settlement.currency} =</span><input type="number" min="0" step="any" inputMode="decimal" aria-label="手动结算汇率" value={settlement.cnyPerUnit ?? ''} onChange={e => setSettlement({ currency: settlement.currency, ...(e.target.value ? { cnyPerUnit: Number(e.target.value) } : {}) })} /><span>CNY</span></span></label>}
            </div>
            <p className="field-hint">同币种付款直接计入。跨币种先用各笔付款的人民币汇率折算，再使用此处的结算汇率。未填所需汇率的付款不会计入；不改原付款金额。</p>
          </section>
          <MissingItemFields data={draft} items={recommendations} onChange={setRecommendations} stage="recommendation" />
        </>}
        {tab === 'materials' && <MissingItemFields data={draft} items={materials} onChange={setMaterials} stage="ps" />}
        {tab === 'programs' && <>
          <button className="button primary" onClick={() => { if (plan === 'limited' && usage.schools >= DIRECT_LIMITS.schools) { setError(CAPACITY_ERROR); return } setSchoolEdit({ previous: null, value: { name: '', code: '' } }) }} disabled={editingAny}>新增院校</button>
          {schoolEdit?.previous === null && schoolForm}
          <div className="advanced-schools">{programGroups(draft).map(({ school, programs }) => <section key={school.name}>
            <div className="advanced-school-heading"><h3 data-verbatim>{school.name}</h3><div className="login-actions"><button className="button small" disabled={editingAny} onClick={() => setSchoolEdit({ previous: school.name, value: school })}>编辑院校</button><button className="button small" disabled={editingAny} onClick={() => newProgram(school)}>新增专业</button><button className="button small danger-quiet" disabled={editingAny} onClick={() => remove(programs.map(p => p.id), school.name, school.name)}>删除院校</button></div></div>
            {schoolEdit?.previous === school.name && schoolForm}
            {programs.map(p => <div key={p.id} className="advanced-program-item"><div className="advanced-program-row"><span data-verbatim>{p.serial}. {p.nameZh}</span><button className="button small" disabled={editingAny} aria-label={`编辑专业 ${p.serial}`} onClick={() => setEditing(p)}>编辑</button><button className="button small danger-quiet" disabled={editingAny} aria-label={`删除专业 ${p.serial}`} onClick={() => remove([p.id], p.nameZh)}>删除专业</button></div>{editing?.id === p.id && programForm}</div>)}
            {editing && !editingExisting && editing.school === school.name && programForm}
          </section>)}</div>
          {!draft.programs.length && <p>暂无专业，请添加院校与专业后使用。</p>}
        </>}
        {tab === 'tags' && <>{(['priority', 'difficulty'] as const).map(kind => <section key={kind}>
          <h3>{kind === 'priority' ? '优先度标签' : '难度标签'}</h3>
          {config[kind].map((tag, i) => <div className="advanced-tag-row" key={tag.id}>
            <label>标签名称<input aria-label={`${kind}标签名称 ${i + 1}`} value={tag.label} maxLength={120} onChange={e => patchConfig({ ...config, [kind]: config[kind].map((t, j) => j === i ? { ...t, label: e.target.value } : t) })} /></label>
            <label>颜色<input type="color" aria-label={`${kind}标签颜色 ${i + 1}`} value={tag.color === 'transparent' ? '#FFFFFF' : tag.color} onChange={e => patchConfig({ ...config, [kind]: config[kind].map((t, j) => j === i ? { ...t, color: e.target.value } : t) })} /></label>
            <span data-verbatim className="indicator" style={{ backgroundColor: tag.color, color: contrast(tag.color) }}>{tag.label}</span>
          </div>)}
          <button className="button" onClick={() => patchConfig({ ...config, [kind]: [...config[kind], { id: customId(), label: tr('新标签'), color: '#DBEAFE' }] })}>新增标签</button>
        </section>)}</>}
        {tab === 'levels' && <>
          <label>选择进度环节<select aria-label="选择进度环节" value={group} onChange={e => setGroup(e.target.value)}>{STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}{GLOBAL_TASKS.map(g => <option key={g.key} value={g.key}>{g.label}</option>)}</select></label>
          <p className="field-hint">{group === 'admission' ? '录取主状态保持固定；新增录取档位用于跟进事项，不改变主状态。' : '内置档位含义保持不变；新增档位默认未完成、不推进阶段，可自行调整。'}</p>
          {levels.map((o, i) => <div className="advanced-level-row" key={o.value}>
            <label>档位名称<input aria-label={`档位名称 ${i + 1}`} value={o.value.startsWith('custom-') ? o.label : tr(o.label ?? o.value)} readOnly={!o.value.startsWith('custom-')} maxLength={120} onChange={e => updateLevel(i, { label: e.target.value })} /></label>
            <label>颜色<input type="color" aria-label={`档位颜色 ${i + 1}`} value={o.color && o.color !== 'transparent' ? o.color : TONE_COLORS[o.tone]} onChange={e => updateLevel(i, { color: e.target.value })} /></label>
            {group === 'admission' ? <span className="field-hint">{tf('类别：{0}', [tr(isPrimaryAdmission(o.value) ? '录取主状态' : '录取跟进事项')])}</span> : o.value.startsWith('custom-') && <><label className="check-label"><input type="checkbox" checked={o.complete} onChange={e => updateLevel(i, { complete: e.target.checked })} />视为完成</label>{isStage && <label className="check-label"><input type="checkbox" checked={o.advances} onChange={e => updateLevel(i, { advances: e.target.checked })} />推进阶段</label>}</>}
          </div>)}
          <button className="button" onClick={() => { const next = [...levels, { value: customId(), label: tr('新档位'), tone: 'blue' as const, color: '#DBEAFE', advances: false, complete: false }]; patchConfig(isStage ? { ...config, stages: { ...config.stages, [group]: next } } : { ...config, globals: { ...config.globals, [group]: next } }) }}>新增进度档位</button>
        </>}
      </div>
    </fieldset>
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div className="modal-footer"><span /><div><button className="button" disabled={saving} onClick={onClose}>取消</button><button className="button primary" disabled={saving || disabled} onClick={() => void save()}>{saving ? '正在保存…' : '保存配置'}</button></div></div>
  </Modal>
}
