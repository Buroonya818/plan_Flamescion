import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import earthTexture from '../assets/sailing-earth.png'
import type { GeoPoint, SailingRoute } from '../lib/sailing'
import { globePoint, sailingArc } from '../lib/sailing'
import { Localized, tf, tr } from '../lib/i18n'
import { universityBrandingById } from '../lib/universityBranding'
import { UniversityMark } from './UniversityMark'

interface GlobeProps { origin: GeoPoint; routes: readonly SailingRoute[]; color: string; animate: boolean; focus: GeoPoint | null; selected: string | null; onSelect: (id: string) => void }
let earthImage: Promise<HTMLImageElement> | undefined
function loadEarthImage() {
  return earthImage ??= new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image(); image.decoding = 'async'; image.onload = () => resolve(image); image.onerror = () => { earthImage = undefined; reject(new Error('Local texture unavailable')) }; image.src = earthTexture
  })
}

/** Local 3D is optional. No idle RAF, online geocoding, external textures or telemetry. */
export function SailingGlobe({ origin, routes, color, animate, focus, selected, onSelect }: GlobeProps) {
  const host = useRef<HTMLDivElement>(null), labels = useRef(new Map<string, HTMLButtonElement>())
  const actions = useRef<{ zoom: (factor: number) => void; focus: (point: GeoPoint) => void; key: (key: string) => boolean; animate: () => void; select: () => void } | null>(null)
  const current = useRef({ animate, focus, selected }); current.current = { animate, focus, selected }
  const [failed, setFailed] = useState(false), [loading, setLoading] = useState(true), [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const container = host.current
    if (!container) return
    let active = true, cleanup = () => {}
    setLoading(true); setFailed(false)
    void loadEarthImage().then(image => {
      if (!active) return
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
      // Register each resource as it is acquired: setup can fail before the first frame.
      const releases = [() => renderer.domElement.remove(), () => renderer.forceContextLoss(), () => renderer.dispose()]
      cleanup = () => { for (const release of releases.splice(0).reverse()) { try { release() } catch { /* Continue releasing other resources after a GPU/driver failure. */ } } }
      const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 30), controls = new OrbitControls(camera, renderer.domElement)
      releases.push(() => controls.dispose())
      let frame = 0, disposed = false, onscreen = true, width = 1, height = 1, previous = 0, elapsed = current.current.animate ? 0 : 2600, labelsDirty = true, dirty = true, fitDistance = 4.1, renders = 0
      let tween: { from: THREE.Vector3; rotation: THREE.Quaternion; fromDistance: number; toDistance: number; started: number } | null = null
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
      releases.push(() => { disposed = true; if (frame) cancelAnimationFrame(frame); frame = 0; actions.current = null; container.dataset.idle = 'true' })
      const geometry = <T extends THREE.BufferGeometry>(value: T) => { releases.push(() => value.dispose()); return value }
      const material = <T extends THREE.Material>(value: T) => { releases.push(() => value.dispose()); return value }
      controls.enablePan = false; controls.enableDamping = !reduce.matches; controls.dampingFactor = .12; controls.minDistance = 2.1; controls.maxDistance = 6; controls.rotateSpeed = .6
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace
      container.append(renderer.domElement)
      // Geometry remains 128×96; the shared local texture remains 3072×1536 / Natural Earth 1:50m.
      const texture = new THREE.Texture(image); releases.push(() => texture.dispose()); texture.colorSpace = THREE.SRGBColorSpace; texture.needsUpdate = true
      scene.add(new THREE.Mesh(geometry(new THREE.SphereGeometry(1, 128, 96)), material(new THREE.MeshBasicMaterial({ map: texture }))))
      const pointGeometry = geometry(new THREE.SphereGeometry(.01, 10, 8)), pointMaterial = material(new THREE.MeshBasicMaterial({ color }))
      const originMark = new THREE.Mesh(geometry(new THREE.SphereGeometry(.018, 14, 10)), material(new THREE.MeshBasicMaterial({ color: '#a75d24' })))
      originMark.position.fromArray(globePoint(origin, 1.014)); scene.add(originMark)
      const cone = geometry(new THREE.ConeGeometry(.013, .04, 6)), up = new THREE.Vector3(0, 1, 0)
      const paths = routes.map(route => {
        const curve = new THREE.CatmullRomCurve3(sailingArc(origin, route.location).map(point => new THREE.Vector3(...point)))
        const tube = geometry(new THREE.TubeGeometry(curve, 96, .003, 4, false)), ink = material(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .86 }))
        const line = new THREE.Mesh(tube, ink), arrow = new THREE.Mesh(cone, ink), dot = new THREE.Mesh(pointGeometry, pointMaterial)
        dot.position.fromArray(globePoint(route.location, 1.012)); scene.add(line, arrow, dot)
        return { id: route.id, curve, tube, ink, arrow, point: dot.position.clone() }
      })
      const animated = () => current.current.animate && !reduce.matches && elapsed < 2600
      const placeLabels = () => {
        const occupied: { x: number; y: number }[] = [], direction = camera.position.clone().normalize()
        const ordered = [...paths].sort((a, b) => Number(b.id === current.current.selected) - Number(a.id === current.current.selected))
        for (const path of ordered) {
          const element = labels.current.get(path.id)
          if (!element) continue
          const projected = path.point.clone().project(camera), front = path.point.clone().normalize().dot(direction) > .1
          const x = (projected.x + 1) * width / 2, y = (1 - projected.y) * height / 2
          let position: { x: number; y: number } | undefined
          if (front && projected.z >= -1 && projected.z <= 1) for (const [dx, dy] of [[0, 0], [0, -38], [0, 38], [-38, 0], [38, 0], [-38, -38], [38, -38]]) {
            const candidate = { x: x + dx, y: y + dy }
            if (candidate.x > 19 && candidate.y > 19 && candidate.x < width - 19 && candidate.y < height - 19 && !occupied.some(p => Math.abs(p.x - candidate.x) < 36 && Math.abs(p.y - candidate.y) < 36)) { position = candidate; break }
          }
          element.hidden = !position
          if (position) { const transform = `translate(${position.x - 16}px, ${position.y - 16}px)`; if (element.style.transform !== transform) element.style.transform = transform; occupied.push(position) }
        }
        labelsDirty = false
      }
      const render = () => {
        const progress = current.current.animate && !reduce.matches ? Math.min(1, elapsed / 2600) : 1
        for (const path of paths) {
          path.tube.setDrawRange(0, Math.floor(progress * 96) * 24)
          path.ink.opacity = current.current.selected && current.current.selected !== path.id ? .16 : .86
          const t = progress < 1 ? Math.max(.001, progress * .97) : .92
          path.arrow.visible = progress > .01; path.arrow.position.copy(path.curve.getPoint(t)); path.arrow.quaternion.setFromUnitVectors(up, path.curve.getTangent(t).normalize())
        }
        if (labelsDirty) placeLabels()
        renderer.render(scene, camera); container.dataset.progress = progress.toFixed(3); container.dataset.renderCount = String(++renders); container.dataset.cameraDistance = camera.position.length().toFixed(3); dirty = false
      }
      const schedule = () => { if (!frame && !disposed && !document.hidden && onscreen) { container.dataset.idle = 'false'; frame = requestAnimationFrame(tick) } }
      const tick = (now: number) => {
        frame = 0
        if (disposed || document.hidden || !onscreen) { previous = 0; container.dataset.idle = 'true'; return }
        if (animated()) { if (previous) elapsed += Math.min(now - previous, 80); dirty = true }
        previous = now
        if (tween) {
          const t = reduce.matches ? 1 : Math.min(1, (now - tween.started) / 420), eased = 1 - (1 - t) ** 3
          camera.position.copy(tween.from).applyQuaternion(new THREE.Quaternion().slerp(tween.rotation, eased)).multiplyScalar(THREE.MathUtils.lerp(tween.fromDistance, tween.toDistance, eased))
          labelsDirty = true; dirty = true; if (t === 1) tween = null
        }
        const changed = controls.update()
        if (changed) { labelsDirty = true; dirty = true }
        if (dirty) render()
        if (animated() || tween || changed) schedule()
        if (!frame) { previous = 0; container.dataset.idle = 'true' }
      }
      const wake = () => { dirty = true; schedule() }
      const move = (direction: THREE.Vector3, distance: number) => {
        controls.enableDamping = false; controls.update(); controls.enableDamping = !reduce.matches
        const from = camera.position.clone().normalize(), target = direction.clone().normalize(), toDistance = THREE.MathUtils.clamp(distance, controls.minDistance, controls.maxDistance)
        if (reduce.matches) { camera.position.copy(target).multiplyScalar(toDistance); tween = null; labelsDirty = true; controls.update() }
        else tween = { from, rotation: new THREE.Quaternion().setFromUnitVectors(from, target), fromDistance: camera.position.length(), toDistance, started: performance.now() }
        wake()
      }
      const focusPoint = (point: GeoPoint) => move(new THREE.Vector3(...globePoint(point)), fitDistance)
      actions.current = {
        focus: focusPoint, zoom: factor => move(camera.position, camera.position.length() * factor),
        animate: () => { elapsed = current.current.animate ? 0 : 2600; previous = 0; wake() },
        select: () => { labelsDirty = true; wake() },
        key: key => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', '=', 'Home'].includes(key)) return false
          if (key === 'Home') focusPoint(origin)
          else if (['+', '-', '='].includes(key)) actions.current?.zoom(key === '-' ? 1.15 : .87)
          else { const spherical = new THREE.Spherical().setFromVector3(camera.position); spherical.theta += key === 'ArrowLeft' ? -.16 : key === 'ArrowRight' ? .16 : 0; spherical.phi += key === 'ArrowUp' ? -.16 : key === 'ArrowDown' ? .16 : 0; spherical.makeSafe(); move(new THREE.Vector3().setFromSpherical(spherical), camera.position.length()) }
          return true
        },
      }
      const resize = () => {
        width = Math.max(container.clientWidth, 1); height = Math.max(container.clientHeight, 1); camera.aspect = width / height
        const nextFit = Math.max(4.1, 1.32 / Math.sin(Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect))))
        tween = null; camera.position.multiplyScalar(nextFit / fitDistance); fitDistance = nextFit; controls.maxDistance = Math.max(6, fitDistance * 1.65)
        camera.position.clampLength(controls.minDistance, controls.maxDistance); camera.updateProjectionMatrix(); renderer.setSize(width, height, false); labelsDirty = true
        container.dataset.fitDistance = fitDistance.toFixed(3); container.dataset.maxDistance = controls.maxDistance.toFixed(3); wake()
      }
      const pause = () => { if (frame) cancelAnimationFrame(frame); frame = 0; previous = 0; container.dataset.idle = 'true' }
      const observer = new ResizeObserver(resize); releases.push(() => observer.disconnect()); observer.observe(container)
      const intersection = new IntersectionObserver(entries => { onscreen = entries[0]?.isIntersecting ?? true; if (onscreen) wake(); else pause() }); releases.push(() => intersection.disconnect()); intersection.observe(container)
      const visibility = () => { if (document.hidden) pause(); else wake() }
      const preference = () => { controls.enableDamping = !reduce.matches; if (reduce.matches) elapsed = 2600; wake() }
      const changed = () => { labelsDirty = true; wake() }, start = () => { tween = null }
      const lost = (event: Event) => { event.preventDefault(); cleanup(); setFailed(true); setLoading(false) }
      releases.push(() => { controls.removeEventListener('change', changed); controls.removeEventListener('start', start) })
      releases.push(() => { document.removeEventListener('visibilitychange', visibility); reduce.removeEventListener('change', preference); renderer.domElement.removeEventListener('webglcontextlost', lost) })
      controls.addEventListener('change', changed); controls.addEventListener('start', start)
      document.addEventListener('visibilitychange', visibility); reduce.addEventListener('change', preference); renderer.domElement.addEventListener('webglcontextlost', lost)
      camera.position.fromArray(globePoint(current.current.focus ?? origin, fitDistance)); camera.lookAt(0, 0, 0); controls.update(); resize(); setLoading(false)
    }).catch(() => { if (active) { cleanup(); setFailed(true); setLoading(false) } })
    return () => { active = false; cleanup() }
  }, [origin, routes, color, attempt])
  useEffect(() => { actions.current?.animate() }, [animate])
  useEffect(() => { if (focus) actions.current?.focus(focus) }, [focus])
  useEffect(() => { actions.current?.select() }, [selected])
  return <Localized><div className="sailing-globe-shell">
    <div ref={host} className="sailing-globe" tabIndex={failed ? -1 : 0} role="group" aria-label={tr('可旋转的启航地球')} data-route-count={routes.length} data-route-color={color} onKeyDown={event => { if (event.target === event.currentTarget && actions.current?.key(event.key)) event.preventDefault() }} />
    {loading && !failed && <p className="sailing-globe-loading" role="status">存档已保存，加载中...</p>}
    {failed ? <div className="sailing-globe-fallback" role="status"><p>当前设备暂时无法绘制地球；院校路线列表仍可使用。</p><button className="button" onClick={() => setAttempt(value => value + 1)}>重新加载地图</button></div> : <div className="sailing-label-layer">{routes.map(route => { const branding = universityBrandingById(route.id); return <button key={route.id} ref={element => { if (element) labels.current.set(route.id, element); else labels.current.delete(route.id) }} hidden type="button" className={`sailing-map-mark${selected === route.id ? ' is-selected' : ''}`} title={route.school} aria-label={tf('定位院校 {0}', [route.school])} onClick={() => onSelect(route.id)}>{branding ? <UniversityMark branding={branding} key={branding.path} /> : <span data-verbatim>{route.school.slice(0, 1)}</span>}</button> })}</div>}
    {!failed && <div className="sailing-globe-controls"><button className="button small" aria-label="放大地图" onClick={() => actions.current?.zoom(.85)}>＋</button><button className="button small" aria-label="缩小地图" onClick={() => actions.current?.zoom(1.15)}>−</button><button className="button small" onClick={() => actions.current?.focus(origin)}>回到出发地</button></div>}
  </div></Localized>
}
