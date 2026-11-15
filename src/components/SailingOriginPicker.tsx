import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import type { SailingCity } from '../lib/sailingPlaceNames'
import { SAILING_COUNTRIES, SAILING_REGIONS, sailingCityName, sailingRegionName } from '../lib/sailingPlaceNames'
import { loadSailingCountry } from '../lib/sailingPlaceLoader'
import { Localized, tr, useLocale } from '../lib/i18n'

export function SailingOriginPicker({ origin, onConfirm, onCancel }: { origin?: SailingCity; onConfirm: (city: SailingCity) => void; onCancel?: () => void }) {
  const locale = useLocale()
  const [country, setCountry] = useState(origin?.country ?? ''), [region, setRegion] = useState(origin?.region ?? ''), [cityId, setCityId] = useState(origin?.id ?? '')
  const [query, setQuery] = useState(''), search = useDeferredValue(query), [rows, setRows] = useState<readonly SailingCity[]>([])
  const [loading, setLoading] = useState(false), [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true; setRows([]); setFailed(false); setLoading(Boolean(country))
    if (country) void loadSailingCountry(country).then(cities => { if (active) { setRows(cities); setLoading(false) } }).catch(() => { if (active) { setFailed(true); setLoading(false) } })
    return () => { active = false }
  }, [country, attempt])
  const regions = useMemo(() => Object.keys(SAILING_REGIONS).filter(id => id.startsWith(country + '.')).sort((a, b) => sailingRegionName(a, locale).localeCompare(sailingRegionName(b, locale), locale)), [country, locale])
  const cities = useMemo(() => { const key = search.trim().normalize('NFKC').toLowerCase(); return rows.filter(city => city.country === country && city.region === region && (!key || `${city.name} ${city.aliases}`.normalize('NFKC').toLowerCase().includes(key))) }, [rows, country, region, search])
  const selected = rows.find(city => city.id === cityId && city.country === country && city.region === region)
  return <Localized><form className="sailing-origin-form" onSubmit={event => { event.preventDefault(); if (selected) onConfirm(selected) }}>
    <fieldset className="sailing-countries"><legend>选择出发国家／地区</legend>{SAILING_COUNTRIES.map(row => <label key={row.code}><input type="radio" name="sailing-country" value={row.code} checked={country === row.code} onChange={() => { setCountry(row.code); setRegion(''); setCityId(''); setQuery('') }} /><img src={row.flag} alt="" aria-hidden="true" width="24" height="18" /><span>{row.name}</span></label>)}</fieldset>
    <div className="sailing-city-fields"><label>省份／州／地区<select aria-label="省份／州／地区" value={region} disabled={!country} onChange={event => { setRegion(event.target.value); setCityId(''); setQuery('') }}><option value="">请选择地区</option>{regions.map(id => <option data-verbatim key={id} value={id}>{sailingRegionName(id, locale) === '—' ? tr('其他未分类地区') : sailingRegionName(id, locale)}</option>)}</select></label>
    <label>搜索出发城市<input type="search" aria-label="搜索出发城市" value={query} disabled={!region || loading} maxLength={100} onChange={event => { setQuery(event.target.value); setCityId('') }} placeholder="支持城市原名、英文名或中文别名" /></label>
    <label>选择出发城市<select aria-label="选择出发城市" value={cityId} disabled={!region || loading} onChange={event => setCityId(event.target.value)}><option value="">请选择城市</option>{cities.map(city => <option data-verbatim key={city.id} value={city.id}>{sailingCityName(city, locale)} · {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}</option>)}</select></label></div>
    {loading && <p role="status">正在加载城市…</p>}
    {failed && <p role="alert">城市数据加载失败，申请记录未改变。 <button type="button" className="button small" onClick={() => setAttempt(value => value + 1)}>重新加载城市</button></p>}
    {region && !loading && !failed && !cities.length && <p role="status">没有匹配的城市，请尝试原名、英文或其他地区。</p>}
    <p className="field-hint">城市和地区为本地参考库；同名地点请核对地区及坐标。城市偏好仅保存在此浏览器，不进入申请备份或分享。</p>
    <div className="sailing-form-actions">{onCancel && <button type="button" className="button" onClick={onCancel}>取消</button>}<button className="button primary" disabled={!selected || loading}>从这里启航</button></div>
  </form></Localized>
}
