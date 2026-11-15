import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { GeoPoint, SailingRoute } from '../lib/sailing'
import { overviewPoint, overviewRoute } from '../lib/sailingOverview'
import { Localized, tr } from '../lib/i18n'
import earthTexture from '../assets/sailing-earth.png'

export function SailingOverview({ origin, routes, color, selected, onSelect }: { origin: GeoPoint; routes: readonly SailingRoute[]; color: string; selected: string | null; onSelect: (id: string) => void }) {
  const host = useRef<HTMLDivElement>(null), [width, setWidth] = useState(800), [failed, setFailed] = useState(false), arrow = useId()
  useEffect(() => { const node = host.current; if (!node) return; const observer = new ResizeObserver(() => setWidth(Math.max(node.clientWidth, 240))); observer.observe(node); return () => observer.disconnect() }, [])
  const paths = useMemo(() => routes.map((route, i) => ({ route, number: i + 1, point: overviewPoint(route.location, origin.longitude, width), segments: overviewRoute(origin, route.location, width) })), [routes, origin, width])
  const start = overviewPoint(origin, origin.longitude, width), offset = origin.longitude / 360 * width
  return <Localized><div ref={host} className="sailing-overview" data-route-count={routes.length} data-route-color={color}>
    <svg viewBox={`0 0 ${width} ${width / 2}`} role="img" aria-label={tr('路线总览')}>
      <defs><marker id={arrow} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill={color} /></marker></defs>
      {!failed && [-width, 0, width].map(shift => <image key={shift} href={earthTexture} x={shift - offset} y="0" width={width} height={width / 2} onError={() => setFailed(true)} />)}
      {[...paths].sort((a, b) => Number(a.route.id === selected) - Number(b.route.id === selected)).map(({ route, number, point, segments }) => <g key={route.id} className={`sailing-flat-route${route.id === selected ? ' is-selected' : ''}`} opacity={selected && selected !== route.id ? .18 : 1}>
        {segments.map((segment, i) => { const d = segment.map(([x, y], j) => `${j ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(''); return <g key={i}><path d={d} fill="none" stroke={color} strokeWidth={route.id === selected ? 2.6 : 1.2} markerEnd={i === segments.length - 1 ? `url(#${arrow})` : undefined} /><path className="sailing-route-hit" d={d} fill="none" stroke="transparent" strokeWidth="14" onClick={() => onSelect(route.id)}><title data-verbatim>{route.school}</title></path></g> })}
        <circle cx={point[0]} cy={point[1]} r={selected === route.id ? 6 : 3} fill={color} stroke="white" strokeWidth="1.5" />
        {selected === route.id && <g transform={`translate(${Math.max(13, Math.min(width - 13, point[0]))},${Math.max(14, point[1] - 17)})`}><circle r="11" fill="white" stroke={color} /><text y="4" textAnchor="middle" fontSize="12" fill={color}>{number}</text></g>}
      </g>)}
      <circle cx={start[0]} cy={start[1]} r="5" fill="#a75d24" stroke="white" strokeWidth="2"><title>{tr('出发地')}</title></circle>
    </svg>
    {failed && <p className="field-hint">底图暂不可用，路线和院校列表仍可使用。</p>}
    <div className="sailing-map-legend"><span><i style={{ background: '#a75d24' }} />出发地</span><span><i style={{ background: color }} />目的院校</span></div>
    <p className="field-hint">总览显示全部目的地。选择院校突出路线；距离仅为球面直线参考。</p>
  </div></Localized>
}
