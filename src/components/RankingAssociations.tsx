import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as PointerInput } from 'react'
import { createPortal } from 'react-dom'
import { grabCurve, rankingCurve, relativePoint, type CardRect } from '../lib/rankingCurve'
import type { LinkColor, LinkPoint as Point, LinkStyle, RankingLink } from '../types'
import { LINK_COLORS } from '../lib/rankingGraph'
import { Localized, tf, tr } from '../lib/i18n'
import { Modal } from './Modal'

interface Layout { width: number; height: number; rects: Map<string, CardRect> }
export interface AssociationActions { editable: boolean; name: (id: string) => string; onStyle: (a: string, b: string, style: LinkStyle) => void }
interface Grip { id: number; x: number; y: number; start: Point; points: Point[]; index: number; moved: boolean }
function Edge({ edge: [a, b, style], layout, lane, editable, name, onStyle }: { edge: RankingLink; layout: Layout; lane: number } & AssociationActions) {
  const hit = useRef<SVGPathElement>(null), gesture = useRef<Grip | null>(null)
  const [preview, setPreview] = useState<Point[]>(), [palette, setPalette] = useState(false)
  const [keyIndex, setKeyIndex] = useState<number | null>(null)
  const color = style?.color ?? 'purple'
  function stop() {
    const g = gesture.current; gesture.current = null
    if (g && hit.current?.hasPointerCapture(g.id)) hit.current.releasePointerCapture(g.id)
    setPreview(undefined)
  }
  useEffect(() => {
    if (!editable) { stop(); setPalette(false) }
  }, [editable])
  // One listener pair only during an active gesture, not one global listener per association.
  const dragging = preview !== undefined
  useEffect(() => {
    if (!dragging) return
    function cancel() { stop() }
    function escape(e: KeyboardEvent) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); cancel() } }
    window.addEventListener('keydown', escape, true); window.addEventListener('blur', cancel)
    return () => { window.removeEventListener('keydown', escape, true); window.removeEventListener('blur', cancel) }
  }, [dragging])
  const r = layout.rects.get(a), s = layout.rects.get(b); if (!r || !s) return null
  const line = rankingCurve(r, s, layout, lane, preview ? { points: preview } : style)
  const title = tf('关联线：{0} ↔ {1}', [name(a), name(b)])
  function point(e: PointerInput<SVGPathElement>): Point {
    const rect = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
    return [(e.clientX - rect.left) * layout.width / rect.width, (e.clientY - rect.top) * layout.height / rect.height]
  }
  function moved(g: Grip, p: Point) {
    return g.points.map((v,i) => relativePoint(i === g.index ? [v[0]+p[0]-g.start[0],v[1]+p[1]-g.start[1]] : v,layout))
  }
  function commit(points: Point[]) { onStyle(a,b,{ ...(style?.color ? { color: style.color } : {}), points }) }
  function close() { setPalette(false); requestAnimationFrame(() => hit.current?.focus({ preventScroll: true })) }
  const host = hit.current?.closest('.rank-editor')
  return <g data-link-from={a} data-link-to={b} style={{ color: LINK_COLORS[color].stroke }}>
    <path className="rank-link-stroke" d={line.d} /><circle cx={line.start[0]} cy={line.start[1]} r="2.5" /><circle cx={line.end[0]} cy={line.end[1]} r="2.5" />
    {editable && <path ref={hit} className="rank-link-hit" d={line.d} role="button" tabIndex={0} aria-label={title} aria-haspopup="dialog"
      onPointerDown={e => { if (e.button !== 0 || !e.isPrimary || gesture.current) return; const start = point(e), scale = layout.width / e.currentTarget.ownerSVGElement!.getBoundingClientRect().width; gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, start, ...grabCurve(line,start,8*scale) }; setKeyIndex(null); e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={e => { const g = gesture.current; if (!g || g.id !== e.pointerId || !g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 4) return; g.moved = true; setPreview(moved(g,point(e))) }}
      onPointerUp={e => { const g = gesture.current; if (!g || e.pointerId !== g.id) return; if (g.moved) commit(moved(g,point(e))); else setPalette(true); stop() }}
      onPointerCancel={stop} onLostPointerCapture={() => { if (gesture.current) stop() }}
      onClick={e => { if (e.detail === 0) setPalette(true) }}
      onBlur={() => setKeyIndex(null)} onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPalette(true); return }
        const index = Math.min(keyIndex ?? Math.floor(line.inner.length / 2), line.inner.length-1)
        if (e.key === '[' || e.key === ']') { e.preventDefault(); setKeyIndex((index + (e.key === '[' ? -1 : 1) + line.inner.length) % line.inner.length); return }
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return
        e.preventDefault(); const step = e.shiftKey ? 20 : 5
        setKeyIndex(index); commit(line.inner.map(([x,y],i) => relativePoint(i === index ? [x+(e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0), y+(e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0)] : [x,y], layout)))
      }}><title>{tr('拖动曲线任意位置，点击换色；方括号切换调节点，方向键微调。')}</title></path>}
    {editable && keyIndex !== null && line.inner[keyIndex] && <circle pointerEvents="none" cx={line.inner[keyIndex][0]} cy={line.inner[keyIndex][1]} r="4" />}
    {editable && palette && host && createPortal(<Modal title="关联线颜色" closeOnBackdrop={false} onClose={close}><Localized><p className="field-hint" data-verbatim>{title}</p><div className="rank-link-palette">{(Object.keys(LINK_COLORS) as LinkColor[]).map(value => <button key={value} className="button small" aria-pressed={color === value} onClick={() => { if (color !== value) onStyle(a, b, { ...style, color: value }); close() }}><i aria-hidden="true" style={{ background: LINK_COLORS[value].stroke }} />{LINK_COLORS[value].label}</button>)}</div>{(style?.points || style?.bend) && <div className="modal-footer"><button className="button" onClick={() => { onStyle(a, b, style.color ? { color: style.color } : {}); close() }}>恢复自动走线</button></div>}</Localized></Modal>, host)}
  </g>
}

/** Measure only linked endpoints; SVG and cards share one unzoomed coordinate space. */
export function RankingAssociations({ links, tree, frames, ...actions }: { links: RankingLink[]; tree: unknown; frames: unknown } & AssociationActions) {
  const svg = useRef<SVGSVGElement>(null), [layout, setLayout] = useState<Layout | null>(null)
  useLayoutEffect(() => {
    const el = svg.current!.parentElement!, nodes = new Map(Array.from(el.querySelectorAll<HTMLElement>('[data-rank-card]'), n => [n.dataset.rankCard!, n]))
    const endpoints = new Set(links.flatMap(([a,b]) => [a,b])), observer = new ResizeObserver(schedule)
    let frame = 0
    function draw() {
      frame = 0
      const origin = el.getBoundingClientRect(), scale = origin.width / (el.offsetWidth || 1), rects = new Map<string, CardRect>()
      if (!scale) return
      let moving = false
      for (const id of endpoints) { const node = nodes.get(id); if (!node) continue
        const r = node.getBoundingClientRect(); rects.set(id, { x: (r.left - origin.left) / scale, y: (r.top - origin.top) / scale, w: r.width / scale, h: r.height / scale }); moving ||= node.getAnimations().some(anim => anim.playState === 'running')
      }
      setLayout({ width: origin.width / scale, height: origin.height / scale, rects }); if (moving) schedule()
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw) }
    observer.observe(el); for (const id of endpoints) { const n = nodes.get(id); if (n) observer.observe(n) }
    schedule(); return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [links, tree, frames])
  return <svg ref={svg} className="rank-associations" aria-hidden={!actions.editable || undefined}>{layout && links.map((edge, i) => <Edge key={JSON.stringify([edge[0], edge[1]])} edge={edge} layout={layout} lane={i % 4} {...actions} />)}</svg>
}
