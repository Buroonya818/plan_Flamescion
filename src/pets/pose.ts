import type { PetPose, Rotation } from './types'

export function blendPose(from: PetPose, to: PetPose, progress: number): PetPose {
  if (progress >= 1) return to
  const t = Math.max(0, progress), mix = (a: number, b: number) => a + (b - a) * t
  const vector = (a: Rotation, b: Rotation): Rotation => [mix(a[0], b[0]), mix(a[1], b[1]), mix(a[2], b[2])]
  const names = new Set([...Object.keys(from.bones), ...Object.keys(to.bones)])
  const yaw = to.yaw + Math.atan2(Math.sin(from.yaw - to.yaw), Math.cos(from.yaw - to.yaw))
  return { ...to, yaw: mix(yaw, to.yaw), x: mix(from.x, to.x), y: mix(from.y, to.y), roll: mix(from.roll ?? 0, to.roll ?? 0),
    scale: vector(from.scale ?? [1, 1, 1], to.scale ?? [1, 1, 1]),
    bones: Object.fromEntries([...names].map(name => [name, vector(from.bones[name] ?? [0, 0, 0], to.bones[name] ?? [0, 0, 0])])),
    smile: mix(from.smile, to.smile), blink: mix(from.blink, to.blink), mouth: mix(from.mouth, to.mouth),
  }
}
