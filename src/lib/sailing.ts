import type { AppData, SchoolInfo } from '../types'
import type { University } from './universities'

export type SailingMode = 'offers' | 'plans'
export interface GeoPoint { latitude: number; longitude: number }
export interface UniversityLocation extends GeoPoint { id: string; place: string; source: string; granularity?: 'reference' | 'campus' | 'city' }
export interface SailingRoute { id: string; school: string; location: UniversityLocation; programs: number }
export const SAILING_ORIGIN_KEY = 'flamescion.sailing.origin.v1'
export const SAILING_COLORS = { offers: '#16834a', plans: '#2772d8' } as const

export function validGeoPoint(value: GeoPoint): boolean {
  return Number.isFinite(value.latitude) && Math.abs(value.latitude) <= 90 && Number.isFinite(value.longitude) && Math.abs(value.longitude) <= 180
}

/** One explicit institution, or one unique exact declared name; never a similar abbreviation or parent campus. */
export function sailingUniversity(name: string, schools: readonly SchoolInfo[] | undefined, catalog: readonly University[]): University | undefined {
  if (!name.trim() || name === '—') return
  const explicit = schools?.find(school => school.name === name)?.knowledgeId
  if (explicit !== undefined) return catalog.find(university => university.id === explicit)
  const matches = catalog.filter(u => u.nameEn === name || Object.values(u.names).includes(name) || u.aliases.includes(name))
  return matches.length === 1 ? matches[0] : undefined
}

/** The caller supplies the already projected archive, never the underlying full account data. */
export function sailingRoutes(data: Pick<AppData, 'programs' | 'schools'>, mode: SailingMode, catalog: readonly University[] | ((name: string, schools?: readonly SchoolInfo[]) => string | undefined), locations: readonly UniversityLocation[], hiddenSchool = false): { routes: SailingRoute[]; unavailable: string[] } {
  if (hiddenSchool) return { routes: [], unavailable: [] }
  const routes = new Map<string, SailingRoute>(), unavailable = new Set<string>()
  for (const program of data.programs) {
    if (mode === 'offers' && program.stages.admission.status !== 'Offer') continue
    if (!program.school.trim() || program.school === '—') continue
    const id = typeof catalog === 'function' ? catalog(program.school, data.schools) : sailingUniversity(program.school, data.schools, catalog)?.id
    const location = id && locations.find(location => location.id === id && validGeoPoint(location))
    if (!id || !location) { unavailable.add(program.school); continue }
    const existing = routes.get(id)
    if (existing) existing.programs++
    else routes.set(id, { id, school: program.school, location, programs: 1 })
  }
  return { routes: [...routes.values()], unavailable: [...unavailable] }
}

const originKey = (scope: string) => scope === 'local' ? SAILING_ORIGIN_KEY : `${SAILING_ORIGIN_KEY}:${scope}`
export function readSailingOrigin(storage: Pick<Storage, 'getItem'>, cityIds: ReadonlySet<string>, scope: string | null = 'local'): string | null {
  if (scope === null) return null
  try {
    const raw = storage.getItem(originKey(scope))
    if (!raw || raw.length > 128) return null
    const value = JSON.parse(raw)
    return value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 2 && value.version === 1 && typeof value.cityId === 'string' && cityIds.has(value.cityId) ? value.cityId : null
  } catch { return null }
}
export function rememberSailingOrigin(storage: Pick<Storage, 'setItem'>, cityId: string, cityIds: ReadonlySet<string>, scope: string | null = 'local'): boolean {
  if (scope === null || !cityIds.has(cityId)) return false
  try { storage.setItem(originKey(scope), JSON.stringify({ version: 1, cityId })); return true } catch { return false }
}

export type GlobePoint = readonly [number, number, number]
const dot = (a: GlobePoint, b: GlobePoint) => a.reduce((sum, value, i) => sum + value * b[i], 0)
const cross = (a: GlobePoint, b: GlobePoint): GlobePoint => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const normalize = (a: GlobePoint): GlobePoint => { const length = Math.hypot(...a); return a.map(value => value / length) as unknown as GlobePoint }
export function globePoint(point: GeoPoint, radius = 1): GlobePoint {
  if (!validGeoPoint(point) || !Number.isFinite(radius) || radius <= 0) throw new Error('Invalid globe coordinate')
  const latitude = point.latitude * Math.PI / 180, longitude = point.longitude * Math.PI / 180
  return [radius * Math.cos(latitude) * Math.cos(longitude), radius * Math.sin(latitude), -radius * Math.cos(latitude) * Math.sin(longitude)]
}
export function sailingDistance(origin: GeoPoint, target: GeoPoint): number {
  return Math.acos(Math.max(-1, Math.min(1, dot(globePoint(origin), globePoint(target))))) * 6371.0088
}

/** Elevated great-circle arc. Exact start/end, deterministic antipodes, no longitude seam or NaNs. */
export function sailingArc(origin: GeoPoint, target: GeoPoint, segments = 96): GlobePoint[] {
  if (!Number.isInteger(segments) || segments < 2 || segments > 1024) throw new Error('Invalid arc resolution')
  const a = globePoint(origin), b = globePoint(target), angle = Math.acos(Math.max(-1, Math.min(1, dot(a, b))))
  const height = Math.max(.035, Math.min(.52, angle * .24)), sine = Math.sin(angle)
  const orthogonal = normalize(cross(a, Math.abs(a[1]) < .9 ? [0, 1, 0] : [1, 0, 0]))
  return Array.from({ length: segments + 1 }, (_, index) => {
    if (index === 0) return globePoint(origin, 1.006)
    if (index === segments) return globePoint(target, 1.006)
    const t = index / segments, radius = 1.006 + Math.sin(Math.PI * t) * height
    const point = angle < 1e-6 ? a : Math.abs(sine) < 1e-6 ? a.map((v, i) => v * Math.cos(Math.PI * t) + orthogonal[i] * Math.sin(Math.PI * t)) as unknown as GlobePoint : a.map((v, i) => (v * Math.sin((1 - t) * angle) + b[i] * Math.sin(t * angle)) / sine) as unknown as GlobePoint
    return normalize(point).map(v => v * radius) as unknown as GlobePoint
  })
}
