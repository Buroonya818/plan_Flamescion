import { cityCountries, loaders } from 'virtual:sailing-place-index'
import type { SailingCity } from './sailingPlaceNames'

export const SAILING_CITY_COUNTRIES = new Map(Object.entries(cityCountries).flatMap(([country, ids]) => ids.split(',').map(id => [id, country] as const)))
export const SAILING_CITY_IDS: ReadonlySet<string> = new Set(SAILING_CITY_COUNTRIES.keys())
const pending = new Map<string, Promise<readonly SailingCity[]>>()
const cached = new Map<string, readonly SailingCity[]>()
export const cachedSailingCity = (id: string | null) => id ? cached.get(SAILING_CITY_COUNTRIES.get(id) ?? '')?.find(city => city.id === id) : undefined
export function loadSailingCountry(country: string): Promise<readonly SailingCity[]> {
  if (!Object.hasOwn(loaders, country)) return Promise.resolve([])
  const existing = pending.get(country)
  if (existing) return existing
  const request = loaders[country]().then(module => {
    const cities = module.default.map(([id, name, region, latitude, longitude, aliases]) => ({ id, name, region, latitude, longitude, aliases, country }))
    cached.set(country, cities); return cities
  }).catch(error => { pending.delete(country); throw error })
  pending.set(country, request); return request
}
