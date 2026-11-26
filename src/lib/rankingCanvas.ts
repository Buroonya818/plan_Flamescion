export const MIN_ZOOM = .5, MAX_ZOOM = 2
export const clampZoom = (n: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, n))
export type RankDrop = { area: 'board' | 'drawer' } | { area: 'card'; id: string; side: 'before' | 'after' | 'child' | 'peer' }
export interface RankSlot { id: string; x: number; y: number; w: number; h: number }
const distance = (p: number, a: number, b: number) => Math.max(a - p, 0, p - b)

/** Use the unshifted slots throughout a gesture; animated neighbours must not move their own hit targets. */
export function linearDrop(slots: readonly RankSlot[], x: number, y: number, pyramid: boolean): RankDrop {
  const last = slots.at(-1)
  if (!last || y > last.y + last.h + 4) return { area: 'board' }
  let best = slots[0], dy = Infinity, dx = Infinity
  for (const slot of slots) {
    const v = distance(y, slot.y, slot.y + slot.h), h = pyramid ? distance(x, slot.x, slot.x + slot.w) : 0
    if (v < dy || v === dy && h < dx) { best = slot; dy = v; dx = h }
  }
  const after = pyramid ? x >= best.x + best.w / 2 : y >= best.y + best.h / 2
  return { area: 'card', id: best.id, side: after ? 'after' : 'before' }
}
export function sameDrop(a: RankDrop | null, b: RankDrop | null) {
  return a?.area === b?.area && (a?.area !== 'card' || b?.area === 'card' && a.id === b.id && a.side === b.side)
}
