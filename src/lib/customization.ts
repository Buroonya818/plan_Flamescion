import { difficultyCode, difficultyLabel, DIFFICULTY_COLORS, DIFFICULTY_LABELS, PRIORITY_COLORS } from '../data/programs'
import { applicationStatus, GLOBAL_TASKS, LEGACY_APPLICATION_OPTIONS, LEGACY_PS_OPTIONS, materialStatus, STAGES } from '../data/stages'
import type { AppData, Customization, GlobalKey, StatusOption, Tag } from '../types'

export const TONE_COLORS = { gray: '#E8ECF1', darkgray: '#4B5563', orange: '#FFEDD5', purple: '#EDE9FE', green: '#DCFCE7', yellow: '#FEF9C3', blue: '#DBEAFE', red: '#FEE2E2' }
export const DEFAULT_RECOMMENDATION_ITEMS = ['WM', '实习', '校内']
export const recommendationItems = (config?: Customization) => config?.recommendationItems ?? DEFAULT_RECOMMENDATION_ITEMS
export const DEFAULT_MATERIAL_ITEMS = ['CV', 'PS', '实习证明', '资产证明', '白底照片', '身份证/护照扫描件']
export const materialItems = (config?: Customization) => config?.materialItems ?? DEFAULT_MATERIAL_ITEMS
export function defaultCustomization(): Customization {
  return {
    priority: Object.entries(PRIORITY_COLORS).map(([id, color]) => ({ id, label: id, color })),
    difficulty: Object.entries(DIFFICULTY_COLORS).map(([id, color]) => ({ id, label: DIFFICULTY_LABELS[id], color })),
    stages: Object.fromEntries(STAGES.map(s => [s.key, s.options.map(o => ({ ...o }))])) as Customization['stages'],
    globals: Object.fromEntries(GLOBAL_TASKS.map(g => [g.key, [
      { value: 'false', label: '未完成', tone: 'gray', advances: false, complete: false },
      { value: 'true', label: '已完成', tone: 'green', advances: true, complete: true },
    ]])) as Customization['globals'],
  }
}
export const configFor = (data: Pick<AppData, 'customization'>) => data.customization ?? defaultCustomization()
export const globalOption = (data: AppData, key: GlobalKey) => configFor(data).globals[key].find(o => o.value === String(data.globals[key]))!
export const globalComplete = (data: AppData, key: GlobalKey) => globalOption(data, key)?.complete === true
export function contrast(color: string): string {
  if (color === 'transparent') return '#101824'
  const rgb = color.slice(1).match(/../g)!.map(v => { const n = parseInt(v, 16) / 255; return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4 })
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2] > .179 ? '#101824' : '#FFFFFF'
}
export const optionStyle = (o: StatusOption | undefined) => o?.color ? { backgroundColor: o.color, color: contrast(o.color) } : undefined
export const customId = () => `custom-${crypto.randomUUID()}`
export const extended = (data: AppData): AppData => ({ ...structuredClone(data), schemaVersion: 2, customization: structuredClone(configFor(data)) })

const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v: unknown, max = 120): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const color = (v: unknown): v is string => typeof v === 'string' && (v === 'transparent' || /^#[0-9a-f]{6}$/i.test(v))
const id = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,99}$/.test(v)
export function parseCustomization(raw: unknown): Customization {
  if (!object(raw) || !object(raw.stages) || !object(raw.globals)) throw new Error('标签配置格式无效。')
  const defaults = defaultCustomization()
  function tags(value: unknown, base: Tag[]): Tag[] {
    if (!Array.isArray(value) || value.length > 200) throw new Error('标签列表无效或超过 200 项。')
    const seen = new Set<string>()
    const result = value.map(v => {
      if (!object(v) || !id(v.id) || !text(v.label) || !color(v.color) || seen.has(v.id)) throw new Error('标签名称、颜色或标识无效。')
      seen.add(v.id)
      return { id: v.id, label: v.label, color: v.color }
    })
    if (base.some(t => !seen.has(t.id))) throw new Error('不能移除内置标签。')
    return result
  }
  function options(value: unknown, base: readonly StatusOption[]): StatusOption[] {
    if (!Array.isArray(value) || value.length > 100) throw new Error('进度档位列表无效或超过 100 项。')
    const seen = new Set<string>()
    const result = value.map(v => {
      if (!object(v) || !text(v.value) || seen.has(v.value) || typeof v.complete !== 'boolean' || typeof v.advances !== 'boolean' || !(typeof v.tone === 'string' && Object.hasOwn(TONE_COLORS, v.tone)) || v.color !== undefined && !color(v.color) || v.label !== undefined && !text(v.label)) throw new Error('进度档位名称、颜色或语义无效。')
      const builtIn = base.find(o => o.value === v.value)
      if (builtIn ? v.complete !== builtIn.complete || v.advances !== builtIn.advances || v.label !== builtIn.label : !id(v.value) || !v.value.startsWith('custom-') || !text(v.label)) throw new Error('不能改变内置状态含义，自定义状态需稳定标识。')
      seen.add(v.value)
      return { value: v.value, tone: v.tone, complete: v.complete, advances: v.advances, ...(v.label !== undefined ? { label: v.label } : {}), ...(v.color !== undefined ? { color: v.color } : {}) } as StatusOption
    })
    if (base.some(o => !seen.has(o.value))) throw new Error('不能移除内置进度档位。')
    return result
  }
  if (raw.recommendationItems !== undefined && (!Array.isArray(raw.recommendationItems) || raw.recommendationItems.length > 50 || raw.recommendationItems.some(v => !text(v, 60) || String(v).trim() !== v) || new Set(raw.recommendationItems).size !== raw.recommendationItems.length)) throw new Error('网推选项需唯一且为1–60字，最多50项。')
  if (raw.materialItems !== undefined && (!Array.isArray(raw.materialItems) || raw.materialItems.length > 50 || raw.materialItems.some(v => !text(v, 60) || String(v).trim() !== v) || new Set(raw.materialItems).size !== raw.materialItems.length)) throw new Error('材料选项需唯一且为1–60字，最多50项。')
  function stageOptions(key: keyof Customization['stages'], base: readonly StatusOption[]) {
    let value = (raw as { stages: Record<string, unknown> }).stages[key]
    if (key === 'recommendation' && Array.isArray(value) && !value.some(v => object(v) && v.value === '计划推荐人中')) {
      // Validate the complete previous catalog before adding the new built-in.
      const previous = options(value, base.filter(o => o.value !== '计划推荐人中'))
      const at = previous.findIndex(o => o.value === '部分提交') + 1
      return [...previous.slice(0, at), { ...base.find(o => o.value === '计划推荐人中')! }, ...previous.slice(at)]
    }
    if (key === 'application' && Array.isArray(value) && value.some(v => object(v) && v.value === '计划递交')) {
      value = options(value, LEGACY_APPLICATION_OPTIONS).map(option => ({ ...option, value: applicationStatus(option.value)! }))
    }
    if (key === 'application' && Array.isArray(value) && !value.some(v => object(v) && v.value === '部分填表')) {
      // Only a fully valid previous catalog can acquire the new built-in.
      const previous = options(value, base.filter(o => o.value !== '部分填表'))
      const at = previous.findIndex(o => o.value === '未开始') + 1
      return [...previous.slice(0, at), { ...base.find(o => o.value === '部分填表')! }, ...previous.slice(at)]
    }
    if (key === 'ps' && Array.isArray(value) && value.some(v => object(v) && LEGACY_PS_OPTIONS.some(o => o.value === v.value))) {
      // Validate the complete legacy catalog first: migration must not bypass semantic checks.
      return options(options(value, LEGACY_PS_OPTIONS).map(option => {
        const status = materialStatus(option.value)!
        const builtIn = base.find(o => o.value === status)
        return builtIn ? { ...option, value: status, advances: builtIn.advances } : option
      }), base)
    }
    const parsed = options(value, base)
    return key === 'admission' ? parsed.map(option => option.value === '等待中' && option.tone === 'gray' && option.color === undefined ? { ...option, tone: 'purple' as const } : option) : parsed
  }
  let difficulty = raw.difficulty
  if (Array.isArray(difficulty) && difficulty.some(t => object(t) && t.id === 'D')) {
    const migrated: unknown[] = difficulty.map(t => object(t) ? { ...t, id: difficultyCode(t.id), label: difficultyLabel(t.label) } : t)
    for (const tag of defaults.difficulty.filter(t => ['D2', 'D3'].includes(t.id))) if (!migrated.some(t => object(t) && t.id === tag.id)) migrated.push(tag)
    difficulty = migrated
  }
  if (Array.isArray(difficulty) && !difficulty.some(t => object(t) && t.id === 'A0')) {
    // Accept only a complete, valid previous catalog before adding the new built-in.
    // An existing explicit A0 (including a custom label/color) is never overwritten.
    difficulty = [{ ...defaults.difficulty.find(t => t.id === 'A0')! }, ...tags(difficulty, defaults.difficulty.filter(t => t.id !== 'A0'))]
  }
  return {
    priority: tags(raw.priority, defaults.priority), difficulty: tags(difficulty, defaults.difficulty),
    stages: Object.fromEntries(STAGES.map(s => [s.key, stageOptions(s.key, s.options)])) as Customization['stages'],
    globals: Object.fromEntries(GLOBAL_TASKS.map(g => [g.key, options((raw.globals as Record<string, unknown>)[g.key], defaults.globals[g.key])])) as Customization['globals'],
    ...(raw.recommendationItems !== undefined ? { recommendationItems: [...raw.recommendationItems as string[]] } : {}),
    ...(raw.materialItems !== undefined ? { materialItems: [...raw.materialItems as string[]] } : {}),
  }
}

export function programInfo(raw: Record<string, unknown>, config: Customization) {
  raw = { ...raw, difficultyCode: difficultyCode(raw.difficultyCode), difficulty: difficultyLabel(raw.difficulty) }
  if (!id(raw.id) || !Number.isSafeInteger(raw.serial) || (raw.serial as number) < 1 || (raw.serial as number) > 1_000_000 || !text(raw.school, 200) || !text(raw.schoolCode, 100) || !text(raw.nameZh, 500) || typeof raw.nameEn !== 'string' || raw.nameEn.length > 500 || typeof raw.url !== 'string' || raw.url.length > 2000) throw new Error('专业基础信息无效。')
  if (raw.url) { try { if (!['https:', 'http:'].includes(new URL(raw.url).protocol)) throw new Error() } catch { throw new Error('官网链接必须是 HTTP 或 HTTPS 地址，或留空。') } }
  if (!config.priority.some(t => t.id === raw.priority) || !config.difficulty.some(t => t.id === raw.difficultyCode) || typeof raw.difficulty !== 'string' || raw.difficulty.length > 120) throw new Error('专业引用了未知指标标签。')
  return { id: raw.id, serial: raw.serial as number, school: raw.school, schoolCode: raw.schoolCode, nameZh: raw.nameZh, nameEn: raw.nameEn, url: raw.url, priority: raw.priority as string, difficultyCode: raw.difficultyCode as string, difficulty: raw.difficulty }
}
