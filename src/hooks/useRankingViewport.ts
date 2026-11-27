import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { clampZoom } from '../lib/rankingCanvas'

/** Zoom only the board's contents, keeping the point under the cursor stationary where scroll bounds allow. */
export function useRankingZoom(canvas: RefObject<HTMLDivElement | null>, stage: RefObject<HTMLDivElement | null>, locked: boolean) {
  const value = useRef(1), [percent, setPercent] = useState(100), blocked = useRef(locked)
  blocked.current = locked
  const apply = useCallback((requested: number, pointer?: { x: number; y: number }) => {
    const el = canvas.current, body = stage.current, previous = value.current, next = clampZoom(requested)
    if (!el || !body || blocked.current || next === previous) return
    const r = el.getBoundingClientRect(), old = body.getBoundingClientRect()
    const x = pointer?.x ?? r.left + el.clientWidth / 2, y = pointer?.y ?? r.top + el.clientHeight / 2
    const u = (x - old.left) / previous, v = (y - old.top) / previous
    value.current = next; body.style.zoom = String(next)
    const now = body.getBoundingClientRect()
    el.scrollBy({ left: now.left + u * next - x, top: now.top + v * next - y, behavior: 'instant' })
    setPercent(Math.round(next * 100))
  }, [canvas, stage])
  useLayoutEffect(() => {
    const el = canvas.current!, body = stage.current!
    function size() { body.style.setProperty('--rank-base-width', `${Math.max(1, el.clientWidth - 6)}px`) }
    size(); const observer = new ResizeObserver(size); observer.observe(el)
    return () => observer.disconnect()
  }, [canvas, stage])
  useEffect(() => {
    const el = canvas.current!
    let frame = 0, delta = 0, x = 0, y = 0
    function wheel(e: WheelEvent) {
      // Plain wheel events keep their native scroll; intercept Ctrl+wheel only inside the canvas.
      if (!e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.cancelable) return
      e.preventDefault()
      if (blocked.current) return
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1)
      delta += Math.max(-180, Math.min(180, dy)); x = e.clientX; y = e.clientY
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; apply(value.current * Math.exp(-delta * .0018), { x, y }); delta = 0 })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => { el.removeEventListener('wheel', wheel); cancelAnimationFrame(frame) }
  }, [canvas, apply])
  return { percent, smaller: () => apply(Math.round(value.current * 100) / 100 - .1), larger: () => apply(Math.round(value.current * 100) / 100 + .1), reset: () => apply(1) }
}

/** A viewport-filling workspace also works where native fullscreen is unavailable or declined. */
export function useRankingFullscreen(root: RefObject<HTMLDivElement | null>) {
  const [full, setFull] = useState(false), wanted = useRef(false), native = useRef(false), toggle = useRef<HTMLButtonElement>(null)
  const exit = useCallback(() => {
    wanted.current = false; setFull(false)
    if (document.fullscreenElement === root.current && root.current) void document.exitFullscreen().catch(() => {})
    toggle.current?.focus({ preventScroll: true })
  }, [root])
  function enter() {
    const el = root.current; if (!el) return
    wanted.current = true; setFull(true)
    if (!document.fullscreenElement && document.fullscreenEnabled && el.requestFullscreen) {
      void el.requestFullscreen().catch(() => { /* Keep the in-page fullscreen layout. */ })
    }
  }
  useEffect(() => {
    const el = root.current
    function changed() {
      if (document.fullscreenElement === el && el) { native.current = true; if (!wanted.current) void document.exitFullscreen().catch(() => {}) }
      else if (native.current) { native.current = false; wanted.current = false; setFull(false); toggle.current?.focus({ preventScroll: true }) }
    }
    document.addEventListener('fullscreenchange', changed)
    return () => { document.removeEventListener('fullscreenchange', changed); wanted.current = false; if (el && document.fullscreenElement === el) void document.exitFullscreen().catch(() => {}) }
  }, [root])
  return { full, enter, exit, toggle }
}
