export type PetAction = 'idle' | 'pet' | 'dance' | 'cake' | 'applause'
export interface PetScene {
  setAction: (action: PetAction) => void
  dispose: () => void
}
export type PetSceneFactory = (canvas: HTMLCanvasElement, signal: AbortSignal, onFinish: () => void) => Promise<PetScene>
export interface PetDefinition {
  id: string
  name: string
  loadScene: () => Promise<PetSceneFactory>
}
