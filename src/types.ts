export const STAGE_KEYS = ['ps', 'application', 'fee', 'recommendation', 'admission', 'decision', 'deposit'] as const
export type StageKey = typeof STAGE_KEYS[number]
export type Tone = 'gray' | 'darkgray' | 'orange' | 'purple' | 'green' | 'yellow' | 'blue' | 'red'
export type Currency = 'CNY' | 'HKD' | 'SGD' | 'GBP' | 'USD'
export type SortMode = 'serial' | 'priority' | 'difficulty' | 'progress' | 'custom'
export type ViewMode = 'detail' | 'large' | 'admin'
export type Priority = 'A' | 'B' | 'C' | 'D' | 'E'
export type MissingItem = 'WM' | '实习' | '校内'
export type GlobalKey = 'housing' | 'flight' | 'savings' | 'medical' | 'uncon' | 'visa'

export interface ProgramInfo {
  id: string
  serial: number
  school: string
  schoolCode: string
  nameZh: string
  nameEn: string
  url: string
  priority: Priority
  difficulty: string
  difficultyCode: string
}

export interface Money {
  planned: number | null
  plannedCurrency: Currency
  actual: number | null
  actualCurrency: Currency
  exchangeRate: number | null
}

export interface Progress {
  status: string | null
  date: string
  note: string
  missing: MissingItem[]
  money: Money | null
  offerDate?: string
}

export interface Program extends ProgramInfo {
  stages: Record<StageKey, Progress>
  updatedAt: string | null
}

export interface AppData {
  schemaVersion: 1
  programs: Program[]
  globals: Record<GlobalKey, boolean>
  sortMode: SortMode
  pinnedIds: string[]
  updatedAt: string | null
}

export interface StatusOption {
  value: string
  tone: Tone
  advances: boolean
  complete: boolean
}

export interface StageConfig {
  key: StageKey
  label: string
  options: readonly StatusOption[]
}

export interface Task {
  programId: string
  stage: StageKey
  date: string
}

export interface StatusFilter {
  stage: StageKey
  status: string | null
}
