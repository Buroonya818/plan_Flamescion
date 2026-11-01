import entries from './universities.json' with { type: 'json' }
import type { CptReference, University } from '../lib/universities'

function cptStatus(value: string): CptReference['status'] {
  if (value === 'normal' || value === 'review' || value === 'suspend' || value === 'uncovered') return value
  throw new Error('Invalid bundled CPT status')
}
function cptSourceType(value: string | undefined): CptReference['sourceType'] {
  if (value === undefined || value === 'user-document' || value === 'cptmap-community') return value
  throw new Error('Invalid bundled CPT source type')
}
function cptBasis(value: string | undefined): CptReference['basis'] {
  if (value === undefined || value === 'community' || value === 'initial') return value
  throw new Error('Invalid bundled CPT calculation basis')
}

/** Public reference snapshot only. Never contains or reads an application list. */
export const UNIVERSITIES: readonly University[] = entries.map(({ cpt, ...u }) => ({ ...u, ...(cpt ? { cpt: { ...cpt, status: cptStatus(cpt.status), sourceType: cptSourceType(cpt.sourceType), basis: cptBasis(cpt.basis) } } : {}) }))
