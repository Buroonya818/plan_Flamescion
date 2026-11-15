// Full catalog for offline integrity tests/maintenance only. The UI uses sailingPlaceLoader.
import data from '../data/sailingCities.json'
import type { SailingCity } from './sailingPlaceNames'
export { SAILING_COUNTRIES, SAILING_REGIONS, sailingCityName, sailingRegionName } from './sailingPlaceNames'
export type { SailingCity } from './sailingPlaceNames'

type CityRow = [string, string, string, number, number, string]
export const SAILING_CITIES: readonly SailingCity[] = (data.cities as CityRow[]).map(([id, name, region, latitude, longitude, aliases]) => ({ id, name, region, latitude, longitude, aliases, country: region.split('.')[0] }))
export const SAILING_CITY_BY_ID = new Map(SAILING_CITIES.map(city => [city.id, city]))
export const SAILING_CITY_IDS: ReadonlySet<string> = new Set(SAILING_CITY_BY_ID.keys())
export function findSailingCities(country: string, region: string, query: string): readonly SailingCity[] {
  const key = query.trim().normalize('NFKC').toLowerCase()
  return SAILING_CITIES.filter(city => city.country === country && city.region === region && (!key || `${city.name} ${city.aliases}`.normalize('NFKC').toLowerCase().includes(key)))
}
