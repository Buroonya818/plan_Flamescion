import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import type { RankingView } from '../types'

export type RankDrop = { area: 'board' | 'drawer' } | { area: 'card'; id: string; side: 'before' | 'after' | 'child' | 'peer' }
interface Gesture { id: string; source: HTMLElement; pointer: number; x: number; y: number; startX: number; startY: number; active: boolean; timer: number; frame: number }

/** Touch grips reserve just their hit area for dragging; the rest of each card still allows native scrolling. */
export function useRankingDrag(view: RankingView, disabled: boolean, drop: (id: string, target: RankDrop) => void) {
  const root = useRef<HTMLDivElement>(null), ghost = useRef<HTMLDivElement>(null), gesture = useRef<Gesture | null>(null)
  const [held, setHeld] = useState<string | null>(null), [over, setOver] = useState<RankDrop | null>(null)
  const suppress = useRef(false), latestDrop = useRef(drop)
  latestDrop.current = drop
  function end() {
    const g = gesture.current
    if (!g) return
    gesture.current = null
    window.clearTimeout(g.timer); cancelAnimationFrame(g.frame)
    if (g.source.hasPointerCapture(g.pointer)) g.source.releasePointerCapture(g.pointer)
    setHeld(null); setOver(null)
  }
  function hit(x: number, y: number): RankDrop | null {
    const el = document.elementFromPoint(x, y)
    if (!el || !root.current?.contains(el)) return null
    if (el.closest('[data-rank-drawer]')) return { area: 'drawer' }
    if (!el.closest('[data-rank-board]')) return null
    const card = el.closest<HTMLElement>('[data-rank-card]')
    if (!card) return { area: 'board' }
    const r = card.getBoundingClientRect(), right = (x - r.left) / r.width
    const side = view === 'map' ? right > .65 ? 'peer' : 'child' : (view === 'list' ? y > r.top + r.height / 2 : right > .5) ? 'after' : 'before'
    return { area: 'card', id: card.dataset.rankCard!, side }
  }
  function paint(g: Gesture) {
    if (gesture.current !== g || !g.active) return
    const { x, y } = g
    if (ghost.current) { ghost.current.style.left = `${Math.max(0, Math.min(x + 12, innerWidth - ghost.current.offsetWidth - 4))}px`; ghost.current.style.top = `${Math.min(y + 12, innerHeight - ghost.current.offsetHeight - 4)}px` }
    const target = hit(x, y)
    setOver(prev => prev?.area === target?.area && (prev?.area !== 'card' || target?.area === 'card' && prev.id === target.id && prev.side === target.side) ? prev : target)
    const scroller = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-rank-scroll]')
    if (scroller && root.current?.contains(scroller)) {
      const r = scroller.getBoundingClientRect(), step = (p: number, start: number, end: number) => p < start + 28 ? -8 : p > end - 28 ? 8 : 0
      scroller.scrollBy(step(x, r.left, r.right), step(y, r.top, r.bottom))
    }
    g.frame = requestAnimationFrame(() => paint(g))
  }
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (gesture.current && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end() } }
    window.addEventListener('keydown', escape, true); window.addEventListener('blur', end)
    return () => { window.removeEventListener('keydown', escape, true); window.removeEventListener('blur', end); end() }
  }, [view, disabled])
  function down(e: ReactPointerEvent<HTMLDivElement>) {
    if (disabled || !e.isPrimary || e.button !== 0 || gesture.current) return
    suppress.current = false
    const source = (e.target as HTMLElement).closest<HTMLElement>('[data-rank-source]')
    if (!source || source.matches(':disabled')) return
    const g: Gesture = { id: source.dataset.rankSource!, source, pointer: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, active: false, timer: 0, frame: 0 }
    gesture.current = g
    // Capture on the original button while pending so quick clicks still target it.
    source.setPointerCapture(e.pointerId)
    g.timer = window.setTimeout(() => {
      if (gesture.current !== g) return
      g.active = true; suppress.current = true; setHeld(g.id); paint(g)
    }, 320)
  }
  function move(e: ReactPointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    g.x = e.clientX; g.y = e.clientY
    if (!g.active && Math.hypot(g.x - g.startX, g.y - g.startY) > 9) { suppress.current = true; end() }
  }
  function up(e: ReactPointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!g || g.pointer !== e.pointerId) return
    const target = g.active && !disabled ? hit(e.clientX, e.clientY) : null
    end(); if (target) latestDrop.current(g.id, target)
  }
  return { root, ghost, held, over, events: { onPointerDown: down, onPointerMove: move, onPointerUp: up,
    onLostPointerCapture: (e: ReactPointerEvent<HTMLDivElement>) => { if (gesture.current?.pointer === e.pointerId) end() },
    onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => { if (gesture.current?.pointer === e.pointerId) end() },
    onClickCapture: (e: React.MouseEvent) => { if (suppress.current && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); suppress.current = false } },
    onContextMenu: (e: React.MouseEvent) => { if (gesture.current) e.preventDefault() },
  } }
}
