import { useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import type { AppData } from '../types'
import type { GeoPoint, SailingMode, UniversityLocation } from '../lib/sailing'
import { readSailingOrigin, rememberSailingOrigin, SAILING_COLORS, sailingDistance, sailingRoutes } from '../lib/sailing'
import type { SailingCity } from '../lib/sailingPlaceNames'
import { SAILING_COUNTRIES, sailingCityName } from '../lib/sailingPlaceNames'
import { cachedSailingCity, loadSailingCountry, SAILING_CITY_COUNTRIES, SAILING_CITY_IDS } from '../lib/sailingPlaceLoader'
import { schoolReferenceId } from '../lib/schoolIdentity'
import locations from '../data/sailingLocations.json'
import { Localized, tf, tr, useLocale } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { universityBrandingById } from '../lib/universityBranding'
import { UniversityMark } from './UniversityMark'
import { Modal } from './Modal'
import { useDetailVisibility } from './DetailVisibilityContext'
import { deferred } from './Deferred'
import { SailingOriginPicker } from './SailingOriginPicker'
import { SailingOverview } from './SailingOverview'

const SailingGlobe = deferred<ComponentProps<typeof import('./SailingGlobe').SailingGlobe>>(() => import('./SailingGlobe').then(module => ({ default: module.SailingGlobe })), '启航地图', true)

/** Called only after the user opens the lazy map. Start the saved country's
 * existing in-flight request before React mounts the dialog; never load all countries. */
export function prepareSailingOrigin(originScope: string | null) {
  try {
    const id = readSailingOrigin(localStorage, SAILING_CITY_IDS, originScope)
    const country = id ? SAILING_CITY_COUNTRIES.get(id) : undefined
    if (country) void loadSailingCountry(country).catch(() => { /* The mounted map owns visible failure/retry controls. */ })
  } catch { /* Optional local preferences must not prevent opening the map. */ }
}

export function SailingMap({ data, originScope, onClose }: { data: AppData; originScope: string | null; onClose: () => void }) {
  const locale = useLocale(), hidden = useDetailVisibility().hiddenFields.includes('school')
  const [originId, setOriginId] = useState(() => { try { return readSailingOrigin(localStorage, SAILING_CITY_IDS, originScope) } catch { return null } })
  const [origin, setOrigin] = useState<SailingCity | undefined>(() => cachedSailingCity(originId)), [choosing, setChoosing] = useState(!originId)
  const [originFailed, setOriginFailed] = useState(false), [attempt, setAttempt] = useState(0)
  const [mode, setMode] = useState<SailingMode>('offers'), [view, setView] = useState<'overview' | 'globe'>('overview'), [animate, setAnimate] = useState(false)
  const [focus, setFocus] = useState<GeoPoint | null>(null), [selectedId, setSelectedId] = useState<string | null>(null), [query, setQuery] = useState(''), [memoryFailed, setMemoryFailed] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!originId || origin?.id === originId) return
    let active = true; setOriginFailed(false)
    void loadSailingCountry(SAILING_CITY_COUNTRIES.get(originId) ?? '').then(cities => { if (active) { const city = cities.find(city => city.id === originId); setOrigin(city); if (!city) setChoosing(true) } }).catch(() => { if (active) setOriginFailed(true) })
    return () => { active = false }
  }, [originId, origin?.id, attempt])
  const routeSet = useMemo(() => sailingRoutes(data, mode, schoolReferenceId, locations.records as UniversityLocation[], hidden), [data, mode, hidden])
  const routes = useMemo(() => routeSet.routes.map(route => ({ ...route, school: schoolDisplay(route.school, data.schools, locale) })), [routeSet, data.schools, locale])
  const selected = routes.find(route => route.id === selectedId)
  const filtered = routes.filter(route => `${route.school} ${route.location.place}`.normalize('NFKC').toLowerCase().includes(query.trim().normalize('NFKC').toLowerCase()))
  function confirmOrigin(city: SailingCity) {
    let remembered = false
    try { remembered = rememberSailingOrigin(localStorage, city.id, SAILING_CITY_IDS, originScope) } catch { /* Local preference only. */ }
    setMemoryFailed(originScope !== null && !remembered); setOriginId(city.id); setOrigin(city); setChoosing(false); setFocus(null); setSelectedId(null)
  }
  function select(id: string, scroll = false) {
    const route = routes.find(route => route.id === id)
    if (!route) return
    setSelectedId(id); setFocus({ ...route.location })
    if (scroll) stage.current?.scrollIntoView({ block: 'nearest', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }
  function changeMode(value: SailingMode) { setMode(value); setFocus(null); setSelectedId(null); setQuery('') }
  return <Modal title="启航地图" wide className="sailing-modal" onClose={onClose}><Localized><div className="sailing-body">
    <p className="readonly-caption">从你的城市出发，看见下一程。地图只在本机绘制，不修改申请记录，也不向地图服务发送城市、院校或录取状态。</p>
    {choosing ? <SailingOriginPicker origin={origin} onConfirm={confirmOrigin} onCancel={origin ? () => setChoosing(false) : undefined} /> : !origin ? <div role="status">{originFailed ? <><p>城市数据加载失败，申请记录未改变。</p><button className="button" onClick={() => setAttempt(value => value + 1)}>重新加载城市</button><button className="text-button" onClick={() => setChoosing(true)}>更改出发城市</button></> : tr('正在加载城市…')}</div> : <>
      <div className="sailing-toolbar"><div className="sailing-origin-label">{SAILING_COUNTRIES.find(row => row.code === origin.country) && <img src={SAILING_COUNTRIES.find(row => row.code === origin.country)!.flag} width="24" height="18" alt="" aria-hidden="true" />}<strong data-verbatim>{sailingCityName(origin, locale)}</strong><button className="text-button" onClick={() => setChoosing(true)}>更改出发城市</button></div>
      <fieldset className="sailing-modes"><legend>路线模式</legend>{(['offers', 'plans'] as const).map(value => <label key={value} style={{ borderColor: SAILING_COLORS[value] }}><input type="radio" name="sailing-mode" value={value} checked={mode === value} onChange={() => changeMode(value)} /><span className="sailing-mode-dot" style={{ background: SAILING_COLORS[value] }} />{value === 'offers' ? '仅已录取' : '全部计划'}</label>)}</fieldset></div>
      {memoryFailed && <p className="field-hint" role="status">无法保存本机偏好，本次仍可使用地图。</p>}
      {hidden && <p className="readonly-caption">院校信息已隐藏，地图不会恢复校名、校徽或位置。</p>}
      {!hidden && <p className="sailing-route-count" role="status">{tf('共 {0} 所院校 · {1}', [routes.length, tr(mode === 'offers' ? '绿色为真实已录取路线' : '蓝色为全部计划路线')])}</p>}
      <div className="sailing-workspace"><div ref={stage} className="sailing-map-stage">
        <div className="sailing-view-controls" role="group" aria-label="地图视图"><button className="button small" data-view="overview" aria-pressed={view === 'overview'} onClick={() => setView('overview')}>路线总览</button><button className="button small" data-view="globe" aria-pressed={view === 'globe'} onClick={() => setView('globe')}>3D地球</button>{selected && <button className="text-button" onClick={() => { setSelectedId(null); setFocus(null) }}>显示全部路线</button>}</div>
        {view === 'overview' ? <SailingOverview origin={origin} routes={routes} color={SAILING_COLORS[mode]} selected={selected?.id ?? null} onSelect={id => select(id)} /> : <>
          <SailingGlobe origin={origin} routes={routes} color={SAILING_COLORS[mode]} animate={animate} focus={selected ? focus : null} selected={selected?.id ?? null} onSelect={id => select(id)} />
          <button className="button small sailing-animation" aria-pressed={animate} onClick={() => setAnimate(value => !value)}>{animate ? '关闭路线动画' : '开启路线动画'}</button>
          <p className="field-hint">拖动旋转，滚轮或双指缩放；聚焦地图后可用方向键、加减号和Home。箭头从出发地指向院校，减少动态时显示静态路线。</p>
          <p className="field-hint">路线动画只播放一遍；停止操作后地球不持续绘制。可随时返回总览查看另一侧院校。</p>
        </>}
        {selected && <div className="sailing-selection" aria-live="polite"><strong data-verbatim>{routes.indexOf(selected) + 1}. {selected.school}</strong><span data-verbatim>{selected.location.place} · {Math.round(sailingDistance(origin, selected.location)).toLocaleString(locale)} km</span></div>}
      </div>
      {!hidden && routes.length > 0 && <aside className="sailing-destinations"><label>搜索目的院校<input type="search" aria-label="搜索目的院校" maxLength={100} value={query} onChange={event => setQuery(event.target.value)} /></label><p className="field-hint">点击院校，在地图中突出这条路线。</p><ul className="sailing-route-list">{filtered.map(route => { const branding = universityBrandingById(route.id); return <li key={route.id} data-route-id={route.id} className={selected?.id === route.id ? 'is-selected' : ''}><button className="sailing-route-focus" aria-pressed={selected?.id === route.id} onClick={() => select(route.id, true)}><b className="sailing-route-number" data-verbatim>{routes.indexOf(route) + 1}</b>{branding && <UniversityMark key={branding.path} branding={branding} />}<span><strong data-verbatim>{route.school}</strong><small data-verbatim>{route.location.place} · {Math.round(sailingDistance(origin, route.location)).toLocaleString(locale)} km</small></span><span aria-hidden="true" style={{ color: SAILING_COLORS[mode] }}>↗</span></button>{route.location.granularity === 'city' && <small className="field-hint">城市参考点，非精确校园定位</small>}<a href={route.location.source} target="_blank" rel="noreferrer">位置来源</a></li> })}</ul>{!filtered.length && <p role="status">没有匹配的目的院校。</p>}</aside>}
      </div>
      {!hidden && !routes.length && <p role="status">{mode === 'offers' ? <>{tr('当前没有可定位的已录取院校；可以切换到全部计划。')} <button className="button small" onClick={() => changeMode('plans')}>查看全部计划</button></> : tr('当前没有可定位的计划院校。')}</p>}
      {!hidden && routeSet.unavailable.length > 0 && <details className="sailing-unavailable"><summary>{tf('有 {0} 所院校尚不能准确定位', [routeSet.unavailable.length])}</summary><p>自填院校未匹配、坐标缺失或系统无单一校区时不猜位置、不借母校；这些学校仍保留在申请清单。</p><ul>{routeSet.unavailable.map(name => <li key={name} data-verbatim>{schoolDisplay(name, data.schools, locale)}</li>)}</ul></details>}
    </>}
    <p className="field-hint sailing-attribution">{tr('陆地：Natural Earth（公有领域）；城市：GeoNames（CC BY 4.0）；院校坐标为静态参考，不代表实际航线、交通或导航。')} <a href="/sailing/ATTRIBUTION.md" target="_blank" rel="noreferrer">地图数据来源与许可</a></p>
  </div><div className="modal-footer"><span /><button className="button" onClick={onClose}>关闭</button></div></Localized></Modal>
}
