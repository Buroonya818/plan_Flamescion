import { sailingArc } from './sailing'
import type { GeoPoint } from './sailing'

/** Equirectangular overview centered on the departure meridian; never hides the far side. */
export function overviewPoint(point: GeoPoint, centerLongitude: number, width = 1000): [number, number] {
  const relative = ((point.longitude - centerLongitude + 180) % 360 + 360) % 360
  return [relative / 360 * width, (90 - point.latitude) / 360 * width]
}
export function overviewRoute(origin: GeoPoint, target: GeoPoint, width = 1000): [number, number][][] {
  const points = sailingArc(origin, target).map(point => {
    const radius = Math.hypot(...point)
    return overviewPoint({ latitude: Math.asin(Math.max(-1, Math.min(1, point[1] / radius))) * 180 / Math.PI, longitude: Math.atan2(-point[2], point[0]) * 180 / Math.PI }, origin.longitude, width)
  })
  const segments: [number, number][][] = [[points[0]]]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i]
    if (Math.abs(b[0] - a[0]) > width / 2) {
      const wrapped = b[0] + (b[0] > a[0] ? -width : width), edge = wrapped < 0 ? 0 : width
      const y = a[1] + (b[1] - a[1]) * (edge - a[0]) / (wrapped - a[0])
      segments.at(-1)!.push([edge, y]); segments.push([[edge === 0 ? width : 0, y], b])
    } else segments.at(-1)!.push(b)
  }
  return segments
}
