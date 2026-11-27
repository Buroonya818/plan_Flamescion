import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent as PointerInput } from 'react'
import { createPortal } from 'react-dom'
import type { LinkColor, LinkStyle, RankingLink } from '../types'
import { LINK_COLORS } from '../lib/rankingGraph'
import { Localized, tf, tr } from '../lib/i18n'
import { Modal } from './Modal'

interface Rect { x: number; y: number; w: number; h: number }
interface Layout { width: number; height: number; rects: Map<string, Rect> }
type Point = [number, number]
export interface AssociationActions { editable: boolean; name: (id: string) => string; onStyle: (a: string, b: string, style: LinkStyle) => void }
const fraction = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 1000000) / 1000000

/** Anchor a manual route to the card boundary facing its bend. Moving a line never moves a card. */
function port(r: Rect, px: number, py: number): Point {
  const x = r.x + r.w / 2, y = r.y + r.h / 2, dx = px - x, dy = py - y
  const norm = Math.max(Math.abs(dx) / (r.w / 2), Math.abs(dy) / (r.h / 2))
  return norm ? [x + dx / norm, y + dy / norm] : [x, r.y]
}
function route(a: Rect, b: Rect, layout: Layout, lane: number, bend?: Point) {
  if (bend) {
    const px = bend[0] * layout.width, py = bend[1] * layout.height, [x,y] = port(a, px, py), [endX,endY] = port(b, px, py)
    return { x, y, endX, endY, d: `M${x},${y} L${px},${py} L${endX},${endY}` }
  }
  // Cards inside a group have a small top inset even when their peers occupy the same row.
  const row = Math.max(a.y, b.y) < Math.min(a.y + a.h, b.y + b.h), down = a.y < b.y
  const x = a.x + a.w / 2, endX = b.x + b.w / 2, y = row || !down ? a.y : a.y + a.h, endY = row || down ? b.y : b.y + b.h
  const middle = (y + endY) / 2 + lane * 1.5, arch = Math.max(2, Math.min(y, endY) - 21 - lane * 2)
  const rail = (x + endX) / 2 < layout.width / 2 ? 3 + lane * 2 : layout.width - 3 - lane * 2, step = down ? 9 : -9
  const d = row ? `M${x},${y} C${x},${arch} ${endX},${arch} ${endX},${endY}` : Math.abs(y - endY) < 70 ? `M${x},${y} V${middle} H${endX} V${endY}` : `M${x},${y} V${y+step} H${rail} V${endY-step} H${endX} V${endY}`
  return { x, y, endX, endY, d }
}

function Edge({ edge: [a, b, style], layout, lane, editable, name, onStyle }: { edge: RankingLink; layout: Layout; lane: number } & AssociationActions) {
  const hit = useRef<SVGPathElement>(null), gesture = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null)
  const [preview, setPreview] = useState<Point>(), [palette, setPalette] = useState(false)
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
  const line = route(r, s, layout, lane, preview ?? style?.bend)
  const title = tf('关联线：{0} ↔ {1}', [name(a), name(b)])
  function point(e: PointerInput<SVGPathElement>): Point {
    const rect = e.currentTarget.ownerSVGElement!.getBoundingClientRect()
    return [fraction((e.clientX - rect.left) / rect.width), fraction((e.clientY - rect.top) / rect.height)]
  }
  function close() { setPalette(false); requestAnimationFrame(() => hit.current?.focus({ preventScroll: true })) }
  const host = hit.current?.closest('.rank-editor')
  return <g data-link-from={a} data-link-to={b} style={{ color: LINK_COLORS[color].stroke }}>
    <path className="rank-link-stroke" d={line.d} /><circle cx={line.x} cy={line.y} r="2.5" /><circle cx={line.endX} cy={line.endY} r="2.5" />
    {editable && <path ref={hit} className="rank-link-hit" d={line.d} role="button" tabIndex={0} aria-label={title} aria-haspopup="dialog"
      onPointerDown={e => { if (e.button !== 0 || !e.isPrimary || gesture.current) return; gesture.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={e => { const g = gesture.current; if (!g || g.id !== e.pointerId || !g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 4) return; g.moved = true; setPreview(point(e)) }}
      onPointerUp={e => { const g = gesture.current; if (!g || e.pointerId !== g.id) return; if (g.moved) onStyle(a, b, { ...style, bend: point(e) }); else setPalette(true); stop() }}
      onPointerCancel={stop} onLostPointerCapture={() => { if (gesture.current) stop() }}
      onClick={e => { if (e.detail === 0) setPalette(true) }}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPalette(true); return }
        if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return
        e.preventDefault(); const mid = e.currentTarget.getPointAtLength(e.currentTarget.getTotalLength() / 2), step = e.shiftKey ? 20 : 5
        const [u,v] = style?.bend ?? [mid.x / layout.width, mid.y / layout.height]
        onStyle(a, b, { ...style, bend: [fraction(u + (e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0) / layout.width), fraction(v + (e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0) / layout.height)] })
      }}><title>{tr('拖动改走向，点击换色；方向键微调。')}</title></path>}
    {editable && palette && host && createPortal(<Modal title="关联线颜色" closeOnBackdrop={false} onClose={close}><Localized><p className="field-hint" data-verbatim>{title}</p><div className="rank-link-palette">{(Object.keys(LINK_COLORS) as LinkColor[]).map(value => <button key={value} className="button small" aria-pressed={color === value} onClick={() => { if (color !== value) onStyle(a, b, { ...style, color: value }); close() }}><i aria-hidden="true" style={{ background: LINK_COLORS[value].stroke }} />{LINK_COLORS[value].label}</button>)}</div>{style?.bend && <div className="modal-footer"><button className="button" onClick={() => { onStyle(a, b, style.color ? { color: style.color } : {}); close() }}>恢复自动走线</button></div>}</Localized></Modal>, host)}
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
      const origin = el.getBoundingClientRect(), scale = origin.width / (el.offsetWidth || 1), rects = new Map<string, Rect>()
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
