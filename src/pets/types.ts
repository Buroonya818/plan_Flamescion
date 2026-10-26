export type PetAction = 'idle' | 'pet' | 'dance' | 'cake' | 'applause' | 'hi' | 'happy' | 'ecstatic' | 'sit'
export type Rotation = [number, number, number]
export interface PetPose {
  yaw: number; x: number; y: number; bones: Record<string, Rotation>; smile: number; blink: number; mouth: number
  roll?: number; scale?: Rotation; morphs?: Record<string, number>
}
export interface PetScene {
  setAction: (action: PetAction) => void
  dispose: () => void
}
export type PetSceneFactory = (canvas: HTMLCanvasElement, signal: AbortSignal, onFinish: () => void) => Promise<PetScene>
export interface PetDefinition {
  id: string
  name: string
  actions: readonly { id: PetAction; label: string; symbol: string }[]
  tapAction: PetAction
  randomActions: readonly PetAction[]
  lines: Partial<Record<PetAction, readonly string[]>> & { idle: readonly [string, string] }
  credits: readonly string[]
  localOnly?: boolean
  loadScene: () => Promise<PetSceneFactory>
}
