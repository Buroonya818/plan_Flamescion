import type { Plugin } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

type Row = [string, string, string, number, number, string]
/** Keep 27k cities searchable, but deliver only the selected country's catalog. */
export function sailingUiPlugin(): Plugin {
  const index = 'virtual:sailing-place-index', prefix = 'virtual:sailing-cities-'
  return {
    name: 'flamescion-sailing-places',
    resolveId(id) { if (id === index || /^virtual:sailing-cities-[A-Z]{2}$/.test(id)) return '\0' + id },
    load(id) {
      if (id !== '\0' + index && !id.startsWith('\0' + prefix)) return
      const data = JSON.parse(readFileSync(resolve('src/data/sailingCities.json'), 'utf8')) as { regions: Record<string, string>; cities: Row[] }
      const countries = [...new Set(data.cities.map(row => row[2].split('.')[0]))]
      if (id === '\0' + index) {
        const ids = Object.fromEntries(countries.map(code => [code, data.cities.filter(row => row[2].startsWith(code + '.')).map(row => row[0]).join(',')]))
        return `export const regions=${JSON.stringify(data.regions)}; export const cityCountries=${JSON.stringify(ids)}; export const loaders={${countries.map(code => `${JSON.stringify(code)}:()=>import(${JSON.stringify(prefix + code)})`).join(',')}};`
      }
      const country = id.slice(('\0' + prefix).length)
      if (!countries.includes(country)) throw new Error('Unknown sailing country')
      return `export default ${JSON.stringify(data.cities.filter(row => row[2].startsWith(country + '.')))}`
    },
  }
}
