import { MMDParser } from '@noname0310/mmd-parser'
import type { Pmx, VertexMorph } from '@noname0310/mmd-parser'
import { Bone, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, MeshToonMaterial, Skeleton, SkinnedMesh, SRGBColorSpace, Texture, Uint16BufferAttribute } from 'three'

const modelUrl = new URL('../../Pets/Fukaluosi/芙卡洛斯.pmx', import.meta.url).href
const textures = [
  new URL('../../Pets/Fukaluosi/Texture2D/Avatar_Girl_Sword_Funingna_Tex_Face_Diffuse.png', import.meta.url).href,
  new URL('../../Pets/Fukaluosi/Texture2D/Avatar_Girl_Undefined_Xguniang_Tex_Body_Diffuse.png', import.meta.url).href,
  new URL('../../Pets/Fukaluosi/Texture2D/Avatar_Girl_Undefined_Xguniang_Tex_Hair_Diffuse.png', import.meta.url).href,
]
// Only useful facial expressions and the model author's waist correction are uploaded to GPU.
const MORPHS = ['にこり', 'まばたき', '笑い', 'あ', '腰を隠す']
export function buildFocalorsGeometry(data: Pmx) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(data.vertices.flatMap(v => v.position), 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(data.vertices.flatMap(v => v.normal), 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(data.vertices.flatMap(v => v.uv), 2))
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(data.vertices.flatMap(v => Array.from({ length: 4 }, (_, i) => Math.max(0, v.skinIndices[i] ?? 0))), 4))
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(data.vertices.flatMap(v => Array.from({ length: 4 }, (_, i) => v.skinWeights[i] ?? 0)), 4))
  geometry.setIndex(data.faces.flatMap(face => face.indices))
  let start = 0
  data.materials.forEach((material, index) => { geometry.addGroup(start, material.faceCount * 3, index); start += material.faceCount * 3 })
  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = data.morphs.filter(m => m.type === 1 && MORPHS.includes(m.name)).map(morph => {
    const delta = new Float32Array(data.vertices.length * 3)
    for (const element of morph.elements as VertexMorph[]) delta.set(element.position, element.index * 3)
    const attribute = new Float32BufferAttribute(delta, 3); attribute.name = morph.name; return attribute
  })
  geometry.computeBoundingBox(); geometry.computeBoundingSphere()
  return geometry
}

export async function loadFocalors(signal: AbortSignal) {
  const maps: Texture[] = []
  let mesh: SkinnedMesh<BufferGeometry, MeshToonMaterial[]> | undefined
  let geometry: BufferGeometry | undefined
  try {
    const response = await fetch(modelUrl, { signal }); if (!response.ok) throw new Error('Model unavailable')
    const data = MMDParser.parsePmx(await response.arrayBuffer(), true)
    // Promise.allSettled ensures every in-flight bitmap is tracked before any cleanup.
    const results = await Promise.allSettled(textures.map(async url => {
      const response = await fetch(url, { signal }); if (!response.ok) throw new Error('Texture unavailable')
      const bitmap = await createImageBitmap(await response.blob())
      const texture = new Texture(bitmap); texture.flipY = false; texture.colorSpace = SRGBColorSpace; texture.needsUpdate = true
      maps.push(texture); return texture
    }))
    signal.throwIfAborted()
    const loaded = results.map(result => { if (result.status === 'rejected') throw result.reason; return result.value })
    geometry = buildFocalorsGeometry(data)
    const materials = data.materials.map(m => new MeshToonMaterial({ name: m.name, color: new Color().fromArray(m.diffuse), map: loaded[m.textureIndex], opacity: m.diffuse[3], transparent: m.diffuse[3] < 1, alphaTest: .3, side: DoubleSide }))
    mesh = new SkinnedMesh(geometry, materials)
    const bones = data.bones.map(b => { const bone = new Bone(); bone.name = b.name; bone.position.fromArray(b.position); return bone })
    // Subtract absolute parent coordinates, not already-local positions.
    data.bones.forEach((b, i) => { bones[i].position.fromArray(b.position); if (b.parentIndex >= 0) bones[i].position.sub({ x: data.bones[b.parentIndex].position[0], y: data.bones[b.parentIndex].position[1], z: data.bones[b.parentIndex].position[2] }) })
    data.bones.forEach((b, i) => { if (b.parentIndex >= 0) bones[b.parentIndex].add(bones[i]); else mesh!.add(bones[i]) })
    mesh.bind(new Skeleton(bones)); mesh.normalizeSkinWeights(); mesh.frustumCulled = false
    const dispose = () => { mesh!.skeleton.dispose(); geometry!.dispose(); materials.forEach(m => m.dispose()); maps.forEach(t => { t.dispose(); (t.image as ImageBitmap).close() }) }
    return { mesh, data, dispose }
  } catch (error) {
    mesh?.skeleton?.dispose(); geometry?.dispose(); mesh?.material.forEach(m => m.dispose())
    maps.forEach(t => { t.dispose(); (t.image as ImageBitmap).close() })
    throw error
  }
}
