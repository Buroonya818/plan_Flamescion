import { useState } from 'react'
import type { Progress, Recommender } from '../types'
import { DEFAULT_RECOMMENDATION_ITEMS, recommendationItems } from '../lib/customization'
import { Localized, tr } from '../lib/i18n'
import { useCustomization } from './CustomizationContext'
import { selectedRecommenders, setRecommenderStatus } from '../lib/recommendations'

export function RecommendationFields({ progress, onChange, readOnly }: { progress: Progress; onChange: (value: Progress) => void; readOnly: boolean }) {
  const config = useCustomization()
  const [name, setName] = useState(''), [error, setError] = useState('')
  // Old missing selections remain visibly unconfirmed; never infer submission.
  const selected = selectedRecommenders(progress)
  const names = [...new Set([...recommendationItems(config), ...selected.map(r => r.name)])]
  const change = (rows: Recommender[]) => onChange({ ...progress, missing: [], recommenders: rows })
  function add() {
    const value = name.trim()
    if (!value || value.length > 60 || names.includes(value) || selected.length >= 50) { setError('推荐人名称需唯一且为1–60字，最多50人。'); return }
    change([...selected, { name: value, communicated: false, submitted: false }]); setName(''); setError('')
  }
  return <Localized><fieldset className="recommender-fields" disabled={readOnly}><legend>推荐人信息表</legend>
    {progress.recommenders === undefined && progress.missing.length > 0 && <p className="field-hint">旧“部分提交缺少”项目列为待确认推荐人；沟通与提交情况请逐项核对，不自动推断。</p>}
    <div className="recommender-list">{names.map(name => {
      const row = selected.find(r => r.name === name)
      return <div className="recommender-row" key={name}>
        <label><input type="checkbox" checked={!!row} onChange={event => change(event.target.checked ? [...selected, { name, communicated: false, submitted: false }] : selected.filter(r => r.name !== name))} /><span data-verbatim={!DEFAULT_RECOMMENDATION_ITEMS.includes(name)}>{DEFAULT_RECOMMENDATION_ITEMS.includes(name) ? tr(name) : name}</span></label>
        {row && <div className="recommender-statuses">{(['communicated', 'pending', 'submitted'] as const).map(key => <label key={key}><input type="checkbox" checked={row[key] === true} onChange={event => change(selected.map(r => r.name === name ? setRecommenderStatus(r, key, event.target.checked) : r))} />{key === 'communicated' ? '已沟通递交' : key === 'pending' ? '暂未提交' : '已提交'}</label>)}</div>}
      </div>
    })}</div>
    {!readOnly && <div className="recommender-add"><label>新增推荐人<input aria-label="新增推荐人" maxLength={60} value={name} onChange={e => { setName(e.target.value); setError('') }} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} /></label><button type="button" className="button small" onClick={add}>添加推荐人</button></div>}
    {error && <p className="form-error" role="alert">{tr(error)}</p>}
  </fieldset></Localized>
}
