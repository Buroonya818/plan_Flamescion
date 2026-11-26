import { difficultyCode, difficultyLabel, PROGRAMS } from '../data/programs'
import { applicationStatus, CURRENCIES, GLOBAL_TASKS, materialStatus, SORT_OPTIONS, STAGES } from '../data/stages'
import { MATERIAL_FEE_KINDS, STAGE_KEYS } from '../types'
import type { AppData, Currency, Customization, ExpenseSettlement, Money, Program, ProgramInfo, Progress, SortMode, StageKey, StatusFilter, Task } from '../types'
import { materialItems, parseCustomization, programInfo, recommendationItems } from './customization'
import { isDate, localDate } from './dates'
import { parseWaiting, parseWaitingSort, settleWaiting } from './waiting'
import { parsePreparation } from './preparation'
import { parseSchoolInfo, publicUniversityId } from './schools'
import { parseRankingQueues } from './rankingQueues'
import { parseFinalDecision, parseFinalIdentity, reconcileFinalDecision } from './finalDecision'
import { activeInterviews, isPrimaryAdmission, parseAdmissionEvents, upgradeAdmission } from './admission'
export { isDate, localDate } from './dates'

export const STORAGE_KEY = 'flamescion.applications.v1'
export const LEGACY_PROGRAM_COUNT = 20
export const emptyMoney = (plannedCurrency: Currency = 'CNY'): Money => ({ planned: null, plannedCurrency, actual: null, actualCurrency: 'CNY', exchangeRate: null })
export const emptyProgress = (stage: StageKey, plannedCurrency: Currency = 'CNY'): Progress => ({
  status: null, date: '', note: '', missing: [], money: stage === 'fee' || stage === 'deposit' ? emptyMoney(plannedCurrency) : null,
  ...(stage === 'admission' ? { offerDate: '' } : {}),
})

export function createProgram(info: ProgramInfo, plannedCurrency: Currency = 'CNY'): Program {
  const { id, serial, school, schoolCode, nameZh, nameEn, url, priority, difficulty, difficultyCode } = info
  return { id, serial, school, schoolCode, nameZh, nameEn, url, priority, difficulty, difficultyCode, updatedAt: null, stages: Object.fromEntries(STAGE_KEYS.map(key => [key, emptyProgress(key, plannedCurrency)])) as Program['stages'] }
}

export function createInitialData(sortMode: SortMode = 'serial'): AppData {
  return {
    schemaVersion: 1, sortMode, pinnedIds: [], updatedAt: null,
    programs: PROGRAMS.map(info => createProgram(info)),
    globals: Object.fromEntries(GLOBAL_TASKS.map(task => [task.key, false])) as AppData['globals'],
  }
}

export function optionFor(stage: StageKey, status: string | null, customization?: Customization) {
  return (customization?.stages[stage] ?? STAGES.find(config => config.key === stage)?.options)?.find(option => option.value === (stage === 'application' ? applicationStatus(status) : status))
}

export const isComplete = (stage: StageKey, status: string | null, customization?: Customization) => optionFor(stage, status, customization)?.complete === true
export const isBottom = (program: Program) => program.stages.admission.status === '拒信' || program.stages.decision.status === '已放弃'
const bottomRank = (program: Program) => program.stages.admission.status === '拒信' ? 2 : program.stages.decision.status === '已放弃' ? 1 : 0

// 等权状态放在同一档；未设置永远为 0。与待办结束判定、最远阶段判定互相独立。
export const STATUS_RANKS: Record<StageKey, readonly (readonly string[])[]> = {
  ps: [['材料未准备'], ['材料欠缺'], ['材料已备全']],
  application: [['未开始'], ['部分填表'], ['填表完成'], ['已递交']],
  fee: [['待缴费'], ['已缴费']],
  recommendation: [['未开始'], ['计划推荐人中'], ['部分提交'], ['不需要·需二次确认'], ['全部提交']],
  admission: [['拒信'], ['等待中'], ['WL'], ['Offer']],
  decision: [['已放弃'], ['未开始'], ['计划决断'], ['已接受']],
  deposit: [['未缴纳'], ['计划缴纳'], ['已缴纳']],
}
const statusRank = (program: Program, key: StageKey, customization?: Customization) => {
  const status = key === 'application' ? applicationStatus(program.stages[key].status) : program.stages[key].status
  const builtIn = STATUS_RANKS[key].findIndex(group => group.includes(status ?? '')) + 1
  return builtIn || (status && customization ? STATUS_RANKS[key].length + customization.stages[key].findIndex(o => o.value === status) + 1 : 0)
}

export function furthestStage(program: Program, customization?: Customization): number {
  return STAGE_KEYS.reduce((rank, key, index) => optionFor(key, program.stages[key].status, customization)?.advances ? index + 1 : rank, 0)
}

export function compareDifficulty(left: string, right: string): number {
  const a = left.match(/^([A-Z]+)(\d*)/)
  const b = right.match(/^([A-Z]+)(\d*)/)
  if (!a || !b) return left.localeCompare(right)
  return a[1].localeCompare(b[1]) || (a[2] ? Number(a[2]) : -1) - (b[2] ? Number(b[2]) : -1)
}

export function sortPrograms(programs: readonly Program[], mode: SortMode, pinnedIds: readonly string[] = [], customization?: Customization): Program[] {
  const pins = new Map(pinnedIds.map((id, index) => [id, index]))
  return [...programs].sort((a, b) => {
    let result = 0
    const priorityOrder = () => customization ? customization.priority.findIndex(t => t.id === a.priority) - customization.priority.findIndex(t => t.id === b.priority) : a.priority.localeCompare(b.priority)
    if (mode === 'priority') result = priorityOrder()
    if (mode === 'difficulty') result = customization && (a.difficultyCode.startsWith('custom-') || b.difficultyCode.startsWith('custom-'))
      ? customization.difficulty.findIndex(t => t.id === a.difficultyCode) - customization.difficulty.findIndex(t => t.id === b.difficultyCode)
      : compareDifficulty(a.difficultyCode, b.difficultyCode)
    if (mode === 'progress') {
      result = bottomRank(a) - bottomRank(b)
       if (!result && !isBottom(a)) result = furthestStage(b, customization) - furthestStage(a, customization)
      if (!result && !isBottom(a)) {
        const stage = furthestStage(a, customization)
        // 优先比较当前最远阶段，再往前比较；未来环节仅登记「未开始」不应盖过 Offer 等真实进展。
        const keys = stage ? STAGE_KEYS.slice(0, stage) : STAGE_KEYS
        for (const key of [...keys].reverse()) {
          result = statusRank(b, key, customization) - statusRank(a, key, customization)
          if (result) break
        }
      }
    }
    if (mode === 'custom') {
      result = (pins.get(a.id) ?? Infinity) - (pins.get(b.id) ?? Infinity)
      if (!result) result = priorityOrder()
    }
    return result || a.serial - b.serial
  })
}

export function filterPrograms(programs: readonly Program[], filter: StatusFilter | null): Program[] {
  return filter ? programs.filter(program => filter.stage === 'application' ? applicationStatus(program.stages.application.status) === applicationStatus(filter.status) : program.stages[filter.stage].status === filter.status) : [...programs]
}

export function tasksFor(programs: readonly Program[], customization?: Customization): Task[] {
  return programs.flatMap(program => {
    const interviews = activeInterviews(program).filter(event => event.date)
    const tasks: Task[] = STAGE_KEYS.flatMap(stage => {
      const task = program.stages[stage]
      return task.date && !isComplete(stage, task.status, customization) && !(stage === 'admission' && interviews.some(event => event.date === task.date)) ? [{ programId: program.id, stage, date: task.date }] : []
    })
    return [...tasks, ...interviews.map(interview => ({ programId: program.id, stage: 'admission' as const, date: interview.date, interview }))]
  })
}

export function statusCounts(programs: readonly Program[], stage: StageKey, customization?: Customization): Map<string | null, number> {
  const counts = new Map<string | null, number>([[null, 0]])
  for (const option of customization?.stages[stage] ?? STAGES.find(config => config.key === stage)!.options) if (stage !== 'admission' || isPrimaryAdmission(option.value)) counts.set(option.value, 0)
  for (const program of programs) {
    const status = stage === 'application' ? applicationStatus(program.stages[stage].status) : stage === 'admission' ? upgradeAdmission(program.stages.admission, customization).status : program.stages[stage].status
    counts.set(status, (counts.get(status) ?? 0) + 1)
  }
  return counts
}

export function updateProgress(data: AppData, id: string, stage: StageKey, progress: Progress): AppData {
  if (!data.programs.some(program => program.id === id)) throw new Error('未找到目标专业，操作已停止。')
  const target = data.programs.find(program => program.id === id)!
  if (stage === 'admission') progress = upgradeAdmission(progress, data.customization)
  if (JSON.stringify(target.stages[stage]) === JSON.stringify(progress)) return data
  const updatedAt = new Date().toISOString()
  return reconcileFinalDecision({ ...data, updatedAt, programs: data.programs.map(program => {
    if (program.id !== id) return program
    const stages = { ...program.stages, [stage]: structuredClone(progress) }
    if (stage === 'fee' && progress.status === '已缴费' && program.stages.fee.status !== '已缴费') {
      if ([null, '未开始', '部分填表', '填表完成'].includes(stages.application.status)) stages.application = { ...stages.application, status: '已递交' }
      if (stages.admission.status === null) stages.admission = { ...stages.admission, status: '等待中' }
    }
    return settleWaiting({ ...program, updatedAt, stages }, program)
  }) })
}

export function movePin(ids: readonly string[], id: string, delta: -1 | 1): string[] {
  const next = [...ids]
  const index = next.indexOf(id)
  const destination = index + delta
  if (index >= 0 && destination >= 0 && destination < next.length) [next[index], next[destination]] = [next[destination], next[index]]
  return next
}

export function clearApplicationProgress(data: AppData): AppData {
  const updatedAt = new Date().toISOString()
  const { finalDecision: _decision, ...base } = data
  return { ...base, ...(data.waitingOrder !== undefined ? { waitingOrder: [] } : {}), globals: createInitialData().globals, updatedAt, programs: data.programs.map(previous => {
    const program = createProgram(previous)
    return { ...program, updatedAt: previous.waiting || JSON.stringify(program.stages) !== JSON.stringify(previous.stages) ? updatedAt : previous.updatedAt }
  }) }
}

export function formatUpdatedAt(value: string | null, locale = 'zh-CN'): string {
  return value ? new Date(value).toLocaleString(locale, { hour12: false }) : '尚无修改记录'
}

function parseUpdatedAt(value: unknown): string | null {
  if (value === undefined || value === null) return null
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString() !== value) throw new Error('最新修改时间格式无效。')
  return value
}

export function monthDays(year: number, month: number): { date: string; inMonth: boolean; day: number }[] {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(year, month, index - offset + 1)
    return { date: localDate(date), day: date.getDate(), inMonth: date.getMonth() === month }
  })
}

export function referenceCny(money: Money): number | null {
  if (money.actual === null) return null
  const value = money.actualCurrency === 'CNY' ? money.actual : money.exchangeRate === null ? null : money.actual * money.exchangeRate
  return value !== null && Number.isFinite(value) ? value : null
}

const validNumber = (value: unknown): value is number | null => value === null || typeof value === 'number' && Number.isFinite(value) && value >= 0
const validCurrency = (value: unknown) => CURRENCIES.some(currency => currency.value === value)
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

function parseExpenseSettlement(value: unknown): ExpenseSettlement | undefined {
  if (value === undefined) return
  if (!isObject(value) || Object.keys(value).some(key => !['currency', 'cnyPerUnit'].includes(key)) || !validCurrency(value.currency) ||
      value.cnyPerUnit !== undefined && (value.currency === 'CNY' || typeof value.cnyPerUnit !== 'number' || !Number.isFinite(value.cnyPerUnit) || value.cnyPerUnit <= 0)) throw new Error('结算币种或手动结算汇率无效，汇率必须大于 0。')
  return { currency: value.currency as Currency, ...(value.cnyPerUnit !== undefined ? { cnyPerUnit: value.cnyPerUnit as number } : {}) }
}

function moneyError(money: Money | null, paid = false): string | null {
  if (!money || !validNumber(money.planned) || !validNumber(money.actual) || !validNumber(money.exchangeRate)) return '金额必须是非负的有限数字，未填写请留空。'
  if (!validCurrency(money.plannedCurrency) || !validCurrency(money.actualCurrency)) return '请选择有效币种。'
  if (money.exchangeRate !== null && money.exchangeRate <= 0) return '人民币汇率必须大于 0。'
  if (paid && money.actual === null) return '已付款状态必须填写实际金额及币种。'
  if (money.actual !== null && money.actualCurrency !== 'CNY' && money.exchangeRate !== null && referenceCny(money) === null) return '人民币参考金额超出可计算范围。'
  return null
}

export function progressError(stage: StageKey, progress: Progress, customization?: Customization, hiddenMoney = false): string | null {
  if (progress.status !== null && !optionFor(stage, progress.status, customization)) return '无效的进度状态。'
  if (progress.date && !isDate(progress.date)) return '请选择有效的计划日期。'
  if (stage === 'admission') {
    if (progress.status !== null && !isPrimaryAdmission(progress.status)) return '请选择有效的录取主状态。'
    if (progress.offerDate !== undefined && (typeof progress.offerDate !== 'string' || progress.offerDate !== '' && !isDate(progress.offerDate))) return '请选择有效的录取日期。'
    if (progress.admissionEvents !== undefined) {
      try { parseAdmissionEvents(progress.admissionEvents, customization) } catch (error) { return (error as Error).message }
    }
  } else if (progress.offerDate !== undefined || progress.admissionEvents !== undefined) return '只有录取环节支持录取日期与跟进事项。'
  if (typeof progress.note !== 'string' || progress.note.length > 10000) return '备注最多 10000 字。'
  const missingItems = stage === 'ps' ? materialItems(customization) : recommendationItems(customization)
  if (!Array.isArray(progress.missing) || progress.missing.some(item => !missingItems.includes(item)) || new Set(progress.missing).size !== progress.missing.length) return stage === 'ps' ? '材料缺少项目无效。' : '网推缺少项目无效。'
  if (stage !== 'recommendation' && stage !== 'ps' && progress.missing.length > 0) return '该环节不支持缺少项目。'
  if (progress.recommenders !== undefined) {
    if (stage !== 'recommendation' || !Array.isArray(progress.recommenders) || progress.recommenders.length > 50 || progress.recommenders.some(r => !r || typeof r.name !== 'string' || !r.name.trim() || r.name !== r.name.trim() || r.name.length > 60 || typeof r.communicated !== 'boolean' || typeof r.submitted !== 'boolean') || new Set(progress.recommenders.map(r => r.name)).size !== progress.recommenders.length) return '推荐人信息无效，名称需唯一且为1–60字，最多50人。'
    if (progress.recommenders.some(r => r.pending !== undefined && typeof r.pending !== 'boolean' || r.pending === true && r.submitted || r.emailDate !== undefined && (typeof r.emailDate !== 'string' || r.emailDate !== '' && !isDate(r.emailDate)))) return '推荐人提交状态或邮件日期无效。'
  }
  if (progress.materialFees !== undefined) {
    if (stage !== 'ps' || !Array.isArray(progress.materialFees) || progress.materialFees.length > 50 || new Set(progress.materialFees.map(f => f?.id)).size !== progress.materialFees.length) return '材料费用列表无效，最多50笔。'
    if (hiddenMoney) return '受限费用视图包含金额，已停止读取。'
    for (const fee of progress.materialFees) {
      if (!fee || typeof fee.id !== 'string' || !/^[A-Za-z0-9_-]{1,100}$/.test(fee.id) || !MATERIAL_FEE_KINDS.includes(fee.kind) || typeof fee.paid !== 'boolean') return '材料费用列表无效，最多50笔。'
      const error = moneyError(fee.money, fee.paid)
      if (error) return error
    }
  }
  const moneyStage = stage === 'fee' || stage === 'deposit'
  if (!moneyStage) return progress.money === null ? null : '该环节不支持金额数据。'
  if (hiddenMoney && progress.money === null) return null
  return moneyError(progress.money, progress.status === '已缴费' || progress.status === '已缴纳')
}

/** 校验完成前不修改当前存档；只重建白名单字段，不信任导入对象。 */
export function parseBackup(input: unknown, publicProjection = false, hiddenMoney = false, restrictedProjection = false): AppData {
  if (!isObject(input) || ![1, 2].includes(input.schemaVersion as number)) throw new Error('不支持的备份版本，请选择本应用导出的 JSON 文件。')
  const v2 = input.schemaVersion === 2
  const customization = v2 ? parseCustomization(input.customization) : undefined
  if (!v2 && input.customization !== undefined) throw new Error('旧版本不能包含扩展标签配置。')
  if (!Array.isArray(input.programs) || (v2 ? input.programs.length > 1000 : ![LEGACY_PROGRAM_COUNT, PROGRAMS.length].includes(input.programs.length))) {
    if (v2) throw new Error('专业列表无效或超过 1000 项。')
    throw new Error(`备份必须包含完整的 ${PROGRAMS.length} 个专业，或完整的旧版 ${LEGACY_PROGRAM_COUNT} 个专业。`)
  }
  // 仅允许完整的旧集合 1–20 或当前完整集合；不把任意缺项的数据当作可迁移存档。
  const expectedPrograms = input.programs.length === LEGACY_PROGRAM_COUNT ? PROGRAMS.slice(0, LEGACY_PROGRAM_COUNT) : PROGRAMS
  const ids = new Set<string>()
  const serials = new Set<number>()
  const programs = input.programs.map((raw): Program => {
    if (!isObject(raw)) throw new Error('专业记录格式无效。')
    const seed = v2 ? programInfo(raw, customization!) : expectedPrograms.find(program => program.id === raw.id)
    if (!seed || ids.has(seed.id)) throw new Error('备份含未知或重复的专业 ID。')
    ids.add(seed.id)
    if (serials.has(seed.serial)) throw new Error('专业序号重复。')
    serials.add(seed.serial)
    for (const key of v2 ? [] : Object.keys(seed) as (keyof typeof seed)[]) {
      const value = key === 'difficultyCode' ? difficultyCode(raw[key]) : key === 'difficulty' ? difficultyLabel(raw[key]) : raw[key]
      if (value !== seed[key]) throw new Error(`专业 ${seed.serial} 的基础信息与原始数据不一致。`)
    }
    if (!isObject(raw.stages)) throw new Error(`专业 ${seed.serial} 缺少进度数据。`)
    const stages = {} as Program['stages']
    for (const key of STAGE_KEYS) {
      const value = raw.stages[key]
      if (!isObject(value) || !(value.status === null || typeof value.status === 'string') || typeof value.date !== 'string' || typeof value.note !== 'string' || !Array.isArray(value.missing)) throw new Error(`专业 ${seed.serial} 的 ${key} 数据无效。`)
      let money: Money | null = null
      if (key === 'fee' || key === 'deposit') {
        if (hiddenMoney) { if (value.money !== null) throw new Error('受限费用视图包含金额，已停止读取。') }
        else {
          if (!isObject(value.money)) throw new Error(`专业 ${seed.serial} 缺少金额字段。`)
          const m = value.money
          money = { planned: m.planned, actual: m.actual, plannedCurrency: m.plannedCurrency, actualCurrency: m.actualCurrency, exchangeRate: m.exchangeRate } as Money
        }
      } else if (value.money !== null) throw new Error('非金额环节包含了无效金额。')
      let progress = { status: key === 'ps' ? materialStatus(value.status as string | null) : key === 'application' ? applicationStatus(value.status as string | null) : value.status, date: value.date, note: value.note, missing: [...value.missing], money, ...(key === 'admission' ? { offerDate: value.offerDate === undefined ? '' : value.offerDate } : value.offerDate === undefined ? {} : { offerDate: value.offerDate }) } as Progress
      if (value.admissionEvents !== undefined) {
        if (key !== 'admission') throw new Error('只有录取环节支持录取日期与跟进事项。')
        progress.admissionEvents = parseAdmissionEvents(value.admissionEvents, customization)
      } else if (key === 'admission') progress = upgradeAdmission(progress, customization)
      if (value.recommenders !== undefined) {
        if (!Array.isArray(value.recommenders) || value.recommenders.some(r => !isObject(r))) throw new Error('推荐人信息无效，名称需唯一且为1–60字，最多50人。')
        progress.recommenders = value.recommenders.map(r => ({ name: r.name, communicated: r.communicated, submitted: r.submitted, ...(r.pending !== undefined ? { pending: r.pending } : {}), ...(r.emailDate !== undefined ? { emailDate: r.emailDate } : {}) })) as Progress['recommenders']
      }
      if (value.materialFees !== undefined) {
        if (!Array.isArray(value.materialFees) || value.materialFees.some(f => !isObject(f) || !isObject(f.money))) throw new Error('材料费用列表无效，最多50笔。')
        progress.materialFees = value.materialFees.map(f => ({ id: f.id, kind: f.kind, paid: f.paid, money: { planned: f.money.planned, actual: f.money.actual, plannedCurrency: f.money.plannedCurrency, actualCurrency: f.money.actualCurrency, exchangeRate: f.money.exchangeRate } })) as Progress['materialFees']
      }
      const error = progressError(key, progress, customization, hiddenMoney)
      if (error) throw new Error(`专业 ${seed.serial}：${error}`)
      stages[key] = progress
    }
    const waiting = parseWaiting(raw.waiting, stages.admission.status)
    if (raw.offerWaitDays !== undefined && (!publicProjection || stages.admission.status !== 'Offer' || !Number.isSafeInteger(raw.offerWaitDays) || Number(raw.offerWaitDays) < 0 || Number(raw.offerWaitDays) > 3_300_000)) throw new Error('公开Offer用时字段无效，不能导入私人存档。')
    if (raw.offerSchoolId !== undefined && (!publicProjection || stages.admission.status !== 'Offer' || !publicUniversityId(raw.offerSchoolId))) throw new Error('公开Offer院校标识无效，不能导入私人存档。')
    return settleWaiting({ ...seed, stages, updatedAt: parseUpdatedAt(raw.updatedAt), ...(waiting ? { waiting } : {}), ...(raw.offerWaitDays !== undefined ? { offerWaitDays: Number(raw.offerWaitDays) } : {}), ...(raw.offerSchoolId !== undefined ? { offerSchoolId: raw.offerSchoolId as string } : {}) })
  })
  if (!isObject(input.globals)) throw new Error('缺少申请后全局任务。')
  const globals = {} as AppData['globals']
  for (const task of GLOBAL_TASKS) {
    const value = input.globals[task.key]
    if (typeof value !== 'boolean' && !(v2 && typeof value === 'string' && value.startsWith('custom-') && customization!.globals[task.key].some(o => o.value === value))) throw new Error('全局任务状态无效。')
    globals[task.key] = value as boolean | string
  }
  // 同版本早期备份允许缺少排序偏好；异常偏好恢复为默认值，不影响业务数据。
  const sortMode = SORT_OPTIONS.some(option => option.value === input.sortMode) ? input.sortMode as SortMode : 'serial'
  const pinnedIds = input.pinnedIds === undefined ? [] : input.pinnedIds
  if (!Array.isArray(pinnedIds) || pinnedIds.some(id => typeof id !== 'string' || !ids.has(id)) || new Set(pinnedIds).size !== pinnedIds.length) throw new Error('自定义置顶列表包含未知或重复的专业 ID。')
  const byId = new Map(programs.map(program => [program.id, program]))
  let schools: AppData['schools']
  if (input.schools !== undefined) {
    if (!v2 || !Array.isArray(input.schools) || input.schools.length > 1000) throw new Error('院校配置无效。')
    const names = new Set<string>()
    schools = input.schools.map(s => {
      const school = parseSchoolInfo(s)
      if (names.has(school.name)) throw new Error('院校配置无效。')
      names.add(school.name)
      return school
    })
    if (programs.some(p => !schools!.some(s => s.name === p.school && s.code === p.schoolCode))) throw new Error('专业引用了未知或不一致的院校。')
  }
  const waitingOrder = input.waitingOrder
  if (waitingOrder !== undefined && (!Array.isArray(waitingOrder) || waitingOrder.some(id => typeof id !== 'string' || !ids.has(id)) || new Set(waitingOrder).size !== waitingOrder.length)) throw new Error('等待排序包含未知或重复的专业 ID。')
   if ((restrictedProjection || publicProjection) && input.rankingQueues !== undefined) throw new Error('受限视图包含受保护内容，已停止读取。')
   const rankingQueues = parseRankingQueues(input.rankingQueues, ids)
   const preparation = parsePreparation(input.preparation)
   const finalDecision = parseFinalDecision(input.finalDecision, programs)
   const waitingSort = parseWaitingSort(input.waitingSort)
   const finalIdentity = parseFinalIdentity(input.finalIdentity, restrictedProjection ? finalDecision?.selectedId : undefined)
   const expenseSettlement = parseExpenseSettlement(input.expenseSettlement)
   if (hiddenMoney && expenseSettlement) throw new Error('受限费用视图包含结算设置，已停止读取。')
   if (publicProjection && (expenseSettlement || programs.some(program => program.stages.admission.admissionEvents !== undefined))) throw new Error('公开录取视图包含私人跟进或结算设置。')
   return { schemaVersion: v2 ? 2 : 1, programs: v2 ? programs : PROGRAMS.map(seed => byId.get(seed.id) ?? createProgram(seed)), globals, sortMode, pinnedIds: [...pinnedIds], updatedAt: parseUpdatedAt(input.updatedAt), ...(customization ? { customization } : {}), ...(schools ? { schools } : {}), ...(waitingOrder !== undefined ? { waitingOrder: [...waitingOrder as string[]] } : {}), ...(waitingSort ? { waitingSort } : {}), ...(rankingQueues !== undefined ? { rankingQueues } : {}), ...(finalDecision ? { finalDecision } : {}), ...(finalIdentity ? { finalIdentity } : {}), ...(preparation ? { preparation } : {}), ...(expenseSettlement ? { expenseSettlement } : {}) }
}

export interface LoadResult { data: AppData; error: string; raw: string | null }

export function loadData(storage: Pick<Storage, 'getItem'>): LoadResult {
  let raw: string | null = null
  try {
    raw = storage.getItem(STORAGE_KEY)
    return { data: raw !== null ? parseBackup(JSON.parse(raw)) : createInitialData(), error: '', raw: null }
  } catch {
    return { data: createInitialData(), raw, error: '本地存档无法读取或格式损坏。为避免覆盖原始数据，已停止自动写入；请先备份原文，再导入有效备份或确认清空。' }
  }
}

export function saveData(storage: Pick<Storage, 'setItem'>, data: AppData): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(data))
}
