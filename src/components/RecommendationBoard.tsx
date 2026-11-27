import { useState } from 'react'
import type { AppData } from '../types'
import { allRecommendationsSubmitted, recommendationBoard, recommenderStatus, updateRecommenderEmail } from '../lib/recommendations'
import { currentLocale, Localized, tr } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { useDetailVisibility } from './DetailVisibilityContext'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { Icon } from './Icon'

export interface BoardProps { data: AppData; readOnly: boolean; disabled?: boolean; onSave: (next: AppData) => boolean | Promise<boolean> }
export function RecommendationBoard(props: BoardProps) {
  const collapse = usePanelCollapse('推荐人看板')
  return <Localized><section className="panel recommendation-board" aria-labelledby="recommendations-heading"><div className="section-heading"><h2 id="recommendations-heading">推荐人看板</h2>{collapse.toggle}</div><CollapseBody {...collapse}><RecommendationBoardBody {...props} /></CollapseBody></section></Localized>
}
export function RecommendationBoardBody({ data, readOnly, disabled = false, onSave }: BoardProps) {
  const hidden = useDetailVisibility().hiddenFields.includes('notes')
  const [editor, setEditor] = useState<{ programId: string; name: string; emailDate: string } | null>(null)
  const [saving, setSaving] = useState(false), [error, setError] = useState('')
  const complete = !hidden && allRecommendationsSubmitted(data.programs)
  const groups = hidden || complete ? [] : recommendationBoard(data.programs)
  async function save() {
    if (!editor || readOnly || hidden || disabled || saving) return
    setSaving(true); setError('')
    try {
      if (await onSave(updateRecommenderEmail(data, editor.programId, editor.name, editor.emailDate))) setEditor(null)
      else setError('未能保存，请查看存储提示弹窗。编辑内容已保留。')
    } catch (failure) { setError(failure instanceof Error ? failure.message : '保存失败，请保留草稿。') }
    finally { setSaving(false) }
  }
  return <Localized><div className="recommendation-board-body">
    {hidden ? <p className="readonly-caption">推荐人信息已隐藏，请验证查看密码后查看。</p> : <>
      {complete ? <p className="recommendation-complete" role="status"><Icon name="spark" size={24} /><strong>你已经完成了所有推荐信的提交工作，祝你offer雨下不停！</strong></p> : groups.length ? <div className="recommendation-groups">{groups.map(group => <article key={group.name} className="recommendation-group"><h3 data-verbatim>{group.name}</h3><ul>{group.outstanding.map(({ program, recommender }) => <li key={program.id}>
        <strong data-verbatim>{schoolDisplay(program.school, data.schools, currentLocale())} · {currentLocale().startsWith('zh') || !program.nameEn ? program.nameZh : program.nameEn}</strong>
        <span className="recommendation-state" data-status={recommender.pending ? 'pending' : recommender.communicated ? 'communicated' : 'uncontacted'}>{tr(recommenderStatus(recommender))}</span><span>{tr('邮件日期')}：<time>{recommender.emailDate || tr('未填写')}</time></span>
        {!readOnly && <button className="button small" disabled={disabled || saving} onClick={() => { setEditor({ programId: program.id, name: recommender.name, emailDate: recommender.emailDate ?? '' }); setError('') }}>设置邮件日期</button>}
      </li>)}</ul></article>)}</div> : <p>暂无待提交的推荐信。</p>}
    </>}
    {editor && !hidden && !readOnly && <Modal title="设置邮件日期" closeOnBackdrop={false} onClose={() => { if (!saving) setEditor(null) }}><form onSubmit={event => { event.preventDefault(); void save() }}>
      <p data-verbatim>{editor.name}</p><label>{tr('邮件日期')}<input aria-label="邮件日期" type="date" min="1000-01-01" max="9999-12-31" disabled={saving || disabled} value={editor.emailDate} onChange={event => setEditor({ ...editor, emailDate: event.target.value })} /></label>
      {error && <PopupNotice text={error} onClose={() => setError('')} />}<div className="modal-footer"><button type="button" className="button" disabled={saving} onClick={() => setEditor(null)}>取消</button><button className="button primary" disabled={saving || disabled}>{saving ? '正在保存…' : '保存'}</button></div>
    </form></Modal>}
  </div></Localized>
}
