import { AmbientLight, DirectionalLight, Group, OrthographicCamera, Scene, WebGLRenderer } from 'three'
import { loadFocalors } from './focalorsModel'
import { ACTION_SECONDS, petPose } from './motion'
import type { PetAction, PetSceneFactory } from './types'

export const createFocalorsScene: PetSceneFactory = async (canvas, signal, onFinish) => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); renderer.setClearColor(0, 0)
  let model: Awaited<ReturnType<typeof loadFocalors>>
  try { model = await loadFocalors(signal) } catch (error) { renderer.dispose(); renderer.forceContextLoss(); throw error }
  const { mesh, data } = model
  const scene = new Scene(), actor = new Group()
  const box = mesh.geometry.boundingBox!, height = box.max.y - box.min.y
  const scale = 2.1 / height
  mesh.position.set(-(box.max.x + box.min.x) / 2, -box.min.y, 0)
  actor.add(mesh); actor.scale.setScalar(scale); scene.add(actor)
  scene.add(new AmbientLight(0xffffff, .85))
  const light = new DirectionalLight(0xfff7ed, .9); light.position.set(-2, 4, 5); scene.add(light)
  const rim = new DirectionalLight(0xb9dfff, .4); rim.position.set(3, 2, -2); scene.add(rim)
  const camera = new OrthographicCamera(-1, 1, 2.25, -.15, .1, 100)
  camera.position.set(0, 1.05, 10); camera.lookAt(0, 1.05, 0)
  // Camera coordinates are centered at y=1.05; frame the entire standing character.
  camera.top = 1.2; camera.bottom = -1.2
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let action: PetAction = 'idle', elapsed = 0, frame = 0, last = 0, disposed = false, finishTimer = 0
  const grants = data.bones.map((bone, index) => ({ grant: bone.grant, index })).filter(entry => entry.grant?.affectRotation)
  function draw() {
    const pose = petPose(action, elapsed, media.matches)
    mesh.skeleton.bones.forEach(bone => bone.rotation.set(...(pose.bones[bone.name] ?? [0, 0, 0])))
    for (const { grant, index } of grants) {
      if (!pose.bones[mesh.skeleton.bones[index].name]) mesh.skeleton.bones[index].quaternion.slerp(mesh.skeleton.bones[grant!.parentIndex].quaternion, grant!.ratio)
    }
    actor.rotation.y = pose.yaw
    actor.position.set(pose.x, pose.y, 0)
    const morph = (name: string, value: number) => { const index = mesh.morphTargetDictionary?.[name]; if (index !== undefined) mesh.morphTargetInfluences![index] = value }
    morph('腰を隠す', 1); morph('にこり', pose.smile); morph('まばたき', pose.blink); morph('笑い', action === 'pet' ? .35 : 0); morph('あ', pose.mouth)
    renderer.render(scene, camera)
    canvas.dataset.motion = media.matches ? 'reduced' : 'animated'; canvas.dataset.action = action; canvas.dataset.yaw = pose.yaw.toFixed(3)
  }
  function tick(now: number) {
    if (disposed || document.hidden || media.matches) return
    frame = requestAnimationFrame(tick)
    if (last && now - last < 1000 / (action === 'idle' ? 20 : 30)) return
    if (last) elapsed += Math.min(.15, (now - last) / 1000)
    last = now
    if (action !== 'idle' && elapsed >= ACTION_SECONDS[action]) { action = 'idle'; elapsed = 0; onFinish() }
    draw()
  }
  function resume() {
    cancelAnimationFrame(frame); clearTimeout(finishTimer); last = 0
    if (!disposed && !document.hidden) {
      draw()
      if (!media.matches) frame = requestAnimationFrame(tick)
      else if (action !== 'idle') finishTimer = window.setTimeout(() => { action = 'idle'; elapsed = 0; draw(); onFinish() }, 2500)
    }
  }
  function resize() {
    const { width, height } = canvas.getBoundingClientRect()
    if (!width || !height || disposed) return
    renderer.setSize(width, height, false); camera.left = -1.2 * width / height; camera.right = -camera.left; camera.updateProjectionMatrix(); draw()
  }
  const observer = new ResizeObserver(resize); observer.observe(canvas)
  const contextLost = (event: Event) => { if (!disposed) { event.preventDefault(); canvas.dispatchEvent(new CustomEvent('pet-render-error')) } }
  canvas.addEventListener('webglcontextlost', contextLost)
  document.addEventListener('visibilitychange', resume); media.addEventListener('change', resume)
  resize(); resume()
  return {
    setAction(next) {
      action = next; elapsed = 0; clearTimeout(finishTimer)
      resume()
    },
    dispose() {
      disposed = true; cancelAnimationFrame(frame); clearTimeout(finishTimer); observer.disconnect()
      document.removeEventListener('visibilitychange', resume); media.removeEventListener('change', resume); canvas.removeEventListener('webglcontextlost', contextLost)
      model.dispose(); renderer.dispose(); renderer.forceContextLoss()
    },
  }
}
