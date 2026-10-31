import { useState } from 'react'
import type { AppData, ExamSitting, ExamType, Preparation, PreparationStatus } from '../types'
import { EXAM_TYPES, EXAM_VARIANTS, PREPARATION_ITEMS, PREPARATION_STATUSES } from '../data/preparation'
import { emptyPreparation, emptyPreparationItem, examScoreEntries, examValidity, examVariant, newExam, parsePreparation } from '../lib/preparation'
import { Localized, tf, tr } from '../lib/i18n'
import { useNarrowLayout } from '../hooks/useNarrowLayout'
import { useDetailVisibility } from './DetailVisibilityContext'
import { Modal } from './Modal'
import { useToday } from './WaitingPanel'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'

function validityText(exam: ExamSitting, today: string) {
  const value = examValidity(exam, today)
  if (value.state === 'scheduled') return tr('考试尚未举行')
  if (value.state === 'pending') return tr('待出分／尚未填写成绩')
  if (value.state === 'undated') return tr('请补填成绩公布日期以计算有效期')
  if (value.state === 'indefinite') return tr('证书无固定有效期；请核对院校近期要求')
  return tf(value.state === 'expired' ? '已过期：{0}' : value.state === 'soon' ? '即将到期：{0}（剩余{1}天）' : '有效期参考至：{0}', [value.expires, value.days])
}

export function PreparationPanel({ data, readOnly, disabled = false, onSave }: { data: AppData; readOnly: boolean; disabled?: boolean; onSave: (preparation: Preparation) => boolean | Promise<boolean> }) {
  const [open, setOpen] = useState(false)
  const [editor, setEditor] = useState<string | null>(null)
  const [draft, setDraft] = useState(emptyPreparation)
  const [base, setBase] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  const narrow = useNarrowLayout(), today = useToday()
  const hidden = useDetailVisibility().hiddenFields.includes('preparation')
  const hiddenNotes = useDetailVisibility().hiddenFields.includes('notes')
  const collapse = usePanelCollapse('前期材料准备进度')
  const prep = data.preparation ?? emptyPreparation()
  const completed = PREPARATION_ITEMS.filter(item => prep.items[item.id]?.status === 'ready').length
  function edit(id: string) { setDraft(structuredClone(prep)); setBase(JSON.stringify(prep)); setEditor(id); setError('') }
  function closeEditor() {
    if (busy) return
    if (!readOnly && JSON.stringify(draft) !== base && !window.confirm(tr('放弃未保存的材料或成绩修改？'))) return
    setEditor(null)
  }
  async function save() {
    setError(''); setBusy(true)
    try {
      if (base !== JSON.stringify(prep)) throw new Error('材料记录已变化，请先复制草稿，再重新打开编辑。')
      const next = parsePreparation(draft)!
      if (await onSave(next)) setEditor(null)
      else setError('尚未保存成功，草稿仍保留，请处理存储提示后重试。')
    } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  function selectExam(type: ExamType, checked: boolean) {
    if (!checked && draft.exams.some(e => e.type === type) && !window.confirm(tr('取消此考试将删除草稿中该类型的所有场次；保存后生效，确定继续？'))) return
    setDraft({ ...draft, selectedExams: EXAM_TYPES.filter(t => t.value === type ? checked : draft.selectedExams.includes(t.value)).map(t => t.value), exams: checked ? draft.exams : draft.exams.filter(e => e.type !== type) })
  }
  function changeExam(id: string, patch: Partial<ExamSitting>) { setDraft({ ...draft, exams: draft.exams.map(e => e.id === id ? { ...e, ...patch } : e) }) }
  const content = <>
    <p className="information-intro">每个账号共用一份前期清单，不按专业重复。仅记录进度与成绩，不上传证件或成绩单原件；不适用的材料可单独标记。</p>
    <div className="preparation-grid">{PREPARATION_ITEMS.map(item => { const value = prep.items[item.id] ?? emptyPreparationItem(); return <button type="button" className={`preparation-card prep-${value.status}`} key={item.id} disabled={disabled} onClick={() => edit(item.id)}><strong>{item.label}</strong><span>{PREPARATION_STATUSES.find(s => s.value === value.status)!.label}</span>{value.date && <time>{value.date}</time>}{['language', 'graduate-exams'].includes(item.id) && <small>{tf('已记录 {0} 场考试', [prep.exams.filter(e => Boolean(EXAM_TYPES.find(t => t.value === e.type)?.graduate) === (item.id === 'graduate-exams')).length])}</small>}</button> })}</div>
    {prep.exams.length > 0 && <div className="exam-reminders">{prep.exams.map(exam => <article key={exam.id} className="exam-result"><p><strong>{examVariant(exam.variant)!.label}</strong> · <time>{exam.date}</time></p><dl className="exam-score-summary">{examScoreEntries(exam).map(entry => <div key={entry.id}><dt>{entry.label}</dt><dd>{entry.value}</dd></div>)}</dl><p className={`validity-${examValidity(exam, today).state}`}>{validityText(exam, today)}</p></article>)}</div>}
  </>
  const item = PREPARATION_ITEMS.find(i => i.id === editor)
  const examGroup = editor === 'language' || editor === 'graduate-exams'
  const draftItem = editor ? draft.items[editor] ?? emptyPreparationItem() : emptyPreparationItem()
  return <Localized><section className="panel preparation-panel" aria-labelledby="preparation-heading"><div className="section-heading"><h2 id="preparation-heading">前期材料准备进度</h2>{collapse.toggle}</div>
    <CollapseBody {...collapse}>{hidden ? <p className="readonly-caption">前期材料与考试成绩已隐藏，请验证查看密码后查看。</p> : narrow ? <button className="waiting-entry-button" onClick={() => setOpen(true)}><strong>打开前期材料清单</strong><span>{tf('已备妥 {0} / {1} 项', [completed, PREPARATION_ITEMS.length])}</span></button> : content}</CollapseBody>
    {open && !hidden && <Modal title="前期材料准备进度" wide onClose={() => { if (!busy && !editor) setOpen(false) }}><div className="preparation-dialog">{content}</div></Modal>}
    {item && !hidden && <Modal title={item.label} wide={examGroup} onClose={closeEditor}><form className="preparation-editor" onSubmit={e => { e.preventDefault(); void save() }}>
      <fieldset className="editor-fieldset" disabled={readOnly || busy || disabled}>
        <div className="preparation-fields"><label>材料进度<select aria-label="材料进度" value={draftItem.status} onChange={e => setDraft({ ...draft, items: { ...draft.items, [item.id]: { ...draftItem, status: e.target.value as PreparationStatus } } })}>{PREPARATION_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label><label>计划完成日期<input type="date" min="1000-01-01" max="9999-12-31" value={draftItem.date} onChange={e => setDraft({ ...draft, items: { ...draft.items, [item.id]: { ...draftItem, date: e.target.value } } })} /></label></div>
        {!hiddenNotes && <label>备注<textarea aria-label="备注" maxLength={10000} value={draftItem.note} onChange={e => setDraft({ ...draft, items: { ...draft.items, [item.id]: { ...draftItem, note: e.target.value } } })} /></label>}
        {examGroup && <><fieldset className="exam-types"><legend>选择考试（可多选）</legend>{EXAM_TYPES.filter(t => Boolean(t.graduate) === (editor === 'graduate-exams')).map(t => <label className="check-label" key={t.value}><input type="checkbox" checked={draft.selectedExams.includes(t.value)} onChange={e => selectExam(t.value, e.target.checked)} />{t.label}</label>)}</fieldset>
          {draft.selectedExams.filter(type => Boolean(EXAM_TYPES.find(t => t.value === type)?.graduate) === (editor === 'graduate-exams')).map(type => <section className="exam-type-section" key={type}><div className="section-heading"><h3>{EXAM_TYPES.find(t => t.value === type)!.label}</h3><button type="button" className="button small" disabled={draft.exams.length >= 300} onClick={() => setDraft({ ...draft, exams: [...draft.exams, newExam(type)] })}>添加考试场次</button></div>
            {draft.exams.filter(exam => exam.type === type).map((exam, index) => { const variant = examVariant(exam.variant)!; return <article className="exam-sitting" key={exam.id}>
              <div className="section-heading"><strong>{tf('第 {0} 场', [index + 1])}</strong><button type="button" className="text-button danger-quiet" onClick={() => { if (window.confirm(tr('确认删除此考试场次？保存后生效。'))) setDraft({ ...draft, exams: draft.exams.filter(e => e.id !== exam.id) }) }}>删除场次</button></div>
              <div className="preparation-fields"><label>考试版本/等级<select aria-label="考试版本/等级" value={exam.variant} onChange={e => { if (Object.values(exam.scores).some(v => v !== null) && !window.confirm(tr('切换版本或等级会清除本场不兼容的成绩草稿，不会自动换分，确定继续？'))) return; changeExam(exam.id, { variant: e.target.value, scores: {} }) }}>{EXAM_VARIANTS.filter(v => v.type === type).map(v => <option key={v.id} value={v.id}>{v.label}</option>)}</select></label><label>考试日期<input aria-label="考试日期" type="date" required min="1000-01-01" max="9999-12-31" value={exam.date} onChange={e => changeExam(exam.id, { date: e.target.value })} /></label>{type === 'topik' && <label>成绩公布日期<input aria-label="成绩公布日期" type="date" min={exam.date || '1000-01-01'} max="9999-12-31" value={exam.resultDate} onChange={e => changeExam(exam.id, { resultDate: e.target.value })} /></label>}</div>
              <div className="exam-scores">{variant.fields.map(f => <label key={f.id}>{f.label}<small>{f.choices ? 'TDN' : `${f.min}–${f.max}${f.unit ?? ''}`}</small>{f.choices ? <select aria-label={tr(f.label)} value={exam.scores[f.id] ?? ''} onChange={e => changeExam(exam.id, { scores: { ...exam.scores, [f.id]: e.target.value === '' ? null : Number(e.target.value) } })}><option value="">未填写</option>{f.choices.map((label, i) => <option key={label} value={i}>{label}</option>)}</select> : <input aria-label={tr(f.label)} type="number" inputMode="decimal" min={f.min} max={f.max} step={f.step} value={exam.scores[f.id] ?? ''} onChange={e => changeExam(exam.id, { scores: { ...exam.scores, [f.id]: e.target.value === '' ? null : Number(e.target.value) } })} />}</label>)}</div>
              {type === 'gre' && exam.scores.verbal != null && exam.scores.quant != null && <p>{tf('V+Q参考合计：{0} / 340（写作单列）', [exam.scores.verbal + exam.scores.quant])}</p>}
              {type === 'gre' && <p className="field-hint">ETS不提供V+Q总分官方百分位；此处仅记录自填参考值，不可将单科百分位平均或相加。</p>}
              {(type === 'gmat' || type === 'gmat-focus') && <p className="field-hint">百分位排名按原成绩报告填写（0–100%，最多两位小数），不根据分数自动换算。</p>}
              {type === 'gmat' && <p className="field-hint">旧版Q/V通常为6–51；兼容官方历史0–60报告，不进行新旧版换分。</p>}
              {!hiddenNotes && <label>本场备注<textarea aria-label="本场备注" maxLength={10000} value={exam.note} onChange={e => changeExam(exam.id, { note: e.target.value })} /></label>}
              <p className={`exam-validity validity-${examValidity(exam, today).state}`}>{validityText(exam, today)}</p><p className="field-hint">成绩按原报告填写，空白不是0；不自动换分或判断录取资格。院校可要求更近期的成绩。</p><a className="text-button" href={variant.source} target="_blank" rel="noopener noreferrer">官方计分与有效期参考</a>
            </article> })}
          </section>)}
        </>}
      </fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-footer"><button type="button" className="button" disabled={busy} onClick={closeEditor}>{readOnly ? '关闭' : '取消'}</button>{!readOnly && <button className="button primary" type="submit" disabled={busy || disabled}>{busy ? '正在保存…' : '保存准备记录'}</button>}</div>
    </form></Modal>}
  </section></Localized>
}
