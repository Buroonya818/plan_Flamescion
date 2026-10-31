import type { AppData } from '../types'
import { extended, materialItems, recommendationItems } from './customization'
import { parseBackup } from './domain'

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
