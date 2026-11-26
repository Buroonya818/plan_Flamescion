import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'

type Point = { x: number; y: number }
/** FLIP only when the slot changes. Measure relative to the scroller, not the centred dialog. */
export function useRankingMotion(canvas: RefObject<HTMLDivElement | null>) {
  const before = useRef<Map<string, Point> | null>(null), animations = useRef<Animation[]>([])
  const capture = useCallback((landing?: { id: string; rect: DOMRect }) => {
    const el = canvas.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const base = el.getBoundingClientRect(), x = el.scrollLeft - base.left, y = el.scrollTop - base.top
    const rects = new Map<string, Point>()
    for (const card of el.querySelectorAll<HTMLElement>('[data-rank-card]')) { const r = card.getBoundingClientRect(); rects.set(card.dataset.rankCard!, { x: r.left + x, y: r.top + y }) }
    if (landing) rects.set(landing.id, { x: landing.rect.left + x, y: landing.rect.top + y })
    before.current = rects
  }, [canvas])
  useLayoutEffect(() => {
    const el = canvas.current, rects = before.current
    if (!el || !rects) return
    before.current = null
    animations.current.forEach(a => a.cancel()); animations.current = []
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const base = el.getBoundingClientRect(), x = el.scrollLeft - base.left, y = el.scrollTop - base.top
    const scale = Number(el.querySelector<HTMLElement>('.rank-stage')?.style.zoom) || 1
    const changes: [HTMLElement, number, number][] = []
    for (const card of el.querySelectorAll<HTMLElement>('[data-rank-card]')) {
      const was = rects.get(card.dataset.rankCard!)
      if (!was || card.hasAttribute('data-placeholder')) continue
      const r = card.getBoundingClientRect(), dx = (was.x - r.left - x) / scale, dy = (was.y - r.top - y) / scale
      if (Math.abs(dx) + Math.abs(dy) > 1) changes.push([card, dx, dy])
    }
    animations.current = changes.map(([card, dx, dy]) => card.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration: 165, easing: 'cubic-bezier(.2,.75,.2,1)' }))
  })
  useEffect(() => () => { animations.current.forEach(a => a.cancel()); before.current = null }, [])
  return capture
}
