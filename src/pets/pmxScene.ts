import { AmbientLight, Box3, DirectionalLight, Group, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import type { loadPmxModel } from './pmxModel'
import { blendPose } from './pose'
import type { PetAction, PetPose, PetSceneFactory } from './types'

interface SceneOptions {
  id: string; load: (signal: AbortSignal) => Promise<LoadedModel>; pose: (action: PetAction, seconds: number, reduced: boolean) => PetPose
  durations: Partial<Record<PetAction, number>>; lights: { ambient: number; key: number; rim: number; fill: number }
  height?: number; cameraY?: number; cameraTop?: number; cameraBottom?: number
}
type LoadedModel = Awaited<ReturnType<typeof loadPmxModel>>

export const createPmxScene = (options: SceneOptions): PetSceneFactory => async (canvas, signal, onFinish) => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setClearColor(0, 0)
  let model: LoadedModel
  try { model = await options.load(signal); if (signal.aborted) { model.dispose(); signal.throwIfAborted() } } catch (error) { renderer.dispose(); renderer.forceContextLoss(); throw error }
  const { mesh, data } = model
  const scene = new Scene(), actor = new Group()
  // Geometry's morph-expanded bounds include unused extreme expressions. Frame the neutral body.
  const box = new Box3().setFromArray(mesh.geometry.getAttribute('position').array), height = box.max.y - box.min.y
  const scale = (options.height ?? 2.1) / height
  mesh.position.set(-(box.max.x + box.min.x) / 2, -box.min.y, 0)
  actor.add(mesh); actor.scale.setScalar(scale); scene.add(actor)
  scene.add(new AmbientLight(0xffffff, options.lights.ambient))
  const light = new DirectionalLight(0xfff7ed, options.lights.key); light.position.set(-2, 4, 5); scene.add(light)
  const rim = new DirectionalLight(0xb9dfff, options.lights.rim); rim.position.set(3, 2, -2); scene.add(rim)
  const fill = new DirectionalLight(0xffffff, options.lights.fill); fill.position.set(0, 1.5, 6); scene.add(fill)
  const camera = new OrthographicCamera(-1, 1, 2.25, -.15, .1, 100)
  const cameraY = options.cameraY ?? 1.05
  camera.position.set(0, cameraY, 10); camera.lookAt(0, cameraY, 0)
  // Camera coordinates are centered at y=1.05; frame the entire standing character.
  camera.top = options.cameraTop ?? 1.2; camera.bottom = options.cameraBottom ?? -1.2
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let action: PetAction = 'idle', elapsed = 0, frame = 0, last = 0, disposed = false, finishTimer = 0
  let lastPose = options.pose('idle', 0, media.matches), fromPose = lastPose
  const grants = data.bones.map((bone, index) => ({ grant: bone.grant, index })).filter(entry => entry.grant?.affectRotation)
  function draw() {
    const target = options.pose(action, elapsed, media.matches)
    const pose = media.matches ? target : blendPose(fromPose, target, Math.min(1, elapsed / .3))
    lastPose = pose
    mesh.skeleton.bones.forEach(bone => bone.rotation.set(...(pose.bones[bone.name] ?? [0, 0, 0])))
    for (const { grant, index } of grants) {
      if (!pose.bones[mesh.skeleton.bones[index].name]) mesh.skeleton.bones[index].quaternion.slerp(mesh.skeleton.bones[grant!.parentIndex].quaternion, grant!.ratio)
    }
    actor.rotation.y = pose.yaw
    actor.rotation.z = pose.roll ?? 0
    actor.position.set(pose.x, pose.y, 0)
    const squash = pose.scale ?? [1, 1, 1]; actor.scale.set(squash[0] * scale, squash[1] * scale, squash[2] * scale)
    const morph = (name: string, value: number) => { const index = mesh.morphTargetDictionary?.[name]; if (index !== undefined) mesh.morphTargetInfluences![index] = value }
    mesh.morphTargetInfluences?.fill(0)
    morph('腰を隠す', 1); morph('にこり', pose.smile); morph('微笑', pose.smile * .45); morph('まばたき', pose.blink); morph('笑い', action === 'pet' ? .35 : 0); morph('あ', pose.mouth)
    for (const [name, value] of Object.entries(pose.morphs ?? {})) morph(name, value)
    renderer.render(scene, camera)
    canvas.dataset.motion = media.matches ? 'reduced' : 'animated'; canvas.dataset.action = action; canvas.dataset.yaw = pose.yaw.toFixed(3)
    canvas.dataset.pet = options.id; canvas.dataset.lift = pose.y.toFixed(3); canvas.dataset.head = (pose.bones['頭']?.[1] ?? 0).toFixed(3)
    canvas.dataset.arm = (pose.bones['右腕']?.[2] ?? 0).toFixed(3)
    const weight = (name: string) => mesh.morphTargetInfluences?.[mesh.morphTargetDictionary?.[name] ?? -1] ?? 0
    canvas.dataset.eyeSmile = weight('笑い').toFixed(3); canvas.dataset.blink = weight('まばたき').toFixed(3); canvas.dataset.softSmile = weight('微笑').toFixed(3)
  }
  function tick(now: number) {
    if (disposed || document.hidden || media.matches) return
    frame = requestAnimationFrame(tick)
    if (last && now - last < 1000 / (action === 'idle' ? 20 : 30)) return
    if (last) elapsed += Math.min(.15, (now - last) / 1000)
    last = now
    if (action !== 'idle' && elapsed >= (options.durations[action] ?? Infinity)) { fromPose = lastPose; action = 'idle'; elapsed = 0; onFinish() }
    safeDraw()
  }
  function resume() {
    cancelAnimationFrame(frame); clearTimeout(finishTimer); last = 0
    if (!disposed && !document.hidden) {
      if (!safeDraw()) return
      if (!media.matches) frame = requestAnimationFrame(tick)
      else if (action !== 'idle' && Number.isFinite(options.durations[action])) finishTimer = window.setTimeout(() => { action = 'idle'; elapsed = 0; safeDraw(); onFinish() }, 2500)
    }
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height || disposed) return
    renderer.setSize(width, height, false); camera.left = -(camera.top - camera.bottom) / 2 * width / height; camera.right = -camera.left; camera.updateProjectionMatrix(); draw()
  }
  const observer = new ResizeObserver(() => { try { resize() } catch { fail() } }); observer.observe(canvas)
  const contextLost = (event: Event) => { if (!disposed) { event.preventDefault(); canvas.dispatchEvent(new CustomEvent('pet-render-error')) } }
  canvas.addEventListener('webglcontextlost', contextLost)
  document.addEventListener('visibilitychange', resume); media.addEventListener('change', resume)
  function dispose() {
    if (disposed) return
    disposed = true; cancelAnimationFrame(frame); clearTimeout(finishTimer); observer.disconnect()
    document.removeEventListener('visibilitychange', resume); media.removeEventListener('change', resume); canvas.removeEventListener('webglcontextlost', contextLost)
    model.dispose(); renderer.dispose(); renderer.forceContextLoss()
  }
  function fail() { dispose(); canvas.dispatchEvent(new CustomEvent('pet-render-error')) }
  function safeDraw() { try { draw(); return true } catch { fail(); return false } }
  try { resize(); resume() } catch (error) { dispose(); throw error }
  if (disposed) throw new Error('Renderer unavailable')
  return {
    setAction(next) {
      if (next === 'idle' && action === 'idle') return
      fromPose = lastPose; action = options.durations[next] === undefined ? 'idle' : next; elapsed = 0; clearTimeout(finishTimer)
      resume()
    },
    dispose,
  }
}
