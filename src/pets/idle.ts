import type { PetAction } from './types'

export const IDLE_MIN_MS = 24000, IDLE_MAX_MS = 48000, MANUAL_QUIET_MS = 45000
const unit = (value: number) => Math.max(0, Math.min(.999999, Number.isFinite(value) ? value : 0))
export const idleDelay = (random = Math.random) => IDLE_MIN_MS + Math.floor(unit(random()) * (IDLE_MAX_MS - IDLE_MIN_MS))
export function chooseIdleAction(actions: readonly PetAction[], previous: PetAction | null, random = Math.random): PetAction | null {
  const choices = actions.filter(action => action !== previous && action !== 'idle' && action !== 'sit')
  const available = choices.length ? choices : actions.filter(action => action !== 'idle' && action !== 'sit')
  return available[Math.floor(unit(random()) * available.length)] ?? null
}

/** One timer only. Visibility transitions start a fresh wait, never a catch-up burst. */
export function startIdleTimer({ eligible, run, random = Math.random, clock = window }: {
  eligible: () => boolean; run: () => void; random?: () => number
  clock?: Pick<Window, 'setTimeout' | 'clearTimeout'>
}) {
  let timer = 0, stopped = false
  const schedule = () => {
    clock.clearTimeout(timer)
    if (stopped || document.hidden) return
    timer = clock.setTimeout(() => { if (stopped) return; if (eligible()) run(); schedule() }, idleDelay(random))
  }
  document.addEventListener('visibilitychange', schedule); schedule()
  return () => { stopped = true; clock.clearTimeout(timer); document.removeEventListener('visibilitychange', schedule) }
}
