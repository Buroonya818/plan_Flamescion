import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { observeMotion } from '../lib/motionVisibility'

/** Only overflowing text moves; keep one complete, selectable copy for assistive tools. */
export function MarqueeText({ text, className = '', focusable = false }: { text: string; className?: string; focusable?: boolean }) {
  const viewport = useRef<HTMLSpanElement>(null), content = useRef<HTMLSpanElement>(null)
  const [metrics, setMetrics] = useState({ overflow: false, distance: 0 })
  useEffect(() => viewport.current ? observeMotion(viewport.current) : undefined, [])
  useEffect(() => {
    const measure = () => {
      const width = content.current?.scrollWidth ?? 0
      const next = { overflow: width > (viewport.current?.clientWidth ?? 0) + 1, distance: width + 24 }
      setMetrics(current => current.overflow === next.overflow && current.distance === next.distance ? current : next)
    }
    const observer = new ResizeObserver(measure)
    if (viewport.current) observer.observe(viewport.current)
    if (content.current) observer.observe(content.current)
    measure()
    return () => observer.disconnect()
  }, [text])
  return <span ref={viewport} data-verbatim className={`marquee ${metrics.overflow ? 'is-overflowing' : ''} ${className}`} title={text} tabIndex={focusable && metrics.overflow ? 0 : undefined} style={{ '--marquee-distance': `${-metrics.distance}px`, '--marquee-duration': `${Math.max(5, metrics.distance / 36)}s` } as CSSProperties}>
    <span className="marquee-track"><span ref={content} className="marquee-text">{text}</span>{metrics.overflow && <span className="marquee-copy" aria-hidden="true">{text}</span>}</span>
  </span>
}
