import { useLayoutEffect, useRef, useState } from 'react'
import { GLOBAL_TASKS, STAGES } from '../data/stages'
import { configFor, contrast, customId, extended, materialItems, recommendationItems, TONE_COLORS } from '../lib/customization'
import { createProgram, parseBackup } from '../lib/domain'
import type { AppData, GlobalKey, ProgramInfo, StageKey, StatusOption } from '../types'
import { Modal } from './Modal'
import { tr } from '../lib/i18n'
import { MissingItemFields } from './MissingItemFields'
import { configureMaterials, configureRecommendations } from '../lib/recommendations'
import { PopupNotice } from './PopupNotice'

export function AdvancedAdmin({ data, onSave, onClose, disabled = false }: { data: AppData; onSave: (data: AppData) => Promise<boolean>; onClose: () => void; disabled?: boolean }) {
  const [draft, setDraft] = useState(() => extended(data))
  const [tab, setTab] = useState<'programs' | 'tags' | 'levels' | 'recommendation' | 'materials'>('programs')
  const [recommendations, setRecommendations] = useState(() => recommendationItems(data.customization).map(value => ({ id: value, previous: value as string | null, value })))
  const [materials, setMaterials] = useState(() => materialItems(data.customization).map(value => ({ id: value, previous: value as string | null, value })))
  const [editing, setEditing] = useState<ProgramInfo | null>(null)
  const form = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!editing || !form.current) return
    form.current.closest('.advanced-body')?.scrollTo({ top: 0, behavior: 'instant' })
    form.current.closest('dialog')?.scrollTo({ top: 0, behavior: 'instant' })
    form.current.querySelector('input')?.focus({ preventScroll: true })
  }, [editing?.id])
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
  function remove(ids: string[], name: string) {
    if (!window.confirm(tr(`确定删除「${name}」及其 ${ids.length} 个专业的所有进度吗？保存配置后生效，无法撤销，请先导出备份。`))) return
    setDraft({ ...draft, programs: draft.programs.filter(p => !ids.includes(p.id)), pinnedIds: draft.pinnedIds.filter(id => !ids.includes(id)) })
    if (editing && ids.includes(editing.id)) setEditing(null)
  }
  function newProgram() {
    setEditing({ id: customId(), serial: Math.max(0, ...draft.programs.map(p => p.serial)) + 1, school: '', schoolCode: '', nameZh: '', nameEn: '', url: '', priority: 'E', difficulty: config.difficulty.find(t => t.id === 'D')!.label, difficultyCode: 'D' })
  }
  function keepProgram() {
    if (!editing) return
    const old = draft.programs.find(p => p.id === editing.id)
    const merged = old ? { ...old, ...editing } : createProgram(editing)
    const program = old && JSON.stringify(old) === JSON.stringify(merged) ? old : { ...merged, updatedAt: new Date().toISOString() }
    const next = { ...draft, programs: old ? draft.programs.map(p => p.id === old.id ? program : p) : [...draft.programs, { ...program, updatedAt: new Date().toISOString() }] }
    try { parseBackup(next); setDraft(next); setEditing(null); setError('') } catch (e) { setError(e instanceof Error ? e.message : '专业基础信息无效。') }
  }
  async function save() {
    if (disabled) return
    if (editing) { setError('请先保留或取消当前专业编辑。'); return }
    setSaving(true); setError('')
    try {
      const configured = configureMaterials(configureRecommendations(draft, recommendations), materials)
      if (JSON.stringify(configured) === JSON.stringify(extended(data))) { onClose(); return }
      const next = parseBackup(configured)
      if (await onSave(next)) onClose(); else setError('配置未保存，草稿已保留。请检查存储提示弹窗。')
    }
    catch (e) { setError(e instanceof Error ? e.message : '标签配置格式无效。') }
    finally { setSaving(false) }
  }
  return <Modal title="高级管理员配置" wide onClose={() => { if (!saving) onClose() }}>
    <p className="readonly-caption">当前为配置草稿，点击保存配置后统一生效；取消不会改变存档。建议先导出备份。</p>
    {disabled && <p className="cloud-warning">授权已到期，草稿保留为只读，请复制需要的内容后重新获取授权。</p>}
    <fieldset className="editor-fieldset" disabled={saving || disabled}>
      <div className="advanced-tabs">{([['programs', '院校 / 专业'], ['tags', '难度 / 优先度标签'], ['levels', '进度档位与颜色'], ['materials', '材料多选项'], ['recommendation', '网推多选项']] as const).map(([key, label]) => <button type="button" className={`button ${tab === key ? 'primary' : ''}`} key={key} onClick={() => setTab(key)}>{label}</button>)}</div>
      <div className="advanced-body">
        {tab === 'recommendation' && <MissingItemFields data={draft} items={recommendations} onChange={setRecommendations} stage="recommendation" />}
        {tab === 'materials' && <MissingItemFields data={draft} items={materials} onChange={setMaterials} stage="ps" />}
        {tab === 'programs' && <>
          <button className="button primary" onClick={newProgram} disabled={!!editing}>新增院校 / 专业</button>
          {editing && <div ref={form} className="advanced-program-form">
            {([['school', '院校名称'], ['schoolCode', '院校简称'], ['nameZh', '专业名称'], ['nameEn', '英文专业名称'], ['url', '官网链接（选填）']] as const).map(([key, label]) => <label key={key}>{label}<input value={editing[key]} maxLength={key === 'url' ? 2000 : key === 'nameZh' || key === 'nameEn' ? 500 : key === 'school' ? 200 : 100} onChange={e => setEditing({ ...editing, [key]: e.target.value })} /></label>)}
            <label>原始序号<input type="number" min="1" max="1000000" value={editing.serial} onChange={e => setEditing({ ...editing, serial: Number(e.target.value) })} /></label>
            <label>优先度<select aria-label="优先度" value={editing.priority} onChange={e => setEditing({ ...editing, priority: e.target.value })}>{config.priority.map(t => <option data-verbatim key={t.id} value={t.id}>{t.label}</option>)}</select></label>
            <label>难度<select aria-label="难度" value={editing.difficultyCode} onChange={e => setEditing({ ...editing, difficultyCode: e.target.value, difficulty: config.difficulty.find(t => t.id === e.target.value)!.label })}>{config.difficulty.map(t => <option data-verbatim key={t.id} value={t.id}>{t.label}</option>)}</select></label>
            <div className="login-actions"><button className="button" onClick={() => setEditing(null)}>取消专业编辑</button><button className="button primary" onClick={keepProgram}>保留到配置草稿</button></div>
          </div>}
          <div className="advanced-schools">{[...new Set(draft.programs.map(p => p.school))].map(school => <section key={school}><div className="advanced-school-heading"><h3 data-verbatim>{school}</h3><button className="button small danger-quiet" onClick={() => remove(draft.programs.filter(p => p.school === school).map(p => p.id), school)}>删除院校</button></div>{draft.programs.filter(p => p.school === school).map(p => <div className="advanced-program-row" key={p.id}><span data-verbatim>{p.serial}. {p.nameZh}</span><button className="button small" disabled={!!editing} aria-label={`编辑专业 ${p.serial}`} onClick={() => setEditing(p)}>编辑</button><button className="button small danger-quiet" aria-label={`删除专业 ${p.serial}`} onClick={() => remove([p.id], p.nameZh)}>删除专业</button></div>)}</section>)}</div>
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
          <p className="field-hint">内置档位含义保持不变；新增档位默认未完成、不推进阶段，可自行调整。</p>
          {levels.map((o, i) => <div className="advanced-level-row" key={o.value}>
            <label>档位名称<input aria-label={`档位名称 ${i + 1}`} value={o.value.startsWith('custom-') ? o.label : tr(o.label ?? o.value)} readOnly={!o.value.startsWith('custom-')} maxLength={120} onChange={e => updateLevel(i, { label: e.target.value })} /></label>
            <label>颜色<input type="color" aria-label={`档位颜色 ${i + 1}`} value={o.color && o.color !== 'transparent' ? o.color : TONE_COLORS[o.tone]} onChange={e => updateLevel(i, { color: e.target.value })} /></label>
            {o.value.startsWith('custom-') && <><label className="check-label"><input type="checkbox" checked={o.complete} onChange={e => updateLevel(i, { complete: e.target.checked })} />视为完成</label>{isStage && <label className="check-label"><input type="checkbox" checked={o.advances} onChange={e => updateLevel(i, { advances: e.target.checked })} />推进阶段</label>}</>}
          </div>)}
          <button className="button" onClick={() => { const next = [...levels, { value: customId(), label: tr('新档位'), tone: 'blue' as const, color: '#DBEAFE', advances: false, complete: false }]; patchConfig(isStage ? { ...config, stages: { ...config.stages, [group]: next } } : { ...config, globals: { ...config.globals, [group]: next } }) }}>新增进度档位</button>
        </>}
      </div>
    </fieldset>
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div className="modal-footer"><span /><div><button className="button" disabled={saving} onClick={onClose}>取消</button><button className="button primary" disabled={saving || disabled} onClick={() => void save()}>{saving ? '正在保存…' : '保存配置'}</button></div></div>
  </Modal>
}
