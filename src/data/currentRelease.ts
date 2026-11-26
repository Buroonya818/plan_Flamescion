import packageInfo from '../../package.json' with { type: 'json' }

/** Keep startup/version checks independent of the full manual and release history. */
export const APP_VERSION = packageInfo.version
export interface ReleaseNote { version: string; date: string; status: 'testing' | 'accepted'; title: string; changes: readonly string[] }
export { RELEASE_264 as CURRENT_RELEASE } from './release264'
