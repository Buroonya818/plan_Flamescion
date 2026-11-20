import { useState } from 'react'
import type { ExpenseSettlement, Program } from '../types'
import { DEFAULT_SETTLEMENT, expenseSummary } from '../lib/expenses'
import { Localized, tf, tr } from '../lib/i18n'
import { useDetailVisibility } from './DetailVisibilityContext'
import { formatAmount } from './MoneyFields'
import { CollapseBody, usePanelCollapse } from './PanelCollapse'

export function ExpenseSummary({ programs, settlement = DEFAULT_SETTLEMENT }: { programs: Program[]; settlement?: ExpenseSettlement }) {
  const collapse = usePanelCollapse('实际费用统计')
  const [from, setFrom] = useState(''), [to, setTo] = useState('')
  const hidden = useDetailVisibility().hiddenFields.includes('money')
  let summary: ReturnType<typeof expenseSummary> | undefined, error = ''
  if (!hidden) { try { summary = expenseSummary(programs, from, to, settlement) } catch (e) { error = (e as Error).message } }
  const amount = (value: number | null) => value === null ? tr('超出可计算范围') : `${formatAmount(value)} ${settlement.currency}`
  return <Localized><section className="panel expense-panel" aria-labelledby="expenses-heading"><div className="section-heading"><h2 id="expenses-heading">实际费用统计</h2>{collapse.toggle}</div><CollapseBody {...collapse}>
    {hidden ? <p className="readonly-caption">费用金额已隐藏，请验证查看密码后查看。</p> : <>
      <p className="information-intro">统计全部专业已缴材料费用、报名费与押金，按计划日期分组；不代表实际付款日期，不随专业筛选变化。</p>
      <p className="expense-currency"><strong>{tf('结算币种：{0}', [settlement.currency])}</strong><span>跨币折算使用手动汇率。</span></p>
      <div className="expense-range"><label>起始计划日期<input aria-label="起始计划日期" type="date" min="1000-01-01" max="9999-12-31" value={from} onChange={e => setFrom(e.target.value)} /></label><label>结束计划日期<input aria-label="结束计划日期" type="date" min="1000-01-01" max="9999-12-31" value={to} onChange={e => setTo(e.target.value)} /></label><button className="button small" onClick={() => { setFrom(''); setTo('') }}>全部日期</button></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {summary && <><div className="expense-totals">{([['materials', '材料费用'], ['fee', '报名费'], ['deposit', '押金'], ['total', '费用总计']] as const).map(([key, label]) => <div key={key}><span>{label}</span><strong>{amount(summary![key])}</strong></div>)}</div>
        {summary.missing > 0 && <p className="cloud-warning">{tf('有 {0} 条已付款记录缺少可计算的实际金额或汇率，未计入上述金额；请补全后再核对。', [summary.missing])}</p>}
        {(from || to) && summary.undated > 0 && <p className="field-hint">{tf('另有 {0} 条已付款记录未设计划日期，不计入当前日期区间；选择全部日期可查看。', [summary.undated])}</p>}
        <details className="expense-days"><summary>按计划日期查看明细</summary>{summary.days.length ? summary.days.map(day => <div className="expense-day" key={day.date || 'undated'}><strong>{day.date || tr('日期未设置')}</strong><span>{tr('材料费用')} {amount(day.materials)}</span><span>{tr('报名费')} {amount(day.fee)}</span><span>{tr('押金')} {amount(day.deposit)}</span><span>{tr('费用总计')} {amount(day.total)}</span>{day.missing > 0 && <small>{tf('未计入：{0} 条', [day.missing])}</small>}</div>) : <p>当前日期区间没有已付款记录。</p>}</details>
      </>}
    </>}
  </CollapseBody></section></Localized>
}
