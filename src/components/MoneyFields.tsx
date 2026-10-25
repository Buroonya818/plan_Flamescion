import { CURRENCIES } from '../data/stages'
import { referenceCny } from '../lib/domain'
import type { Currency, Money } from '../types'
import { currentLocale, Localized } from '../lib/i18n'

export const formatAmount = (value: number) => value.toLocaleString(currentLocale(), { maximumFractionDigits: 2 })

export function MoneyFields({ money, onChange }: { money: Money; onChange: (money: Money) => void }) {
  const reference = referenceCny(money)
  return <Localized><fieldset className="money-fields"><legend>金额记录</legend>
    {(['planned', 'actual'] as const).map(kind => {
      const label = kind === 'planned' ? '计划金额' : '实际金额'
      const currencyKey = kind === 'planned' ? 'plannedCurrency' : 'actualCurrency'
      return <div className="money-row" key={kind}>
        <label>{label}<input type="number" min="0" step="any" inputMode="decimal" aria-label={label} placeholder="未填写" value={money[kind] ?? ''}
          onChange={event => onChange({ ...money, [kind]: event.target.value === '' ? null : Number(event.target.value) })} /></label>
        <label>{label}币种<select aria-label={`${label}币种`} value={money[currencyKey]} onChange={event => onChange({ ...money, [currencyKey]: event.target.value as Currency, ...(kind === 'actual' ? { exchangeRate: null } : {}) })}>
          {CURRENCIES.map(currency => <option key={currency.value} value={currency.value}>{currency.label}</option>)}
        </select></label>
      </div>
    })}
    {money.actualCurrency !== 'CNY' && <label className="rate-field">当日实际人民币时价
      <span className="rate-input"><span>1 {money.actualCurrency} =</span><input type="number" min="0" step="any" inputMode="decimal" aria-label="当日实际人民币时价" value={money.exchangeRate ?? ''} placeholder="手动填写"
        onChange={event => onChange({ ...money, exchangeRate: event.target.value === '' ? null : Number(event.target.value) })} /><span>CNY</span></span>
      <small>填写每 1 {money.actualCurrency} 对应的人民币金额，不获取在线汇率。</small>
    </label>}
    {reference !== null ? <div className="money-reference">实际人民币参考金额 <strong>{formatAmount(reference)} CNY</strong></div>
      : <p className="field-hint">{money.actual === null ? '实际付款后再记录实际金额；计划和实际的币种相互独立。' : '未填写汇率，暂不计算人民币参考金额。'}</p>}
  </fieldset></Localized>
}
