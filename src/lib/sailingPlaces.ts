import data from '../data/sailingCities.json'
import type { GeoPoint } from './sailing'
import type { Locale } from './i18n'

export const SAILING_COUNTRIES = [
  { code: 'CN', name: '中国大陆', flag: '/flags/cn.svg' },
  { code: 'HK', name: '中国香港', flag: '/flags/hk.svg' },
  { code: 'MO', name: '中国澳门', flag: '/flags/mo.svg' },
  { code: 'TW', name: '中国台湾', flag: '/sailing-flags/tpe.svg' },
  { code: 'SG', name: '新加坡', flag: '/flags/sg.svg' },
  { code: 'MY', name: '马来西亚', flag: '/flags/my.svg' },
  { code: 'US', name: '美国', flag: '/flags/us.svg' },
  { code: 'GB', name: '英国', flag: '/flags/gb.svg' },
  { code: 'DE', name: '德国', flag: '/flags/de.svg' },
  { code: 'FR', name: '法国', flag: '/flags/fr.svg' },
  { code: 'ES', name: '西班牙', flag: '/flags/es.svg' },
  { code: 'ID', name: '印度尼西亚', flag: '/sailing-flags/id.svg' },
  { code: 'IN', name: '印度', flag: '/sailing-flags/in.svg' },
] as const
export interface SailingCity extends GeoPoint { id: string; name: string; region: string; country: string; aliases: string }
type CityRow = [string, string, string, number, number, string]
export const SAILING_CITIES: readonly SailingCity[] = (data.cities as CityRow[]).map(([id, name, region, latitude, longitude, aliases]) => ({ id, name, region, latitude, longitude, aliases, country: region.split('.')[0] }))
export const SAILING_CITY_BY_ID = new Map(SAILING_CITIES.map(city => [city.id, city]))
export const SAILING_CITY_IDS: ReadonlySet<string> = new Set(SAILING_CITY_BY_ID.keys())
export const SAILING_REGIONS: Readonly<Record<string, string>> = data.regions
const CHINESE_REGIONS: Readonly<Record<string, string>> = {
  'CN.01': '安徽', 'CN.02': '浙江', 'CN.03': '江西', 'CN.04': '江苏', 'CN.05': '吉林', 'CN.06': '青海', 'CN.07': '福建', 'CN.08': '黑龙江', 'CN.09': '河南', 'CN.10': '河北', 'CN.11': '湖南', 'CN.12': '湖北', 'CN.13': '新疆', 'CN.14': '西藏', 'CN.15': '甘肃', 'CN.16': '广西', 'CN.18': '贵州', 'CN.19': '辽宁', 'CN.20': '内蒙古', 'CN.21': '宁夏', 'CN.22': '北京', 'CN.23': '上海', 'CN.24': '山西', 'CN.25': '山东', 'CN.26': '陕西', 'CN.28': '天津', 'CN.29': '云南', 'CN.30': '广东', 'CN.31': '海南', 'CN.32': '四川', 'CN.33': '重庆',
  'TW.03.TPQ': '新北市', 'TW.04.YUN': '云林县', 'TW.04.TAO': '桃园市', 'TW.04.TTT': '台东县', 'TW.04.TPE': '台北市', 'TW.04.TNN': '台南市', 'TW.04.PIF': '屏东县', 'TW.04.PEN': '澎湖县', 'TW.04.NAN': '南投县', 'TW.04.MIA': '苗栗县', 'TW.04.ILA': '宜兰县', 'TW.04.HUA': '花莲县', 'TW.04.HSQ': '新竹市', 'TW.04.HSZ': '新竹县', 'TW.01.KIN': '金门县', 'TW.04.CYI': '嘉义市', 'TW.04.CYQ': '嘉义县', 'TW.04.CHA': '彰化县', 'TW.04.KEE': '基隆市', 'TW.01.LIE': '连江县', 'TW.02.KHH': '高雄市', 'TW.04.TXG': '台中市',
  'SG.all': '新加坡', 'MO.all': '澳门', 'HK.HCW': '中西区', 'HK.HEA': '东区', 'HK.HSO': '南区', 'HK.HWC': '湾仔区', 'HK.KKC': '九龙城区', 'HK.KKT': '观塘区', 'HK.KSS': '深水埗区', 'HK.KWT': '黄大仙区', 'HK.KYT': '油尖旺区', 'HK.NIS': '离岛区', 'HK.NKT': '葵青区', 'HK.NNO': '北区', 'HK.NSK': '西贡区', 'HK.NST': '沙田区', 'HK.NTM': '屯门区', 'HK.NTP': '大埔区', 'HK.NTW': '荃湾区', 'HK.NYL': '元朗区',
}
// Only explicitly reviewed common Chinese city names; historical alternate names are search keywords, never guessed display names.
const CHINESE_CITIES: Readonly<Record<string, string>> = { '1816670': '北京', '1796236': '上海', '1809858': '广州', '1795565': '深圳', '1819729': '香港', '1821274': '澳门', '1880252': '新加坡', '1668341': '台北', '1673820': '高雄', '1668399': '台中', '1668355': '台南', '6696918': '桃园', '12908892': '新北' }
// Closed system-owned place names only. Never convert the GeoNames original or user-authored text.
const TRADITIONAL_CHARACTERS: Readonly<Record<string, string>> = { 苏: '蘇', 龙: '龍', 肃: '肅', 广: '廣', 贵: '貴', 辽: '遼', 宁: '寧', 内: '內', 东: '東', 陕: '陝', 云: '雲', 庆: '慶', 台: '臺', 县: '縣', 园: '園', 兰: '蘭', 莲: '蓮', 门: '門', 义: '義', 连: '連', 湾: '灣', 区: '區', 观: '觀', 黄: '黃', 贡: '貢', 离: '離', 岛: '島' }
const chinesePlace = (name: string, locale: Locale): string => locale === 'zh-TW' ? [...name].map(character => TRADITIONAL_CHARACTERS[character] ?? character).join('') : name
export const sailingRegionName = (id: string, locale: Locale): string => locale.startsWith('zh') && CHINESE_REGIONS[id] ? chinesePlace(CHINESE_REGIONS[id], locale) : SAILING_REGIONS[id] ?? '—'
export const sailingCityName = (city: SailingCity, locale: Locale): string => locale.startsWith('zh') && CHINESE_CITIES[city.id] ? `${chinesePlace(CHINESE_CITIES[city.id], locale)} · ${city.name}` : city.name
export function findSailingCities(country: string, region: string, query: string): readonly SailingCity[] {
  const key = query.trim().normalize('NFKC').toLowerCase()
  return SAILING_CITIES.filter(city => city.country === country && city.region === region && (!key || `${city.name} ${city.aliases}`.normalize('NFKC').toLowerCase().includes(key)))
}
