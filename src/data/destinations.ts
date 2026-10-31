import type { Currency } from '../types'

export interface Destination {
  code: string
  alpha2: string
  name: string
  currency: Currency
  eu?: true
}

export const POPULAR_DESTINATIONS: readonly Destination[] = [
  { code: 'USA', alpha2: 'US', name: '美国', currency: 'USD' },
  { code: 'GBR', alpha2: 'GB', name: '英国', currency: 'GBP' },
  { code: 'AUS', alpha2: 'AU', name: '澳大利亚', currency: 'AUD' },
  { code: 'HKG', alpha2: 'HK', name: '中国香港', currency: 'HKD' },
  { code: 'SGP', alpha2: 'SG', name: '新加坡', currency: 'SGD' },
  { code: 'CAN', alpha2: 'CA', name: '加拿大', currency: 'CAD' },
  { code: 'CHN', alpha2: 'CN', name: '中国大陆（独立法人中外合办）', currency: 'CNY' },
  { code: 'JPN', alpha2: 'JP', name: '日本', currency: 'JPY' },
]

export const OTHER_DESTINATIONS: readonly Destination[] = [
  { code: 'ARE', alpha2: 'AE', name: '阿联酋', currency: 'AED' },
  { code: 'AUT', alpha2: 'AT', name: '奥地利', currency: 'EUR', eu: true },
  { code: 'CHE', alpha2: 'CH', name: '瑞士', currency: 'CHF' },
  { code: 'DEU', alpha2: 'DE', name: '德国', currency: 'EUR', eu: true },
  { code: 'DNK', alpha2: 'DK', name: '丹麦', currency: 'DKK', eu: true },
  { code: 'ESP', alpha2: 'ES', name: '西班牙', currency: 'EUR', eu: true },
  { code: 'FIN', alpha2: 'FI', name: '芬兰', currency: 'EUR', eu: true },
  { code: 'FRA', alpha2: 'FR', name: '法国', currency: 'EUR', eu: true },
  { code: 'ITA', alpha2: 'IT', name: '意大利', currency: 'EUR', eu: true },
  { code: 'KOR', alpha2: 'KR', name: '韩国', currency: 'KRW' },
  { code: 'MAC', alpha2: 'MO', name: '中国澳门', currency: 'MOP' },
  { code: 'MYS', alpha2: 'MY', name: '马来西亚', currency: 'MYR' },
  { code: 'NLD', alpha2: 'NL', name: '荷兰', currency: 'EUR', eu: true },
  { code: 'NZL', alpha2: 'NZ', name: '新西兰', currency: 'NZD' },
  { code: 'QAT', alpha2: 'QA', name: '卡塔尔', currency: 'QAR' },
  { code: 'RUS', alpha2: 'RU', name: '俄罗斯', currency: 'RUB' },
  { code: 'SWE', alpha2: 'SE', name: '瑞典', currency: 'SEK', eu: true },
  { code: 'THA', alpha2: 'TH', name: '泰国', currency: 'THB' },
]

export const DESTINATIONS: readonly Destination[] = [...POPULAR_DESTINATIONS, ...OTHER_DESTINATIONS].sort((a, b) => a.code.localeCompare(b.code, 'en'))
export const destinationFor = (code: string | undefined) => DESTINATIONS.find(d => d.code === code)
export const destinationFlag = (destination: Destination) => String.fromCodePoint(...[...destination.alpha2].map(c => 0x1f1e6 + c.charCodeAt(0) - 65)) + (destination.eu ? ' 🇪🇺' : '')
