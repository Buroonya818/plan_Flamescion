import type { LinkPoint as Point, LinkStyle } from '../types'
import { MAX_LINK_POINTS } from './rankingGraph'

export interface CardRect { x: number; y: number; w: number; h: number }
interface Size { width: number; height: number }
type Cubic = [Point, Point, Point, Point]
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n))
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const relativePoint = ([x,y]: Point, size: Size): Point => [x / size.width, y / size.height].map(n => Math.round(clamp(n, 1) * 1e6) / 1e6) as Point

function port(r: CardRect, [px, py]: Point): Point {
  const x = r.x + r.w / 2, y = r.y + r.h / 2, dx = px - x, dy = py - y
  const norm = Math.max(Math.abs(dx) / (r.w / 2), Math.abs(dy) / (r.h / 2))
  return norm ? [x + dx / norm, y + dy / norm] : [x, r.y]
}
function automatic(a: CardRect, b: CardRect, width: number, lane: number): Point[] {
  const x = a.x + a.w / 2, endX = b.x + b.w / 2
  if (Math.max(a.y,b.y) < Math.min(a.y+a.h,b.y+b.h)) {
    const arch = Math.max(2, Math.min(a.y,b.y) - 15 - lane * 2)
    return [[x,arch], [endX,arch]]
  }
  const down = a.y < b.y, y = down ? a.y + a.h : a.y, endY = down ? b.y : b.y + b.h
  if (Math.abs(y-endY) < 70) return [[x,(y+endY)/2], [endX,(y+endY)/2]]
  const step = down ? 10 : -10, rail = (x + endX) / 2 < width / 2 ? 6 + lane*2 : width-6-lane*2
  return [[x,y+step],[rail,y+step],[rail,endY-step],[endX,endY-step]]
}

/** Interpolate every saved anchor. Short, distance-weighted tangents round automatic lanes
 * without letting a long segment pull a neighbouring, short segment across the map. */
export function rankingCurve(a: CardRect, b: CardRect, size: Size, lane: number, style?: LinkStyle) {
  const saved = style?.points ?? (style?.bend ? [style.bend] : undefined)
  const inner: Point[] = saved ? saved.map(([x,y]) => [x*size.width, y*size.height]) : automatic(a,b,size.width,lane).filter((p,i,all) => !i || distance(p,all[i-1]) > 0.01)
  const start = port(a, inner[0]), end = port(b, inner[inner.length-1]), knots = [start, ...inner, end]
  const handles = knots.map((p,i): Point => {
    const prev = knots[Math.max(i-1,0)], next = knots[Math.min(i+1,knots.length-1)]
    const length = distance(prev,next) || 1, scale = Math.min(i ? distance(prev,p) : Infinity, i+1 < knots.length ? distance(next,p) : Infinity) / (3*length)
    return [(next[0]-prev[0])*scale,(next[1]-prev[1])*scale]
  })
  const segments: Cubic[] = knots.slice(1).map((q,i) => {
    const p = knots[i], h = handles[i], k = handles[i+1]
    return [p, [clamp(p[0]+h[0],size.width),clamp(p[1]+h[1],size.height)], [clamp(q[0]-k[0],size.width),clamp(q[1]-k[1],size.height)], q]
  })
  const d = `M${start}` + segments.map(([,c1,c2,p]) => ` C${c1} ${c2} ${p}`).join('')
  return { start, end, inner, segments, d }
}

function onCubic([a,b,c,d]: Cubic,t: number): Point {
  const u=1-t
  return [0,1].map(i => u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i]) as Point
}
/** Hit-test the rendered cubics, not their chords. Keep earlier anchors when a new stretch is grabbed. */
export function grabCurve(curve: ReturnType<typeof rankingCurve>, cursor: Point, tolerance: number) {
  const points = [...curve.inner]
  const nearest = points.reduce((best,p,i) => distance(p,cursor) < distance(points[best],cursor) ? i : best, 0)
  if (distance(points[nearest],cursor) <= tolerance) return { points, index: nearest }
  let index = 0, best = Infinity, anchor = cursor
  curve.segments.forEach((segment,i) => {
    // Project onto small chords to find the local parameter, then use the actual curve point.
    let prev = segment[0]
    for (let j=1;j<=24;j++) {
      const next = onCubic(segment,j/24), dx=next[0]-prev[0], dy=next[1]-prev[1]
      const t=clamp(((cursor[0]-prev[0])*dx+(cursor[1]-prev[1])*dy)/(dx*dx+dy*dy || 1),1)
      const candidate = onCubic(segment,(j-1+t)/24), dist=distance(candidate,cursor)
      if (dist<best) { best=dist; index=i; anchor=candidate }
      prev=next
    }
  })
  if (points.length === MAX_LINK_POINTS) {
    // Keep storage bounded without snapping the pointer to a distant handle.
    const left = Math.max(0,index-1), right = Math.min(index,points.length-1)
    index = distance(points[left],anchor) <= distance(points[right],anchor) ? left : right
    points[index] = anchor
    return { points, index }
  }
  points.splice(index,0,anchor)
  return { points, index }
}
