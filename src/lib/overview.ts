import type { AppData } from '../types'
import { isComplete } from './domain'

/** Counts and drill-downs share the same projected rows and completion rules. */
export function overviewProgress({ programs, customization }: AppData) {
  const materials = programs.filter(p => !isComplete('ps', p.stages.ps.status, customization))
  const applications = programs.filter(p => !isComplete('application', p.stages.application.status, customization))
  const recommendations = programs.filter(p => p.stages.recommendation.status === '全部提交').length
  const offers = programs.filter(p => p.stages.admission.status === 'Offer')
  const waiting = programs.filter(p => p.stages.admission.status !== 'Offer' && p.stages.admission.status !== '拒信')
  return { materials, applications, recommendations, offers, waiting, results: programs.length - waiting.length }
}
