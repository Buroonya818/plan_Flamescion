export const STAGE_KEYS = ['ps', 'application', 'fee', 'recommendation', 'admission', 'decision', 'deposit'] as const
export type StageKey = typeof STAGE_KEYS[number]
export type Tone = 'gray' | 'darkgray' | 'orange' | 'purple' | 'green' | 'yellow' | 'blue' | 'red'
export type Currency = 'AED' | 'AUD' | 'CAD' | 'CHF' | 'CNY' | 'DKK' | 'EUR' | 'GBP' | 'HKD' | 'JPY' | 'KRW' | 'MOP' | 'MYR' | 'NZD' | 'QAR' | 'RUB' | 'SEK' | 'SGD' | 'THB' | 'USD'
export type SortMode = 'serial' | 'priority' | 'difficulty' | 'progress' | 'custom'
export type ViewMode = 'detail' | 'large' | 'admin'
export type Priority = string
export type MissingItem = string
export type WaitingSource = 'application' | 'fee' | 'recommendation'
export type WaitingColor = 'sky' | 'aqua' | 'mint' | 'lemon' | 'peach' | 'lilac' | 'rose' | 'periwinkle' | 'university'
export type WaitingSort = 'custom' | 'serial' | 'duration' | 'offer'
export interface Waiting { source: WaitingSource; color?: WaitingColor; frozen?: { start: string; end: string; recorded: boolean } }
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
export interface ExpenseSettlement { currency: Currency; cnyPerUnit?: number }

export interface AdmissionEvent { id: string; kind: string; date: string; time?: string; completed?: boolean }

export interface Progress {
  status: string | null
  date: string
  note: string
  missing: MissingItem[]
  money: Money | null
  offerDate?: string
  admissionEvents?: AdmissionEvent[]
  recommenders?: Recommender[]
  materialFees?: MaterialFee[]
}

export interface Recommender { name: string; communicated: boolean; submitted: boolean; pending?: boolean; emailDate?: string }
export const MATERIAL_FEE_KINDS = ['toefl', 'gre', 'gmat', 'other'] as const
export interface MaterialFee { id: string; kind: typeof MATERIAL_FEE_KINDS[number]; paid: boolean; money: Money }

export interface Program extends ProgramInfo {
  stages: Record<StageKey, Progress>
  updatedAt: string | null
  waiting?: Waiting
  /** Public Offer projection only; never accepted as a private archive field. */
  offerWaitDays?: number
  /** Public Offer projection only; exact school identity without exposing a private catalog. */
  offerSchoolId?: string
}

export interface AppData {
  schemaVersion: 1 | 2
  programs: Program[]
  globals: Record<GlobalKey, boolean | string>
  sortMode: SortMode
  pinnedIds: string[]
  updatedAt: string | null
  customization?: Customization
  schools?: SchoolInfo[]
  waitingOrder?: string[]
  waitingSort?: WaitingSort
  /** Private simulations, never actual admission results. Absent in older archives and viewer projections. */
  rankingQueues?: RankingQueue[]
  finalDecision?: FinalDecision
  /** Restricted-detail response only; never accepted in a private archive. */
  finalIdentity?: FinalIdentity
  preparation?: Preparation
  expenseSettlement?: ExpenseSettlement
}

export type RankingView = 'list' | 'pyramid' | 'map'
export type RankingMark = 'default' | 'offer' | 'rejected' | 'eliminated' | 'notAttending'
export interface RankingNode { id: string; parent: string | null; mark: RankingMark }
export type LinkColor = 'red' | 'orange' | 'yellow' | 'green' | 'cyan' | 'blue' | 'purple'
export type LinkPoint = [number, number]
/** Ordered interior anchors in unzoomed map fractions. `bend` is the 2.7.1 single-anchor format. */
export interface LinkStyle { color?: LinkColor; bend?: LinkPoint; points?: LinkPoint[] }
export type RankingLink = [string, string] | [string, string, LinkStyle]
/** order is the linear rank. Within nodes, array order determines left-to-right siblings. */
export interface RankingQueue {
  id: string; name: string; view: RankingView; order: string[]; nodes: RankingNode[]
  /** Group members are consecutive siblings, left to right; only the first owns branches. */
  groups?: string[][]
  /** Undirected associations, independent of tree parents and allowed to cross levels. */
  links?: RankingLink[]
}

export interface FinalDecision { order: string[]; abandoned: string[]; selectedId?: string }
export interface FinalIdentity { programId: string; school: string; nameZh: string; nameEn: string; schoolNameEn?: string; schoolId?: string | null }

export type PreparationStatus = 'unset' | 'working' | 'ready' | 'na'
export interface PreparationItem { status: PreparationStatus; date: string; note: string }
export type ExamType = 'ielts' | 'toefl' | 'det' | 'pte' | 'jlpt' | 'testdaf' | 'delf-dalf' | 'dele' | 'topik' | 'gre' | 'gmat' | 'gmat-focus'
export interface ExamSitting { id: string; type: ExamType; variant: string; date: string; resultDate: string; scores: Record<string, number | null>; note: string }
export interface Preparation { items: Record<string, PreparationItem>; selectedExams: ExamType[]; exams: ExamSitting[] }

export interface SchoolInfo { name: string; code: string; nameEn?: string; otherName?: string; country?: string; knowledgeId?: string }

export interface StatusOption {
  value: string
  label?: string
  color?: string
  tone: Tone
  advances: boolean
  complete: boolean
}

export interface Tag { id: string; label: string; color: string }
export interface Customization {
  priority: Tag[]
  difficulty: Tag[]
  stages: Record<StageKey, StatusOption[]>
  globals: Record<GlobalKey, StatusOption[]>
  recommendationItems?: string[]
  materialItems?: string[]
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
  followUp?: AdmissionEvent
}

export interface StatusFilter {
  stage: StageKey
  status: string | null
}

export interface FeedbackMessage { id: string; accountId: string; username: string; createdAt: string; content: string; resolved?: boolean }
export interface Announcement { id: string; content: string; createdAt: string; remindedAt: string; reminder: number }
