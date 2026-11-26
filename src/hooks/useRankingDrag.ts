import { useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, RefObject } from 'react'
import type { RankingView } from '../types'
import { linearDrop, sameDrop } from '../lib/rankingCanvas'
import type { RankDrop } from '../lib/rankingCanvas'

type Root = RefObject<HTMLDivElement | null>
type Capture = (landing?: { id: string; rect: DOMRect }) => void

/** No hold timer. Keep the original slots for hit-testing and the draft unchanged until a valid drop. */
export function useRankingDrag(root: Root, canvas: Root, view: RankingView, enabled: boolean, capture: Capture, drop: (id: string, at: RankDrop) => void) {
  const ghost = useRef<HTMLDivElement>(null), cancel = useRef<(() => void) | null>(null), suppressClick = useRef(false)
  const [held, setHeld] = useState<string | null>(null), [over, setOver] = useState<RankDrop | null>(null)
  const onDrop = useRef(drop); onDrop.current = drop
  useEffect(() => () => cancel.current?.(), [view, enabled])

  function down(e: ReactPointerEvent<HTMLDivElement>) {
    suppressClick.current = false
    if (!enabled || !e.isPrimary || e.button !== 0 || e.shiftKey || cancel.current) return
    const source = (e.target as Element).closest<HTMLElement>('[data-rank-source]')
    const host = root.current, board = canvas.current, layer = ghost.current
    if (!source || source.matches(':disabled') || !host || !board || !layer) return
    if (e.pointerType === 'touch' && !(e.target as Element).closest('.rank-grip')) return // native swipe/pan on the rest of the card
    const id = source.dataset.rankSource!, pointer = e.pointerId, sx = e.clientX, sy = e.clientY
    let x = sx, y = sy, offsetX = 0, offsetY = 0, active = false, frame = 0, done = false, previous: RankDrop | null = null
    let slots: { id: string; x: number; y: number; w: number; h: number }[] = []
    const listeners = new AbortController(), options = { signal: listeners.signal }
    function lift() {
      active = true; suppressClick.current = true
      const lifted = view === 'map' ? source!.closest<HTMLElement>('.rank-composite') ?? source! : source!
      const r = lifted.getBoundingClientRect(), b = board!.getBoundingClientRect()
      offsetX = sx - r.left; offsetY = sy - r.top
      if (view !== 'map') slots = Array.from(board!.querySelectorAll<HTMLElement>('[data-rank-card]'), el => {
        const rect = el.getBoundingClientRect()
        return { id: el.dataset.rankCard!, x: rect.left - b.left + board!.scrollLeft, y: rect.top - b.top + board!.scrollTop, w: rect.width, h: rect.height }
      })
      // Keep the exact name, emblem and mark. The inert clone is outside the zoomed content and cannot receive drops.
      const copy = lifted.cloneNode(true) as HTMLElement
      for (const part of [copy, ...copy.querySelectorAll<HTMLElement>('[data-rank-card],[data-rank-source]')]) {
        if (part.dataset.rankCard === id) part.dataset.liftedMember = 'true'
        part.removeAttribute('data-rank-card'); part.removeAttribute('data-rank-source'); part.removeAttribute('data-rank-frame'); part.removeAttribute('aria-pressed'); part.removeAttribute('data-marked'); part.classList.remove('is-selected')
      }
      copy.tabIndex = -1; copy.inert = true; copy.style.setProperty('--node-width', getComputedStyle(source!).getPropertyValue('--node-width'));
      layer!.classList.toggle('is-row', !!source!.closest('.rank-list,.rank-inventory'))
      const scale = r.width / Math.max(1, lifted.offsetWidth)
      Object.assign(copy.style, { width: `${r.width / scale}px`, height: `${r.height / scale}px`, transform: `scale(${scale})`, transformOrigin: 'top left' })
      layer!.replaceChildren(copy); layer!.style.width = `${r.width}px`; layer!.style.height = `${r.height}px`; layer!.hidden = false
      host!.setPointerCapture(pointer); setHeld(id)
    }
    function hit(el: Element | null): RankDrop | null {
      if (!el || !host!.contains(el)) return null
      if (el.closest('[data-rank-drawer]')) return { area: 'drawer' }
      if (!board!.contains(el)) return null // toolbar and inspector are not drop zones
      if (view === 'map') {
        const c = el.closest<HTMLElement>('[data-rank-card]'); if (!c) return { area: 'board' }
        const r = c.getBoundingClientRect(); return { area: 'card', id: c.dataset.rankCard!, side: x > r.left + r.width * .65 ? 'peer' : 'child' }
      }
      const r = board!.getBoundingClientRect()
      return linearDrop(slots, x - r.left + board!.scrollLeft, y - r.top + board!.scrollTop, view === 'pyramid')
    }
    function paint() {
      frame = 0; if (done || !active) return
      layer!.style.transform = `translate3d(${x - offsetX}px,${y - offsetY}px,0)`
      const el = document.elementFromPoint(x, y), at = hit(el)
      if (!sameDrop(previous, at)) { if (view !== 'map') capture(); previous = at; setOver(at) }
      const scroll = el?.closest<HTMLElement>('[data-rank-scroll]')
      if (scroll && host!.contains(scroll)) {
        const r = scroll.getBoundingClientRect()
        const speed = (p: number, lo: number, hi: number) => p < lo + 35 ? -Math.ceil((lo + 35 - p) / 3) : p > hi - 35 ? Math.ceil((p - hi + 35) / 3) : 0
        const left = scroll.scrollLeft, top = scroll.scrollTop
        scroll.scrollBy(speed(x, r.left, r.right), speed(y, r.top, r.bottom))
        if (left !== scroll.scrollLeft || top !== scroll.scrollTop) frame = requestAnimationFrame(paint)
      }
    }
    function finish(at: RankDrop | null) {
      if (done) return
      done = true; listeners.abort(); cancelAnimationFrame(frame); cancel.current = null
      if (active) {
        capture({ id, rect: (layer!.querySelector('[data-lifted-member]') ?? layer!).getBoundingClientRect() }); layer!.hidden = true; layer!.replaceChildren()
        if (host!.hasPointerCapture(pointer)) host!.releasePointerCapture(pointer)
        setHeld(null); setOver(null); if (at) onDrop.current(id, at)
      }
    }
    function move(event: PointerEvent) {
      if (event.pointerId !== pointer) return
      x = event.clientX; y = event.clientY
      if (!active) { if (Math.hypot(x - sx, y - sy) < 3) return; lift() }
      if (!frame) frame = requestAnimationFrame(paint)
    }
    cancel.current = () => finish(null)
    window.addEventListener('pointermove', move, options)
    window.addEventListener('pointerup', event => { if (event.pointerId === pointer) { x = event.clientX; y = event.clientY; finish(active ? hit(document.elementFromPoint(x, y)) : null) } }, options)
    window.addEventListener('pointercancel', event => { if (event.pointerId === pointer) finish(null) }, options)
    host.addEventListener('lostpointercapture', event => { if (event.target === host && event.pointerId === pointer) finish(null) }, options)
    window.addEventListener('blur', () => finish(null), options); window.addEventListener('resize', () => finish(null), options)
    window.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); event.stopImmediatePropagation(); finish(null) } }, { ...options, capture: true })
  }
  return { held, over, ghost, cancel: () => cancel.current?.(), events: { onPointerDown: down,
    onClickCapture: (e: ReactMouseEvent) => { if (suppressClick.current && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false } },
    onContextMenu: (e: ReactMouseEvent) => { if (cancel.current) e.preventDefault() },
  } }
}
