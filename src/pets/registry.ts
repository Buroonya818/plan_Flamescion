import type { PetDefinition } from './types'

/** Add an adapter here to offer another pet; no application data or account API is involved. */
export const PETS: readonly PetDefinition[] = [
  { id: 'focalors', name: '芙卡洛斯', loadScene: () => import('./focalorsScene').then(module => module.createFocalorsScene) },
]
export const petById = (id: unknown) => PETS.find(pet => pet.id === id) ?? PETS[0]
