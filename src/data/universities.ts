import entries from './universities.json' with { type: 'json' }
import type { University } from '../lib/universities'

/** Public reference snapshot only. Never contains or reads an application list. */
export const UNIVERSITIES: readonly University[] = entries
