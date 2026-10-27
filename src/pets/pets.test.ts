import { describe, expect, it } from 'vitest'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { clampPet, clampPetDock, PET_KEY, readPetPreference } from './preferences'
import { ACTION_SECONDS, DANCE_SECONDS, petPose, WALTZ } from './motion'
import { PETS, petById } from './registry'
import type { PetAction } from './types'

describe('experimental pet companion', () => {
  it('defaults off and rejects corrupt, obsolete or blocked local preferences', () => {
    for (const raw of [null, '{', '{}', '{"version":99,"open":true}']) expect(readPetPreference({ getItem: () => raw }).open).toBe(false)
    expect(readPetPreference({ getItem: () => { throw new Error('blocked') } }).position).toBe(null)
    const saved = readPetPreference({ getItem: key => { expect(key).toBe(PET_KEY); return '{"version":1,"open":true,"id":"other","position":{"x":32,"y":64}}' } })
    expect(saved).toEqual({ open: true, id: 'other', position: { x: 32, y: 64 }, auto: true, dockY: null })
    expect(readPetPreference({ getItem: () => '{"version":1,"position":{"x":"32","y":4}}' }).position).toBe(null)
  })
  it('reads optional closed-stage dock position without changing old preferences and clamps only vertically', () => {
    for (const dockY of [null, '8', {}, true]) expect(readPetPreference({ getItem: () => JSON.stringify({ version: 1, dockY }) }).dockY).toBeNull()
    expect(readPetPreference({ getItem: () => '{"version":1,"dockY":123,"auto":false}' })).toMatchObject({ dockY: 123, auto: false })
    expect(clampPetDock(-999, 740, 100)).toBe(8)
    expect(clampPetDock(9999, 740, 100)).toBe(632)
    expect(clampPetDock(120, 740, 100)).toBe(120)
    expect(clampPetDock(120, 90, 100)).toBe(8)
  })
  it('clamps dragged, restored and resized positions inside the viewport', () => {
    expect(clampPet({ x: -200, y: 2000 }, { width: 320, height: 740 }, { width: 248, height: 500 })).toEqual({ x: 8, y: 232 })
    expect(clampPet({ x: 900, y: -500 }, { width: 1440, height: 1080 }, { width: 264, height: 500 })).toEqual({ x: 900, y: 8 })
    expect(clampPet({ x: 2, y: 2 }, { width: 200, height: 200 }, { width: 248, height: 500 })).toEqual({ x: 8, y: 8 })
  })
  it('exposes a stable registry with a safe fallback, without eager renderer loading', () => {
    expect(new Set(PETS.map(p => p.id)).size).toBe(PETS.length)
    expect(petById('missing')).toBe(PETS[0]); expect(petById(null).id).toBe('focalors')
    expect(PETS[0].loadScene).toBeTypeOf('function')
  })
  it('keeps author attribution while showing no extra credit paragraphs for either companion', () => {
    for (const pet of PETS) expect(pet.credits).toHaveLength(1)
    expect(petById('focalors').credits[0]).toContain('HoYoverse')
    expect(petById('qkiana').credits[0]).toContain('神帝宇')
  })
  it('uses an ordered finite waltz with open arms, light steps, two turns and a final bow', () => {
    expect(WALTZ[0].t).toBe(0); expect(WALTZ.at(-1)!.t).toBe(DANCE_SECONDS)
    expect(WALTZ.every((frame, index) => index === 0 || frame.t > WALTZ[index - 1].t)).toBe(true)
    expect(petPose('dance', 7).yaw).toBeCloseTo(Math.PI * 2)
    expect(petPose('dance', 12).yaw).toBeCloseTo(Math.PI * 4)
    expect(petPose('dance', 4).bones['左腕'][2]).toBeGreaterThan(0)
    expect(petPose('dance', 16).bones['上半身'][0]).toBeGreaterThan(.3)
    expect(petPose('dance', 18).bones['上半身'][0]).toBe(0)
  })
  it('has finite continuous poses and bounded steps across every transition', () => {
    for (let t = 0; t <= DANCE_SECONDS; t += .03) {
      const a = petPose('dance', t), b = petPose('dance', t + .001)
      expect(Number.isFinite(a.yaw)).toBe(true)
      expect(Math.abs(a.yaw - b.yaw)).toBeLessThan(.02)
      expect(Math.abs(a.x)).toBeLessThanOrEqual(.08); expect(a.y).toBeLessThanOrEqual(.03)
    }
  })
  it('provides distinct expressions, finite interactions and stationary reduced-motion poses', () => {
    for (const action of ['idle', 'pet', 'dance', 'cake', 'applause'] as PetAction[]) {
      expect(petPose(action, 1, true)).toEqual(petPose(action, 10, true))
      expect(ACTION_SECONDS[action]).toBeGreaterThan(0)
    }
    expect(petPose('pet', 1).smile).toBeGreaterThan(petPose('idle', 1).smile)
    expect(petPose('cake', 1).mouth).toBeGreaterThan(0)
  })
  it('permits only the approved main production build and blocks test, previews and unknown contexts', () => {
    expect(readFileSync('netlify.toml', 'utf8')).toContain('node scripts/experimental-deploy-guard.mjs && npm run build')
    for (const [branch, context, status] of [['main', 'production', 0], ['test', 'production', 1], ['test', 'branch-deploy', 1], ['main', 'deploy-preview', 1], ['', '', 1]] as const) {
      const run = spawnSync(process.execPath, ['scripts/experimental-deploy-guard.mjs'], { encoding: 'utf8', env: { ...process.env, BRANCH: branch, CONTEXT: context } })
      expect(run.status).toBe(status)
      if (status) expect(run.stderr).toContain('Deployment blocked')
    }
  })
})
