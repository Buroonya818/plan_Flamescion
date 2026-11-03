import { useMemo, useState } from 'react'
import type { ComponentProps } from 'react'
import type { AppData } from '../types'
import type { GeoPoint, SailingMode, UniversityLocation } from '../lib/sailing'
import { readSailingOrigin, rememberSailingOrigin, SAILING_COLORS, sailingDistance, sailingRoutes } from '../lib/sailing'
import { findSailingCities, SAILING_CITY_BY_ID, SAILING_CITY_IDS, SAILING_COUNTRIES, SAILING_REGIONS, sailingCityName, sailingRegionName } from '../lib/sailingPlaces'
import { UNIVERSITIES } from '../data/universities'
import locations from '../data/sailingLocations.json'
import { Localized, tf, tr, useLocale } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { universityBrandingById } from '../lib/universityBranding'
import { UniversityMark } from './UniversityMark'
import { Modal } from './Modal'
import { useDetailVisibility } from './DetailVisibilityContext'
import { deferred } from './Deferred'

const SailingGlobe = deferred<ComponentProps<typeof import('./SailingGlobe').SailingGlobe>>(() => import('./SailingGlobe').then(module => ({ default: module.SailingGlobe })), '启航地图', true)

export function SailingMap({ data, onClose }: { data: AppData; onClose: () => void }) {
  const locale = useLocale(), hidden = useDetailVisibility().hiddenFields.includes('school')
  const [originId, setOriginId] = useState(() => { try { return readSailingOrigin(localStorage, SAILING_CITY_IDS) } catch { return null } })
  const origin = originId ? SAILING_CITY_BY_ID.get(originId) : undefined
  const [choosing, setChoosing] = useState(!origin), [country, setCountry] = useState(origin?.country ?? ''), [region, setRegion] = useState(origin?.region ?? ''), [cityId, setCityId] = useState(origin?.id ?? '')
  const [query, setQuery] = useState(''), [mode, setMode] = useState<SailingMode>('offers'), [animate, setAnimate] = useState(true), [focus, setFocus] = useState<GeoPoint | null>(null), [memoryFailed, setMemoryFailed] = useState(false)
  const routeSet = useMemo(() => sailingRoutes(data, mode, UNIVERSITIES, locations.records as UniversityLocation[], hidden), [data, mode, hidden])
  const regions = useMemo(() => Object.keys(SAILING_REGIONS).filter(id => id.startsWith(country + '.')).sort((a, b) => sailingRegionName(a, locale).localeCompare(sailingRegionName(b, locale), locale)), [country, locale])
  const cities = useMemo(() => findSailingCities(country, region, query), [country, region, query])
  const destination = SAILING_COUNTRIES.find(row => row.code === country)
  function confirmOrigin() {
    const city = SAILING_CITY_BY_ID.get(cityId)
    if (!city || city.country !== country || city.region !== region) return
    let remembered = false
    try { remembered = rememberSailingOrigin(localStorage, cityId, SAILING_CITY_IDS) } catch { /* Storage is an optional local preference, never a map prerequisite. */ }
    setMemoryFailed(!remembered); setOriginId(cityId); setChoosing(false); setFocus(null)
  }
  return <Modal title="启航地图" wide className="sailing-modal" onClose={onClose}><Localized><div className="sailing-body">
    <p className="readonly-caption">从你的城市出发，看见下一程。地图只在本机绘制，不修改申请记录，也不向地图服务发送城市、院校或录取状态。</p>
    {choosing ? <form className="sailing-origin-form" onSubmit={event => { event.preventDefault(); confirmOrigin() }}>
      <fieldset className="sailing-countries"><legend>选择出发国家／地区</legend>{SAILING_COUNTRIES.map(row => <label key={row.code}><input type="radio" name="sailing-country" value={row.code} checked={country === row.code} onChange={() => { setCountry(row.code); setRegion(''); setCityId(''); setQuery('') }} /><img src={row.flag} alt="" aria-hidden="true" width="24" height="18" /><span>{row.name}</span></label>)}</fieldset>
      <div className="sailing-city-fields"><label>省份／州／地区<select aria-label="省份／州／地区" value={region} disabled={!country} onChange={event => { setRegion(event.target.value); setCityId(''); setQuery('') }}><option value="">请选择地区</option>{regions.map(id => <option data-verbatim key={id} value={id}>{sailingRegionName(id, locale) === '—' ? tr('其他未分类地区') : sailingRegionName(id, locale)}</option>)}</select></label>
      <label>搜索出发城市<input type="search" aria-label="搜索出发城市" value={query} disabled={!region} maxLength={100} onChange={event => { setQuery(event.target.value); setCityId('') }} placeholder="支持城市原名、英文名或中文别名" /></label>
      <label>选择出发城市<select aria-label="选择出发城市" value={cityId} disabled={!region} onChange={event => setCityId(event.target.value)}><option value="">请选择城市</option>{cities.map(city => <option data-verbatim key={city.id} value={city.id}>{sailingCityName(city, locale)} · {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}</option>)}</select></label></div>
      {region && !cities.length && <p role="status">没有匹配的城市，请尝试原名、英文或其他地区。</p>}
      <p className="field-hint">城市和地区为本地参考库；同名地点请核对地区及坐标。城市偏好仅保存在此浏览器，不进入申请备份或分享。</p>
      <div className="sailing-form-actions">{origin && <button type="button" className="button" onClick={() => setChoosing(false)}>取消</button>}<button className="button primary" disabled={!cityId || !destination}>从这里启航</button></div>
    </form> : origin && <>
      <div className="sailing-toolbar"><div className="sailing-origin-label">{SAILING_COUNTRIES.find(row => row.code === origin.country) && <img src={SAILING_COUNTRIES.find(row => row.code === origin.country)!.flag} width="24" height="18" alt="" aria-hidden="true" />}<strong data-verbatim>{sailingCityName(origin, locale)}</strong><button className="text-button" onClick={() => { setCountry(origin.country); setRegion(origin.region); setCityId(origin.id); setQuery(''); setChoosing(true) }}>更改出发城市</button></div>
      <fieldset className="sailing-modes"><legend>路线模式</legend><label style={{ borderColor: SAILING_COLORS.offers }}><input type="radio" name="sailing-mode" value="offers" checked={mode === 'offers'} onChange={() => { setMode('offers'); setFocus(null) }} /><span className="sailing-mode-dot" style={{ background: SAILING_COLORS.offers }} />仅已录取</label><label style={{ borderColor: SAILING_COLORS.plans }}><input type="radio" name="sailing-mode" value="plans" checked={mode === 'plans'} onChange={() => { setMode('plans'); setFocus(null) }} /><span className="sailing-mode-dot" style={{ background: SAILING_COLORS.plans }} />全部计划</label></fieldset>
      <button className="button small" aria-pressed={!animate} onClick={() => setAnimate(value => !value)}>{animate ? '关闭路线动画' : '开启路线动画'}</button></div>
      {memoryFailed && <p className="field-hint" role="status">无法保存本机偏好，本次仍可使用地图。</p>}
      {hidden && <p className="readonly-caption">院校信息已隐藏，地图不会恢复校名、校徽或位置。</p>}
      {!hidden && <p className="sailing-route-count" role="status">{tf('共 {0} 所院校 · {1}', [routeSet.routes.length, tr(mode === 'offers' ? '绿色为真实已录取路线' : '蓝色为全部计划路线')])}</p>}
      <SailingGlobe origin={origin} routes={routeSet.routes} color={SAILING_COLORS[mode]} animate={animate} focus={focus} />
      <p className="field-hint">拖动旋转，滚轮或双指缩放；聚焦地图后可用方向键、加减号和Home。箭头从出发地指向院校，减少动态时显示静态路线。</p>
      {!hidden && !routeSet.routes.length && <p role="status">{mode === 'offers' ? '当前没有可定位的已录取院校；可以切换到全部计划。' : '当前没有可定位的计划院校。'}</p>}
      {!hidden && routeSet.routes.length > 0 && <ul className="sailing-route-list">{routeSet.routes.map(route => { const branding = universityBrandingById(route.id), school = schoolDisplay(route.school, data.schools, locale); return <li key={route.id} data-route-id={route.id}><button className="sailing-route-focus" onClick={() => setFocus({ ...route.location })}>{branding && <UniversityMark key={branding.path} branding={branding} />}<span><strong data-verbatim>{school}</strong><small data-verbatim>{route.location.place} · {Math.round(sailingDistance(origin, route.location)).toLocaleString(locale)} km</small></span><span aria-hidden="true" style={{ color: SAILING_COLORS[mode] }}>↗</span></button>{route.location.granularity === 'city' && <small className="field-hint">城市参考点，非精确校园定位</small>}<a href={route.location.source} target="_blank" rel="noreferrer">位置来源</a></li> })}</ul>}
      {!hidden && routeSet.unavailable.length > 0 && <details className="sailing-unavailable"><summary>{tf('有 {0} 所院校尚不能准确定位', [routeSet.unavailable.length])}</summary><p>自填院校未匹配、坐标缺失或系统无单一校区时不猜位置、不借母校；这些学校仍保留在申请清单。</p><ul>{routeSet.unavailable.map(name => <li key={name} data-verbatim>{schoolDisplay(name, data.schools, locale)}</li>)}</ul></details>}
    </>}
    <p className="field-hint sailing-attribution">{tr('陆地：Natural Earth（公有领域）；城市：GeoNames（CC BY 4.0）；院校坐标为静态参考，不代表实际航线、交通或导航。')} <a href="/sailing/ATTRIBUTION.md" target="_blank" rel="noreferrer">地图数据来源与许可</a></p>
  </div><div className="modal-footer"><span /><button className="button" onClick={onClose}>关闭</button></div></Localized></Modal>
}
