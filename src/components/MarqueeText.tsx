import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

/** Only overflowing text moves; keep one complete, selectable copy for assistive tools. */
export function MarqueeText({ text, className = '', focusable = false }: { text: string; className?: string; focusable?: boolean }) {
  const viewport = useRef<HTMLSpanElement>(null), content = useRef<HTMLSpanElement>(null)
  const [distance, setDistance] = useState(0)
  useEffect(() => {
    const measure = () => setDistance(Math.max(0, (content.current?.scrollWidth ?? 0) - (viewport.current?.clientWidth ?? 0)))
    const observer = new ResizeObserver(measure)
    if (viewport.current) observer.observe(viewport.current)
    if (content.current) observer.observe(content.current)
    measure()
    return () => observer.disconnect()
  }, [text])
  return <span ref={viewport} data-verbatim className={`marquee ${distance > 1 ? 'is-overflowing' : ''} ${className}`} title={text} tabIndex={focusable && distance > 1 ? 0 : undefined} style={{ '--marquee-distance': `${-distance}px`, '--marquee-duration': `${Math.max(5, distance / 36 + 3)}s` } as CSSProperties}>
    <span ref={content} className="marquee-text">{text}</span>
  </span>
}
