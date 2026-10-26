import type { PetAction } from './types'

export const DANCE_SECONDS = 18
export const ACTION_SECONDS: Record<PetAction, number> = { idle: Infinity, dance: DANCE_SECONDS, pet: 3.6, cake: 4.8, applause: 3.8 }
type Rotation = [number, number, number]
export interface PetPose { yaw: number; x: number; y: number; bones: Record<string, Rotation>; smile: number; blink: number; mouth: number }
const smooth = (t: number) => t * t * (3 - 2 * t)
// Original choreography inspired by the farewell waltz: invitation, light steps,
// open arms, two unwrapped turns, and a curtain-call bow. Not extracted game motion.
export const WALTZ = [
  { t: 0, yaw: 0, arm: -.48, lift: 0, bow: 0 },
  { t: 2, yaw: -.3, arm: .2, lift: .15, bow: 0 },
  { t: 4, yaw: .4, arm: .55, lift: -.2, bow: 0 },
  { t: 7, yaw: Math.PI * 2, arm: .72, lift: .1, bow: 0 },
  { t: 9, yaw: Math.PI * 2 + .35, arm: .15, lift: -.2, bow: 0 },
  { t: 12, yaw: Math.PI * 4, arm: .55, lift: .15, bow: 0 },
  { t: 14, yaw: Math.PI * 4, arm: -.15, lift: 0, bow: 0 },
  { t: 16, yaw: Math.PI * 4, arm: -.48, lift: .1, bow: .38 },
  { t: 18, yaw: Math.PI * 4, arm: -.48, lift: 0, bow: 0 },
] as const

export function petPose(action: PetAction, elapsed: number, reduced = false): PetPose {
  const t = reduced ? action === 'dance' ? 4 : 1 : Math.max(0, elapsed)
  const pose: PetPose = { yaw: 0, x: 0, y: 0, bones: {}, smile: .18, blink: reduced ? 0 : Math.max(0, 1 - Math.abs((t % 5.2) - 4.9) / .12), mouth: 0 }
  let arm = -.48
  pose.bones['頭'] = [0, Math.sin(t * .65) * .04, Math.sin(t * .8) * .035]
  pose.bones['上半身'] = [0, 0, Math.sin(t) * .012]
  if (action === 'dance') {
    const time = Math.min(t, DANCE_SECONDS)
    const i = Math.max(0, WALTZ.findIndex((_, index) => index < WALTZ.length - 1 && time <= WALTZ[index + 1].t))
    const a = WALTZ[i], b = WALTZ[i + 1]
    const blend = smooth(Math.min(1, Math.max(0, (time - a.t) / (b.t - a.t))))
    const mix = (x: number, y: number) => x + (y - x) * blend
    arm = mix(a.arm, b.arm)
    pose.yaw = mix(a.yaw, b.yaw)
    const envelope = Math.min(1, time / 2, (DANCE_SECONDS - time) / 3)
    pose.x = Math.sin(time * Math.PI / 3) * .075 * envelope
    pose.y = Math.abs(Math.sin(time * Math.PI / .9)) * .025 * envelope
    pose.bones['上半身'] = [mix(a.bow, b.bow), Math.sin(t) * .07 * envelope, Math.sin(t * 1.1) * .04 * envelope]
    pose.bones['左ひじ'] = [mix(a.lift, b.lift), -.22, -.2]
    pose.bones['右ひじ'] = [-mix(a.lift, b.lift), .22, .2]
    pose.bones['左足'] = [Math.sin(t * Math.PI / .9) * .07 * envelope, 0, .025 * envelope]
    pose.bones['右足'] = [-Math.sin(t * Math.PI / .9) * .07 * envelope, 0, -.025 * envelope]
    pose.bones['左ひざ'] = [Math.max(0, Math.sin(t * Math.PI / .9)) * .09 * envelope, 0, 0]
    pose.bones['右ひざ'] = [Math.max(0, -Math.sin(t * Math.PI / .9)) * .09 * envelope, 0, 0]
    pose.smile = .45
  } else if (action === 'pet') {
    pose.bones['頭'] = [.08, 0, Math.sin(t * 2.5) * .12]
    pose.smile = .75; pose.blink = .65
  } else if (action === 'cake') {
    pose.bones['右ひじ'] = [-1.1, .25, .3]
    pose.bones['頭'] = [.06, -.08, -.09]
    pose.smile = .9; pose.mouth = .2 + Math.sin(t * 4) * .08
  } else if (action === 'applause') {
    pose.bones['上半身'] = [.15 + Math.sin(t * 1.7) * .07, 0, 0]
    pose.bones['左ひじ'] = [0, -.4, -.45]
    pose.bones['右ひじ'] = [0, .4, .45]
    pose.smile = .8
  }
  pose.bones['左腕'] = [0, -.06, arm]
  pose.bones['右腕'] = [0, .06, -arm]
  pose.bones['左手首'] = [.04, 0, -.06]
  pose.bones['右手首'] = [.04, 0, .06]
  for (const name of ['后髮L_0', '后髮R_0', '側髮L_0', '側髮R_0']) pose.bones[name] = [Math.sin(t * 1.2) * .025, 0, Math.sin(t * 1.5) * .025]
  return pose
}
