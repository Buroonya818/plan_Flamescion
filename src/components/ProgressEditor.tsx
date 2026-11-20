import { useState } from 'react'
import { STAGES } from '../data/stages'
import { emptyProgress, progressError } from '../lib/domain'
import type { Currency, Program, Progress, StageKey } from '../types'
import { Modal } from './Modal'
import { MoneyFields } from './MoneyFields'
import { Icon } from './Icon'
import { useCustomization } from './CustomizationContext'
import { DEFAULT_MATERIAL_ITEMS, DEFAULT_RECOMMENDATION_ITEMS, materialItems, optionStyle, recommendationItems } from '../lib/customization'
import { tf, tr } from '../lib/i18n'
import { PopupNotice } from './PopupNotice'
import { useDetailVisibility } from './DetailVisibilityContext'
import { RecommendationFields } from './RecommendationFields'
import { MaterialFeeFields } from './MaterialFeeFields'
import { AdmissionFields } from './AdmissionFields'
import { isPrimaryAdmission } from '../lib/admission'

export function ProgressEditor({ program, stage, onClose, onSave, readOnly = false, plannedCurrency }: { program: Program; stage: StageKey; onClose: () => void; onSave: (progress: Progress) => boolean | Promise<boolean>; readOnly?: boolean; plannedCurrency?: Currency }) {
  const customization = useCustomization()
  const hiddenMoney = useDetailVisibility().hiddenFields.includes('money')
  const hiddenNotes = useDetailVisibility().hiddenFields.includes('notes')
  const base = STAGES.find(item => item.key === stage)!
  const options = customization?.stages[stage] ?? base.options
  const config = { ...base, options: stage === 'admission' ? options.filter(option => isPrimaryAdmission(option.value)) : options }
  const items = stage === 'ps' ? materialItems(customization) : recommendationItems(customization)
  const defaults = stage === 'ps' ? DEFAULT_MATERIAL_ITEMS : DEFAULT_RECOMMENDATION_ITEMS
  const [draft, setDraft] = useState(() => structuredClone(program.stages[stage]))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function save(value: Progress) {
    if (readOnly || saving) return
    const message = progressError(stage, value, customization)
    if (message) { setError(message); return }
    setSaving(true)
    try {
      if (await onSave(value)) onClose()
      else setError('未能保存，请查看存储提示弹窗。编辑内容已保留。')
    } finally { setSaving(false) }
  }
  return <Modal title={`${tr(readOnly ? '查看' : '事件')} · ${tr(config.label)}`} closeOnBackdrop={readOnly} onClose={() => { if (!saving) onClose() }} wide>
    <div className="program-strip" data-verbatim><span className="mini-serial">{String(program.serial).padStart(2, '0')}</span><div><strong>{program.school}</strong><span> · {program.nameZh}</span><small>{program.nameEn}</small></div></div>
    <form onSubmit={event => { event.preventDefault(); void save(draft) }}
      onInvalidCapture={event => { const field = event.target as HTMLInputElement; field.setCustomValidity(tr('请填写有效的日期或非负数字。')); setError('请检查输入：日期必须有效，金额必须是非负数字。') }}
      onInputCapture={event => { const field = event.target as HTMLInputElement; if (typeof field.setCustomValidity === 'function') field.setCustomValidity('') }}>
      {readOnly && <p className="readonly-caption">详细模式 · 只读，修改请返回并选择管理员模式。</p>}
      <fieldset className="editor-fieldset" disabled={readOnly || saving}><div className="editor-grid">
        <div className="status-picker"><div className="field-label">{stage === 'admission' ? '录取主状态（第一类别）' : '进度档位'}</div>
          {config.options.map(option => <button data-verbatim={option.value.startsWith('custom-')} key={option.value} type="button" style={optionStyle(option)} className={`status-option tone-${option.tone} ${draft.status === option.value ? 'selected' : ''}`} aria-pressed={draft.status === option.value}
            onClick={() => { setDraft({ ...draft, status: option.value }); setError('') }}>
            {draft.status === option.value && <Icon name="check" size={16} />}{option.label ?? option.value}
          </button>)}
          <button className="text-button unset-button" type="button" aria-pressed={draft.status === null} onClick={() => setDraft({ ...draft, status: null })}>{draft.status === null ? '当前：未设置' : '暂不设置状态'}</button>
          {stage === 'ps' && draft.status === '材料欠缺' && <fieldset className="missing-fields"><legend>材料缺少</legend>
            {items.map(item => <label key={item} data-verbatim={!defaults.includes(item)}><input type="checkbox" checked={draft.missing.includes(item)} onChange={event => setDraft({ ...draft, missing: event.target.checked ? [...draft.missing, item] : draft.missing.filter(value => value !== item) })} />{item}</label>)}
            {!readOnly && <p className="field-hint">{stage === 'ps' ? '可在“管理院校、标签与档位 → 材料多选项”中新增、改名或删除选项。' : '可在“管理院校、标签与档位 → 网推多选项”中新增、改名或删除选项。'}</p>}
          </fieldset>}
          <p className="field-hint picker-hint">只修改当前专业的此环节，不会自动填写其他进度。</p>
        </div>
        <div className="editor-details">
          <label>计划日期 <span className="optional">选填</span><input aria-label="计划日期" type="date" min="1000-01-01" max="9999-12-31" value={draft.date} onChange={event => setDraft({ ...draft, date: event.target.value })} /></label>
          <p className="field-hint">设置日期后，未结束的任务会计入任务日历。</p>
          {stage === 'admission' && draft.status === 'Offer' && <><label>录取日期 <span className="optional">选填</span><input type="date" min="1000-01-01" max="9999-12-31" value={draft.offerDate ?? ''} onChange={event => setDraft({ ...draft, offerDate: event.target.value })} /></label><p className="field-hint">Offer 实际录取日期，将显示在录取模式；不替代任务计划日期。</p></>}
          <label>备注 <span className="optional">选填</span><textarea aria-label="备注" value={draft.note} maxLength={10000} rows={4} placeholder="记录材料要求、提醒事项或下一步…" onChange={event => setDraft({ ...draft, note: event.target.value })} /></label>
          {hiddenMoney && (stage === 'fee' || stage === 'deposit' || stage === 'ps') ? <p className="readonly-caption">费用金额已隐藏，请验证查看密码后查看。</p> : stage === 'ps' ? <MaterialFeeFields fees={draft.materialFees ?? []} currency={plannedCurrency} readOnly={readOnly} onChange={materialFees => setDraft({ ...draft, materialFees })} /> : draft.money && <MoneyFields money={draft.money} onChange={money => setDraft({ ...draft, money })} />}
        </div>
      </div>
      {stage === 'admission' && !hiddenNotes && <AdmissionFields progress={draft} readOnly={readOnly} onChange={setDraft} />}
      {stage === 'recommendation' && ['计划推荐人中', '部分提交', '全部提交'].includes(draft.status ?? '') && (hiddenNotes ? <p className="readonly-caption">推荐人信息已隐藏，请验证查看密码后查看。</p> : <RecommendationFields progress={draft} readOnly={readOnly} onChange={setDraft} />)}
      </fieldset>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}
      {readOnly ? <div className="modal-footer"><span /><button type="button" className="button" onClick={onClose}>关闭</button></div> : <div className="modal-footer"><button type="button" className="button danger-quiet" disabled={saving} onClick={() => { if (window.confirm(stage === 'admission' ? tf('确定清除「{0}」的录取状态、日期、备注与所有跟进事项吗？', [program.nameZh]) : tr(`清除「${program.nameZh}」的${tr(config.label)}？将一并清除该环节日期、备注、缺少项目和金额，其他环节不受影响。`))) void save(emptyProgress(stage, plannedCurrency)) }}><Icon name="trash" size={16} />清除</button>
        <div><button type="button" className="button" disabled={saving} onClick={onClose}>取消</button><button type="submit" className="button primary" disabled={saving}><Icon name="check" size={16} />{saving ? '正在保存…' : '保存'}</button></div>
      </div>}
    </form>
  </Modal>
}
