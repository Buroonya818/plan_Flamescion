import type { PetAction, PetPose } from './types'

export const KIANA_SECONDS: Partial<Record<PetAction, number>> = { idle: Infinity, hi: 3.6, happy: 3.2, ecstatic: 4.4, dance: 10, sit: Infinity }
const smooth = (value: number) => { const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t) }

/** Original chibi choreography: broad waves, springy hops, alternating fist-pumps,
 * and a held seated rest. No Focalors waltz tracks, extracted motions or audio. */
export function kianaPose(action: PetAction, elapsed: number, reduced = false): PetPose {
  const time = Math.max(0, elapsed), t = reduced ? action === 'sit' ? 2 : 1 : time
  const pose: PetPose = { yaw: 0, x: 0, y: 0, roll: 0, scale: [1, 1, 1], bones: {}, smile: .2, blink: reduced ? 0 : Math.max(0, 1 - Math.abs((t % 4.7) - 4.5) / .12), mouth: 0 }
  const b = pose.bones
  b['左腕'] = [0, 0, -.32]; b['右腕'] = [0, 0, .32]
  b['頭'] = [0, Math.sin(t * .7) * .05, Math.sin(t) * .025]
  b['Bone_Hair_B_01'] = [Math.sin(t * 1.8) * .025, 0, Math.sin(t * 1.3) * .03]
  if (action === 'hi') {
    const envelope = reduced ? 1 : smooth(t / .35) * smooth((3.6 - t) / .45)
    b['右腕'] = [.3 * envelope, -.1 * envelope, .32 - 1.9 * envelope]
    b['右ひじ'] = [.15 * envelope, .1 * envelope, .12 * envelope]
    b['右手首'] = [0, Math.sin(t * 9) * .4 * envelope, Math.sin(t * 9) * .3 * envelope]
    b['頭'] = [0, -.06, -.08 * envelope]; pose.smile = .65; pose.mouth = .13
  } else if (action === 'happy' || action === 'ecstatic') {
    const excited = action === 'ecstatic', duration = excited ? 4.4 : 3.2
    const envelope = reduced ? 1 : smooth(t / .3) * smooth((duration - t) / .4)
    const beat = t * (excited ? 7.8 : 5.8), jump = Math.max(0, Math.sin(beat))
    pose.y = reduced ? 0 : jump * (excited ? .32 : .14) * envelope
    const crouch = Math.max(0, -Math.sin(beat)) * envelope
    pose.scale = reduced ? [1, 1, 1] : [1 + crouch * .045, 1 - crouch * .07, 1 + crouch * .02]
    pose.roll = (excited ? .08 : .025) * Math.sin(t * 6) * envelope
    const reach = (excited ? 1.7 : .8) * envelope
    b['左腕'] = [0, -.1, -.32 + reach]; b['右腕'] = [0, .1, .32 - reach]
    b['左ひじ'] = [-.2, 0, -.35]; b['右ひじ'] = [-.2, 0, .35]
    b['左足'] = [-jump * .12 * envelope, 0, .03]; b['右足'] = [-jump * .12 * envelope, 0, -.03]
    b['左ひざ'] = [jump * .23 * envelope, 0, 0]; b['右ひざ'] = [jump * .23 * envelope, 0, 0]
    pose.smile = excited ? 1 : .7; pose.mouth = excited ? .35 : .2
    // Full closed smile; the other two eye morphs share vertices and must not stack.
    pose.blink = 0
    pose.morphs = { '笑い': 1, 'まばたき': 0, '微笑': 0 }
  } else if (action === 'dance') {
    const envelope = reduced ? 1 : smooth(t / .5) * smooth((10 - t) / .6), beat = t * Math.PI * 2 / .85
    const step = Math.sin(beat) * envelope
    pose.yaw = step * .18; pose.roll = step * .07
    pose.y = reduced ? 0 : Math.abs(Math.sin(beat)) * .06 * envelope
    b['左腕'] = [Math.sin(beat + .6) * .5 * envelope, 0, -.2 + (1 + step) * .4 * envelope]
    b['右腕'] = [-Math.sin(beat + .6) * .5 * envelope, 0, .2 - (1 - step) * .4 * envelope]
    b['左ひじ'] = [-.2, -.1, -.55 * envelope]; b['右ひじ'] = [-.2, .1, .55 * envelope]
    b['左足'] = [step * .15, 0, .03]; b['右足'] = [-step * .15, 0, -.03]
    b['頭'] = [0, -.1 * step, .04 * step]; pose.smile = .85; pose.mouth = .12
  } else if (action === 'sit') {
    const sit = smooth(t / .7)
    pose.y = -.29 * sit
    b['左足'] = [-1.32 * sit, -.12 * sit, .12 * sit]; b['右足'] = [-1.32 * sit, .12 * sit, -.12 * sit]
    b['左ひざ'] = [.3 * sit, 0, 0]; b['右ひざ'] = [.3 * sit, 0, 0]
    b['左足首'] = [.22 * sit, 0, 0]; b['右足首'] = [.22 * sit, 0, 0]
    b['左腕'] = [-.28 * sit, 0, -.48]; b['右腕'] = [-.28 * sit, 0, .48]
    b['上半身'] = [.04 * sit, 0, 0]
    b['頭'] = [.03, (reduced ? 0 : Math.sin(t * 1.9) * .14) * sit, (reduced ? .06 : Math.sin(t * 1.35) * .075) * sit]
    for (let i = 0; i < 11; i++) b[`q_0_${i}`] = [-.35 * sit, 0, 0]
    pose.smile = .45
  }
  return pose
}
