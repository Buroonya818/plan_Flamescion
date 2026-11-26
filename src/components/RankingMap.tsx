import { useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import type { RankingLink, RankingNode } from '../types'
import { Localized, tf } from '../lib/i18n'

interface TreeProps { childrenByParent: Map<string | null, RankingNode[]>; frames: Map<string, string[]>; parent: string | null; render: (id: string) => ReactNode; context: (id: string, e: MouseEvent) => void }
function Branches(props: TreeProps) {
  const { childrenByParent, frames, parent, render, context } = props, children = childrenByParent.get(parent)
  if (!children?.length) return null
  return <ul className="rank-branches">{children.map(n => {
    const group = frames.get(n.id)
    if (group && group[0] !== n.id) return null
    return <li key={n.id} data-branch-parent={parent ?? ''} className={group ? 'rank-group-item' : undefined} style={group ? { '--group-offset': `calc(${(group.length - 1) / 2} * (var(--node-width) + 6px))` } as CSSProperties : undefined}>
      {group ? <div className="rank-composite" data-rank-frame={n.id} onContextMenu={e => context(n.id, e)}><small>{tf('组合 · {0}', [group.length])}</small><div>{group.map(id => <Localized key={id}>{render(id)}</Localized>)}</div></div> : <Localized>{render(n.id)}</Localized>}
      <Branches {...props} parent={n.id} />
    </li>
  })}</ul>
}
interface Line { a: string; b: string; d: string; x: number; y: number; endX: number; endY: number }
/** The SVG and cards share the same zoomed coordinate system. Track only linked endpoints and finite layout animations. */
function Associations({ links, layout, frames }: { links: RankingLink[]; layout: unknown; frames: Map<string, string[]> }) {
  const svg = useRef<SVGSVGElement>(null)
  const [lines, setLines] = useState<Line[]>([])
  useLayoutEffect(() => {
    // Child layout effects run before an outer component’s host ref is attached on load.
    const el = svg.current!.parentElement!; let frame = 0
    const nodes = new Map(Array.from(el.querySelectorAll<HTMLElement>('[data-rank-card]'), n => [n.dataset.rankCard!, n]))
    const endpoints = new Set(links.flat()), observer = new ResizeObserver(schedule)
    function draw() {
      frame = 0
      const origin = el.getBoundingClientRect(), scale = origin.width / (el.offsetWidth || 1), rects = new Map<string, DOMRect>()
      if (!scale) return
      let moving = false
      for (const id of endpoints) { const node = nodes.get(id); if (node) { rects.set(id, node.getBoundingClientRect()); moving ||= node.getAnimations().some(anim => anim.playState === 'running') } }
      const next: Line[] = []
      for (const [a,b] of links) {
        const r = rects.get(a), s = rects.get(b); if (!r || !s) continue
        // Route between rows instead of through neighbouring cards. Distant rows use an outside rail.
        const row = Math.abs(r.top - s.top) < 4 * scale, down = r.top < s.top
        const x = (r.left + r.width / 2 - origin.left) / scale, endX = (s.left + s.width / 2 - origin.left) / scale
        const y = ((row || !down ? r.top : r.bottom) - origin.top) / scale, endY = ((row || down ? s.top : s.bottom) - origin.top) / scale
        const lane = next.length % 4, middle = (y + endY) / 2 + lane * 1.5, arch = Math.max(2, Math.min(y,endY) - 21 - lane * 2)
        const rail = (x + endX) / 2 < el.offsetWidth / 2 ? 3 + lane * 2 : el.offsetWidth - 3 - lane * 2
        const step = down ? 9 : -9
        const d = row ? `M${x},${y} C${x},${arch} ${endX},${arch} ${endX},${endY}`
          : Math.abs(y - endY) < 70 ? `M${x},${y} V${middle} H${endX} V${endY}`
          : `M${x},${y} V${y+step} H${rail} V${endY-step} H${endX} V${endY}`
        next.push({ a,b,d,x,y,endX,endY })
      }
      setLines(old => old.length === next.length && next.every((p,i) => old[i].a === p.a && old[i].b === p.b && old[i].d === p.d) ? old : next)
      if (moving) schedule()
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(draw) }
    observer.observe(el); for (const id of endpoints) { const n = nodes.get(id); if (n) observer.observe(n) }
    schedule(); return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [links, layout, frames])
  return <svg ref={svg} className="rank-associations" aria-hidden="true">{lines.map(p => <g key={`${p.a}:${p.b}`} data-link-from={p.a} data-link-to={p.b}><path d={p.d} /><circle cx={p.x} cy={p.y} r="2.5" /><circle cx={p.endX} cy={p.endY} r="2.5" /></g>)}</svg>
}
export function RankingMap({ links, ...props }: Omit<TreeProps, 'parent'> & { links?: RankingLink[] }) {
  return <div className={`rank-map${links?.length ? ' has-links' : ''}`}><Branches {...props} parent={null} />{!!links?.length && <Associations links={links} layout={props.childrenByParent} frames={props.frames} />}</div>
}
