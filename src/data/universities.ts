import entries from './universities.json' with { type: 'json' }
import type { CptReference, University } from '../lib/universities'

function cptStatus(value: string): CptReference['status'] {
  if (value === 'normal' || value === 'review' || value === 'suspend' || value === 'uncovered') return value
  throw new Error('Invalid bundled CPT status')
}
function cptSourceType(value: string | undefined): CptReference['sourceType'] {
  if (value === undefined || value === 'user-document') return value
  throw new Error('Invalid bundled CPT source type')
}

/** Public reference snapshot only. Never contains or reads an application list. */
export const UNIVERSITIES: readonly University[] = entries.map(({ cpt, ...u }) => ({ ...u, ...(cpt ? { cpt: { ...cpt, status: cptStatus(cpt.status), sourceType: cptSourceType(cpt.sourceType) } } : {}) }))
