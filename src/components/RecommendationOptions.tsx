import { useState } from 'react'
import type { AppData } from '../types'
import { recommendationItems } from '../lib/customization'
import { configureRecommendations } from '../lib/recommendations'
import { tf, tr } from '../lib/i18n'
import { Modal } from './Modal'

export function RecommendationOptions({ data, onSave, onClose, disabled = false }: { data: AppData; onSave: (data: AppData) => boolean | Promise<boolean>; onClose: () => void; disabled?: boolean }) {
  const [items, setItems] = useState(() => recommendationItems(data.customization).map(value => ({ id: value, previous: value as string | null, value })))
  const [saving, setSaving] = useState(false), [error, setError] = useState('')
  async function save() {
    setSaving(true); setError('')
    try { if (await onSave(configureRecommendations(data, items))) onClose(); else setError('未能保存，设置草稿已保留。') }
    catch (failure) { setError(failure instanceof Error ? failure.message : '网推选项保存失败。') }
    finally { setSaving(false) }
  }
  return <Modal title="编辑网推选项" onClose={() => { if (!saving) onClose() }}>
    <p>配置“部分提交缺少”的多选项。改名会同步已有选择；删除会从全部专业移除该项。保存后统一生效，取消不修改存档。</p>
    <fieldset className="editor-fieldset" disabled={saving || disabled}><div className="recommendation-options">
      {items.map((item, index) => <div className="recommendation-option-row" key={item.id}><label>选项名称<input aria-label={`${tr('选项名称')} ${index + 1}`} value={item.value} maxLength={60} onChange={event => setItems(before => before.map(row => row.id === item.id ? { ...row, value: event.target.value } : row))} /></label><button className="button small danger-quiet" aria-label={`${tr('删除选项')} ${index + 1}`} onClick={() => {
        const count = data.programs.filter(p => item.previous !== null && p.stages.recommendation.missing.includes(item.previous)).length
        if (window.confirm(tf('删除此选项会移除 {0} 个专业的对应缺少项；保存配置后生效，确定继续？', [count]))) setItems(before => before.filter(row => row.id !== item.id))
      }}>删除选项</button></div>)}
      {!items.length && <p>暂无选项，可添加新的缺少项。</p>}
      <button className="button" disabled={items.length >= 50} onClick={() => setItems(before => [...before, { id: crypto.randomUUID(), previous: null, value: '' }])}>添加网推选项</button>
    </div></fieldset>
    {error && <p role="alert" className="form-error">{error}</p>}
    <div className="modal-footer"><button className="button" disabled={saving} onClick={onClose}>取消</button><button className="button primary" disabled={saving || disabled} onClick={() => void save()}>{saving ? '正在保存…' : '保存选项'}</button></div>
  </Modal>
}
