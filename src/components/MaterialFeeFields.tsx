import { emptyMoney } from '../lib/domain'
import { MATERIAL_FEE_KINDS } from '../types'
import type { Currency, MaterialFee } from '../types'
import { MoneyFields } from './MoneyFields'
import { Localized } from '../lib/i18n'

export const MATERIAL_FEE_LABELS = { toefl: '托福成绩递交费', gre: 'GRE成绩递交费', gmat: 'GMAT递交费', other: '其它费用' }
export function MaterialFeeFields({ fees, onChange, readOnly, currency }: { fees: MaterialFee[]; onChange: (fees: MaterialFee[]) => void; readOnly: boolean; currency?: Currency }) {
  const update = (id: string, value: Partial<MaterialFee>) => onChange(fees.map(f => f.id === id ? { ...f, ...value } : f))
  return <Localized><fieldset className="material-fees"><legend>材料费用</legend><p className="field-hint">可记录多笔费用；仅已缴费的实际金额计入总计，按材料计划日期分组。计划金额不计入已付费用。</p>
    {fees.map((fee, index) => <div className="material-fee" key={fee.id} data-fee-id={fee.id}><strong>#{index + 1}</strong>
      <label>费用类型<select aria-label="费用类型" value={fee.kind} onChange={e => update(fee.id, { kind: e.target.value as MaterialFee['kind'] })}>{MATERIAL_FEE_KINDS.map(kind => <option key={kind} value={kind}>{MATERIAL_FEE_LABELS[kind]}</option>)}</select></label>
      <label className="fee-paid"><input type="checkbox" checked={fee.paid} onChange={e => update(fee.id, { paid: e.target.checked })} />已缴费</label>
      <MoneyFields money={fee.money} onChange={money => update(fee.id, { money })} />
      {!readOnly && <button type="button" className="button small danger-quiet" onClick={() => onChange(fees.filter(f => f.id !== fee.id))}>移除该笔费用</button>}
    </div>)}
    {!readOnly && <button type="button" className="button small" disabled={fees.length >= 50} onClick={() => onChange([...fees, { id: crypto.randomUUID(), kind: 'toefl', paid: false, money: emptyMoney(currency) }])}>添加材料费用</button>}
  </fieldset></Localized>
}
