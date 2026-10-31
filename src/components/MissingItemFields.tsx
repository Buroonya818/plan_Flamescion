import type { AppData } from '../types'
import type { RecommendationEdit } from '../lib/recommendations'
import { Localized, tf, tr } from '../lib/i18n'

export interface MissingItemDraft extends RecommendationEdit { id: string }

export function MissingItemFields({ data, items, onChange, stage }: { data: AppData; items: MissingItemDraft[]; onChange: (items: MissingItemDraft[]) => void; stage: 'ps' | 'recommendation' }) {
  return <Localized><section aria-label={stage === 'ps' ? '材料多选项' : '网推多选项'}>
    <p>{stage === 'ps' ? '配置“材料缺少”的多选项。改名会同步已有选择；删除会从全部专业移除该项。保存后统一生效，取消不修改存档。' : '配置推荐人通用候选。改名会同步已有推荐人记录和旧缺少项，保留沟通／提交标记；删除会从全部专业移除该候选的记录。就地新增的其它推荐人不受影响。保存后统一生效，取消不修改存档。'}</p>
    <div className="recommendation-options">
      {items.map((item, index) => <div className="recommendation-option-row" key={item.id}><label>选项名称<input aria-label={`${tr('选项名称')} ${index + 1}`} value={item.value} maxLength={60} onChange={event => onChange(items.map(row => row.id === item.id ? { ...row, value: event.target.value } : row))} /></label><button type="button" className="button small danger-quiet" aria-label={`${tr('删除选项')} ${index + 1}`} onClick={() => {
        const count = data.programs.filter(p => item.previous !== null && (p.stages[stage].missing.includes(item.previous) || stage === 'recommendation' && p.stages.recommendation.recommenders?.some(r => r.name === item.previous))).length
        if (window.confirm(tf(stage === 'ps' ? '删除此选项会移除 {0} 个专业的对应缺少项；保存配置后生效，确定继续？' : '删除此选项会移除 {0} 个专业的对应推荐人信息或旧缺少项；保存配置后生效，确定继续？', [count]))) onChange(items.filter(row => row.id !== item.id))
      }}>删除选项</button></div>)}
      {!items.length && <p>暂无选项，可添加新的缺少项。</p>}
      <button type="button" className="button" disabled={items.length >= 50} onClick={() => onChange([...items, { id: crypto.randomUUID(), previous: null, value: '' }])}>{stage === 'ps' ? '添加材料选项' : '添加网推选项'}</button>
    </div>
  </section></Localized>
}
