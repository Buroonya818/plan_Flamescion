export const PET_KEY = 'flamescion.pet.v1'
export interface Position { x: number; y: number }
export interface PetPreference { open: boolean; id: string; position: Position | null; auto: boolean; dockY: number | null }
export const defaultPreference = (): PetPreference => ({ open: false, id: 'focalors', position: null, auto: true, dockY: null })
export function readPetPreference(storage: Pick<Storage, 'getItem'>): PetPreference {
  try {
    const value = JSON.parse(storage.getItem(PET_KEY) ?? 'null')
    if (!value || value.version !== 1) return defaultPreference()
    const p = value.position
    return { open: value.open === true, id: typeof value.id === 'string' ? value.id : 'focalors', position: p && Number.isFinite(p.x) && Number.isFinite(p.y) ? { x: p.x, y: p.y } : null, auto: value.auto !== false, dockY: typeof value.dockY === 'number' && Number.isFinite(value.dockY) ? value.dockY : null }
  } catch { return defaultPreference() }
}
export const clampPetDock = (y: number, height: number, size: number) => Math.min(Math.max(8, height - size - 8), Math.max(8, y))
export function clampPet(position: Position, viewport: { width: number; height: number }, size: { width: number; height: number }): Position {
  return { x: Math.min(Math.max(8, viewport.width - size.width - 8), Math.max(8, position.x)), y: Math.min(Math.max(8, viewport.height - size.height - 8), Math.max(8, position.y)) }
}
