import type { AppData, Program, Progress, Recommender } from '../types'
import { extended, materialItems, recommendationItems } from './customization'
import { parseBackup, updateProgress } from './domain'
import { isDate } from './dates'

/** Legacy selections are outstanding, never assumed submitted or contacted. */
export function selectedRecommenders(progress: Progress): Recommender[] {
  return progress.recommenders ?? progress.missing.map(name => ({ name, communicated: false, submitted: false }))
}

export function setRecommenderStatus(row: Recommender, key: 'communicated' | 'pending' | 'submitted', checked: boolean): Recommender {
  return { ...row, [key]: checked, ...(checked && key === 'pending' ? { submitted: false } : checked && key === 'submitted' ? { pending: false } : {}) }
}

export const recommenderStatus = (row: Recommender) => row.submitted ? '已提交' : row.pending ? '暂未提交' : row.communicated ? '已沟通递交' : '暂未联系'
export const allRecommendationsSubmitted = (programs: readonly Program[]) => programs.length > 0 && programs.every(program => program.stages.recommendation.status === '全部提交')

export interface RecommendationGroup { name: string; outstanding: { program: Program; recommender: Recommender }[] }
export function recommendationBoard(programs: readonly Program[]): RecommendationGroup[] {
  const groups = new Map<string, RecommendationGroup>()
  for (const program of programs) for (const recommender of selectedRecommenders(program.stages.recommendation)) {
    if (recommender.submitted) continue
    const name = recommender.name.trim()
    const group = groups.get(name) ?? { name, outstanding: [] }
    group.outstanding.push({ program, recommender }); groups.set(name, group)
  }
  return [...groups.values()]
}

export function updateRecommenderEmail(data: AppData, programId: string, name: string, emailDate: string): AppData {
  if (emailDate !== '' && !isDate(emailDate)) throw new Error('推荐人提交状态或邮件日期无效。')
  const progress = data.programs.find(p => p.id === programId)?.stages.recommendation
  const selected = progress && selectedRecommenders(progress)
  const row = selected?.find(r => r.name === name)
  if (!progress || !selected || !row) throw new Error('推荐人选择已变化，请关闭窗口后重试。')
  if ((row.emailDate ?? '') === emailDate) return data
  return updateProgress(data, programId, 'recommendation', { ...progress, missing: [], recommenders: selected.map(r => r.name === name ? { ...r, emailDate } : r) })
}

export interface RecommendationEdit { previous: string | null; value: string }

export function configureRecommendations(data: AppData, edits: RecommendationEdit[]): AppData {
  return configureItems(data, edits, 'recommendation')
}

export function configureMaterials(data: AppData, edits: RecommendationEdit[]): AppData {
  return configureItems(data, edits, 'ps')
}

function configureItems(data: AppData, edits: RecommendationEdit[], stage: 'ps' | 'recommendation'): AppData {
  const old = stage === 'ps' ? materialItems(data.customization) : recommendationItems(data.customization)
  const prior = edits.flatMap(e => e.previous === null ? [] : [e.previous])
  if (new Set(prior).size !== prior.length || prior.some(v => !old.includes(v))) throw new Error(stage === 'ps' ? '材料选项引用无效。' : '网推选项引用无效。')
  if (edits.length === old.length && edits.every((edit, index) => edit.previous === old[index] && edit.value === old[index])) return data
  const next = extended(data), at = new Date().toISOString()
  next.customization![stage === 'ps' ? 'materialItems' : 'recommendationItems'] = edits.map(e => e.value.trim())
  const names = new Map(edits.filter(e => e.previous !== null).map(e => [e.previous!, e.value.trim()]))
  next.programs = next.programs.map(program => {
    const progress = program.stages[stage]
    const missing = progress.missing.flatMap(value => names.has(value) ? [names.get(value)!] : [])
    const recommenders = stage === 'recommendation' && progress.recommenders ? progress.recommenders.flatMap(r => names.has(r.name) ? [{ ...r, name: names.get(r.name)! }] : old.includes(r.name) ? [] : [r]) : undefined
    if (JSON.stringify(missing) === JSON.stringify(progress.missing) && JSON.stringify(recommenders) === JSON.stringify(progress.recommenders)) return program
    return { ...program, updatedAt: at, stages: { ...program.stages, [stage]: { ...progress, missing, ...(recommenders ? { recommenders } : {}) } } }
  })
  const validated = parseBackup(next)
  if (JSON.stringify(validated) === JSON.stringify(extended(data))) return data
  return { ...validated, updatedAt: at }
}
