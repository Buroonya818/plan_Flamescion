import { afterEach, describe, expect, it, vi } from 'vitest'
import { chooseIdleAction, idleDelay, IDLE_MIN_MS, startIdleTimer } from './idle'
import { kianaPose, KIANA_SECONDS } from './kianaMotion'
import { blendPose } from './pose'
import { petPose } from './motion'
import { petById } from './registry'
import { readPetPreference } from './preferences'
import { FOCALORS_LIGHTS, KIANA_LIGHTS } from './lighting'
import type { PetAction } from './types'

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })
describe('Kiana independent choreography and idle behavior', () => {
  it('registers five distinct Kiana actions, own copy and a local-only lazy scene', () => {
    const kiana = petById('qkiana')
    expect(kiana.localOnly).toBe(true)
    expect(kiana.actions.map(a => a.id)).toEqual(['hi', 'happy', 'ecstatic', 'dance', 'sit'])
    expect(kiana.tapAction).toBe('hi'); expect(kiana.lines.idle[0]).toContain('琪亚娜')
    expect(kiana.credits.join('')).toContain('神帝宇')
  })
  it('waves the right arm and hand rather than reusing the Focalors bow', () => {
    expect(kianaPose('hi', 1).bones['右腕'][2]).toBeLessThan(-1)
    expect(kianaPose('hi', 1).bones['右手首']).not.toEqual(kianaPose('hi', 1.2).bones['右手首'])
    expect(kianaPose('dance', 7).yaw).not.toBeCloseTo(petPose('dance', 7).yaw)
    expect(Math.abs(kianaPose('dance', 7).yaw)).toBeLessThan(.2)
  })
  it('makes super-happy hops observably higher than happy hops, keeping the dance in place', () => {
    const peak = (action: PetAction) => Math.max(...Array.from({ length: 300 }, (_, i) => kianaPose(action, i / 100).y))
    expect(peak('ecstatic')).toBeGreaterThan(peak('happy') * 1.8)
    for (let t = 0; t < 10; t += .03) { const pose = kianaPose('dance', t); expect(pose.x).toBe(0); expect(pose.y).toBeLessThanOrEqual(.06) }
  })
  it('fully closes both happy smiles throughout the action without stacking eye morphs, including transitions and reduced motion', () => {
    for (const action of ['happy', 'ecstatic'] as const) for (const reduced of [false, true]) {
      for (let t = 0; t < KIANA_SECONDS[action]!; t += .07) {
        const pose = kianaPose(action, t, reduced)
        expect(pose.blink).toBe(0)
        expect(pose.morphs).toEqual({ '笑い': 1, 'まばたき': 0, '微笑': 0 })
        const from = { ...kianaPose('idle', 4.5), blink: 1 }
        expect(blendPose(from, pose, t / KIANA_SECONDS[action]!).morphs).toEqual(pose.morphs)
      }
    }
    expect(kianaPose('idle', 0).morphs?.['笑い'] ?? 0).toBe(0)
  })
  it('holds a true seated leg pose with a swaying head until stood up, and never auto-selects sitting', () => {
    expect(KIANA_SECONDS.sit).toBe(Infinity)
    const pose = kianaPose('sit', 3)
    expect(pose.y).toBeLessThan(-.2); expect(pose.bones['左足'][0]).toBeLessThan(-1)
    expect(pose.bones['頭']).not.toEqual(kianaPose('sit', 4).bones['頭'])
    expect(chooseIdleAction(['idle', 'sit'], null)).toBe(null)
  })
  it('keeps every reduced-motion pose stationary and every sampled bone value finite', () => {
    for (const action of ['idle', 'hi', 'happy', 'ecstatic', 'dance', 'sit'] as const) {
      expect(kianaPose(action, 1, true)).toEqual(kianaPose(action, 20, true))
      for (let t = 0; t < 12; t += .17) expect(Object.values(kianaPose(action, t).bones).flat().every(Number.isFinite)).toBe(true)
    }
  })
  it('blends sitting to standing without teleporting, and does not spin backwards after a full waltz', () => {
    const sitting = kianaPose('sit', 3), standing = kianaPose('idle', 0)
    expect(blendPose(sitting, standing, .5).y).toBeCloseTo(sitting.y / 2)
    expect(blendPose(petPose('dance', 18), petPose('idle', 0), .5).yaw).toBeCloseTo(0)
  })
  it('further brightens Kiana while preserving Focalors lighting and bounded highlights', () => {
    expect(FOCALORS_LIGHTS).toEqual({ ambient: 1.35, key: 1.2, rim: .4, fill: .45 })
    expect(KIANA_LIGHTS.ambient).toBeGreaterThan(1.4); expect(KIANA_LIGHTS.ambient).toBeLessThanOrEqual(1.7)
    expect(KIANA_LIGHTS.key).toBeGreaterThan(1.2); expect(KIANA_LIGHTS.key).toBeLessThanOrEqual(1.4)
    expect(KIANA_LIGHTS.fill).toBeGreaterThan(.45); expect(KIANA_LIGHTS.fill).toBeLessThanOrEqual(.7)
    expect(KIANA_LIGHTS.ambient + KIANA_LIGHTS.key + KIANA_LIGHTS.fill).toBeLessThan(3.8)
  })
  it('keeps legacy local settings compatible and remembers an explicit auto-off choice', () => {
    expect(readPetPreference({ getItem: () => '{"version":1,"open":true,"id":"qkiana","auto":false}' })).toMatchObject({ auto: false, id: 'qkiana' })
    expect(readPetPreference({ getItem: () => '{"version":1,"id":"focalors"}' }).auto).toBe(true)
    expect(idleDelay(() => 0)).toBe(IDLE_MIN_MS); expect(idleDelay(() => 1)).toBeLessThan(48000)
    expect(chooseIdleAction(['hi', 'happy'], 'hi', () => 0)).toBe('happy')
  })
  it('uses one cancellable idle timer, skips blocked interactions and starts fresh after visibility changes', () => {
    vi.useFakeTimers()
    const document = new EventTarget() as EventTarget & { hidden: boolean }; document.hidden = false; vi.stubGlobal('document', document)
    const clock = { setTimeout: windowlessTimeout, clearTimeout: (id: number) => clearTimeout(id) }
    function windowlessTimeout(handler: TimerHandler, timeout?: number) { return setTimeout(handler as () => void, timeout) as unknown as number }
    let allowed = false
    const run = vi.fn(), stop = startIdleTimer({ eligible: () => allowed, run, random: () => 0, clock })
    vi.advanceTimersByTime(24000); expect(run).not.toHaveBeenCalled()
    allowed = true; document.hidden = true; document.dispatchEvent(new Event('visibilitychange'))
    vi.advanceTimersByTime(120000); expect(run).not.toHaveBeenCalled()
    document.hidden = false; document.dispatchEvent(new Event('visibilitychange'))
    vi.advanceTimersByTime(23999); expect(run).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1); expect(run).toHaveBeenCalledTimes(1)
    stop(); vi.advanceTimersByTime(120000); expect(run).toHaveBeenCalledTimes(1)
  })
})
