import type { Repository } from '../../server/repository'

export interface PetitionStore extends Repository { keys(prefix: string): Promise<string[]> }
export const STORE_NAME = 'flamescion-temp-10043-v1'
export const STATE_KEY = 'state-v1'
