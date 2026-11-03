import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import land from '../data/sailingLand.json'
import type { GeoPoint, SailingRoute } from '../lib/sailing'
import { globePoint, sailingArc } from '../lib/sailing'
import { Localized, tf, tr } from '../lib/i18n'
import { universityBrandingById } from '../lib/universityBranding'
import { UniversityMark } from './UniversityMark'

interface GlobeProps { origin: GeoPoint; routes: readonly SailingRoute[]; color: string; animate: boolean; focus: GeoPoint | null }

// Coastlines contain no user data. Reuse the CPU canvas across reopened maps;
// each renderer still owns and disposes its own GPU texture.
let landCanvas: HTMLCanvasElement | null = null
function localLandCanvas() {
  if (landCanvas) return landCanvas
  const canvas = document.createElement('canvas'); canvas.width = 3072; canvas.height = 1536
  const context = canvas.getContext('2d')
  if (!context) return null
  context.fillStyle = '#dcebf8'; context.fillRect(0, 0, 3072, 1536)
  context.fillStyle = '#d4e7da'; context.strokeStyle = '#9fbcae'; context.lineWidth = 1.4
  for (const polygon of land) {
    context.beginPath()
    for (const ring of polygon) {
      ring.forEach(([longitude, latitude], index) => {
        const x = (longitude + 180) / 360 * 3072, y = (90 - latitude) / 180 * 1536
        if (index === 0) context.moveTo(x, y); else context.lineTo(x, y)
      })
      context.closePath()
    }
    context.fill('evenodd'); context.stroke()
  }
  context.strokeStyle = '#9fb6ce55'; context.lineWidth = .8
  for (let x = 0; x < 3072; x += 3072 / 24) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, 1536); context.stroke() }
  for (let y = 0; y < 1536; y += 1536 / 12) { context.beginPath(); context.moveTo(0, y); context.lineTo(3072, y); context.stroke() }
  landCanvas = canvas
  return canvas
}

/** Entirely local 3D globe: no tile servers, online geocoding, external textures or telemetry. */
export function SailingGlobe({ origin, routes, color, animate, focus }: GlobeProps) {
  const host = useRef<HTMLDivElement>(null), labels = useRef(new Map<string, HTMLButtonElement>())
  const actions = useRef<{ zoom: (factor: number) => void; focus: (point: GeoPoint) => void; key: (key: string) => boolean; refresh: () => void } | null>(null)
  const animation = useRef(animate); animation.current = animate
  const [failed, setFailed] = useState(false), [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const container = host.current
    if (!container) return
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }) }
    catch { setFailed(true); return }
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 20)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false; controls.enableDamping = false; controls.minDistance = 2; controls.maxDistance = 6; controls.rotateSpeed = .65
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace
    container.append(renderer.domElement)
    const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>()
    const geometry = <T extends THREE.BufferGeometry>(item: T): T => { geometries.add(item); return item }
    const material = <T extends THREE.Material>(item: T): T => { materials.add(item); return item }
    const textureCanvas = localLandCanvas()
    if (!textureCanvas) { controls.dispose(); renderer.dispose(); renderer.domElement.remove(); setFailed(true); return }
    const texture = new THREE.CanvasTexture(textureCanvas); texture.colorSpace = THREE.SRGBColorSpace; textures.add(texture)
    scene.add(new THREE.Mesh(geometry(new THREE.SphereGeometry(1, 128, 96)), material(new THREE.MeshBasicMaterial({ map: texture }))))
    const pointGeometry = geometry(new THREE.SphereGeometry(.009, 10, 8)), pointMaterial = material(new THREE.MeshBasicMaterial({ color }))
    const originMark = new THREE.Mesh(geometry(new THREE.SphereGeometry(.015, 14, 10)), material(new THREE.MeshBasicMaterial({ color: '#ae5b19' })))
    originMark.position.fromArray(globePoint(origin, 1.012)); scene.add(originMark)
    const cone = geometry(new THREE.ConeGeometry(.012, .038, 6)), arrowMaterial = material(new THREE.MeshBasicMaterial({ color }))
    const paths = routes.map(route => {
      const points = sailingArc(origin, route.location).map(point => new THREE.Vector3(...point))
      const curve = new THREE.CatmullRomCurve3(points), tube = geometry(new THREE.TubeGeometry(curve, 96, .0028, 4, false))
      const line = new THREE.Mesh(tube, material(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .82 })))
      const arrow = new THREE.Mesh(cone, arrowMaterial), dot = new THREE.Mesh(pointGeometry, pointMaterial)
      dot.position.fromArray(globePoint(route.location, 1.01)); scene.add(line, arrow, dot)
      return { id: route.id, location: route.location, curve, tube, arrow, point: dot.position.clone() }
    })
    let frame = 0, elapsed = 0, previous = 0, disposed = false, onscreen = true, fitDistance = 4.1, labelPaths = paths
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const animated = () => animation.current && !reduce.matches
    const placeLabels = () => {
      const occupied: { x: number; y: number }[] = [], direction = camera.position.clone().normalize()
      for (const path of labelPaths) {
        const element = labels.current.get(path.id)
        if (!element) continue
        const projected = path.point.clone().project(camera), front = path.point.clone().normalize().dot(direction) > .1
        const x = (projected.x + 1) * container.clientWidth / 2, y = (1 - projected.y) * container.clientHeight / 2
        const visible = front && projected.z >= -1 && projected.z <= 1 && x > 18 && y > 18 && x < container.clientWidth - 18 && y < container.clientHeight - 18
        let offset = 0
        while (offset < 4 && occupied.some(point => Math.abs(point.x - x) < 30 && Math.abs(point.y - (y - offset * 29)) < 29)) offset++
        const show = visible && offset < 4 && y - offset * 29 > 18
        element.hidden = !show
        if (show) { element.style.transform = `translate(${x - 14}px, ${y - 14 - offset * 29}px)`; occupied.push({ x, y: y - offset * 29 }) }
      }
    }
    const render = () => {
      if (disposed) return
      const progress = animated() ? Math.min(1, elapsed / 2200) : 1
      for (const path of paths) {
        path.tube.setDrawRange(0, Math.max(0, Math.floor(progress * 96)) * 24)
        const t = progress < 1 ? Math.max(.001, progress * .99) : animated() ? .06 + (elapsed % 3800) / 3800 * .88 : .88
        path.arrow.visible = progress > .01
        path.arrow.position.copy(path.curve.getPoint(t))
        path.arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), path.curve.getTangent(t).normalize())
      }
      placeLabels(); renderer.render(scene, camera)
      container.dataset.progress = progress.toFixed(3)
    }
    const tick = (now: number) => {
      frame = 0
      if (disposed || document.hidden || !onscreen || !animated()) { previous = 0; return }
      if (previous) elapsed += Math.min(now - previous, 100)
      previous = now; render(); frame = requestAnimationFrame(tick)
    }
    const wake = () => { render(); if (!frame && animated() && !document.hidden && onscreen) frame = requestAnimationFrame(tick) }
    const focusPoint = (point: GeoPoint) => {
      const selected = paths.find(path => path.location.latitude === point.latitude && path.location.longitude === point.longitude)
      labelPaths = selected ? [selected, ...paths.filter(path => path !== selected)] : paths
      camera.position.fromArray(globePoint(point, fitDistance)); camera.lookAt(0, 0, 0); controls.update(); wake()
    }
    actions.current = {
      focus: focusPoint,
      refresh: wake,
      zoom: factor => { camera.position.multiplyScalar(factor).clampLength(2, 6); controls.update(); wake() },
      key: key => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '-', '=', 'Home'].includes(key)) return false
        if (key === 'Home') focusPoint(origin)
        else if (['+', '-', '='].includes(key)) actions.current?.zoom(key === '-' ? 1.15 : .87)
        else { const spherical = new THREE.Spherical().setFromVector3(camera.position); spherical.theta += key === 'ArrowLeft' ? -.12 : key === 'ArrowRight' ? .12 : 0; spherical.phi += key === 'ArrowUp' ? -.12 : key === 'ArrowDown' ? .12 : 0; spherical.makeSafe(); camera.position.setFromSpherical(spherical); controls.update(); wake() }
        return true
      },
    }
    const resize = () => {
      const width = Math.max(container.clientWidth, 1), height = Math.max(container.clientHeight, 1)
      camera.aspect = width / height
      // Frame the sphere in the narrower field of view, not only vertically: portrait phones must not crop the globe.
      const nextFit = Math.max(4.1, 1.32 / Math.sin(Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(1, camera.aspect))))
      camera.position.multiplyScalar(nextFit / fitDistance); fitDistance = nextFit
      controls.maxDistance = Math.max(6, fitDistance * 1.4); controls.update()
      container.dataset.fitDistance = fitDistance.toFixed(3)
      camera.updateProjectionMatrix(); renderer.setSize(width, height, false); wake()
    }
    const observer = new ResizeObserver(resize); observer.observe(container)
    const intersection = new IntersectionObserver(entries => { onscreen = entries[0]?.isIntersecting ?? true; if (!onscreen && frame) { cancelAnimationFrame(frame); frame = 0; previous = 0 } else wake() }); intersection.observe(container)
    const visibility = () => { if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; previous = 0 } else wake() }
    const lost = (event: Event) => { event.preventDefault(); disposed = true; cancelAnimationFrame(frame); setFailed(true) }
    renderer.domElement.addEventListener('webglcontextlost', lost)
    controls.addEventListener('change', wake); document.addEventListener('visibilitychange', visibility); reduce.addEventListener('change', wake)
    camera.position.fromArray(globePoint(origin, 4.1)); camera.lookAt(0, 0, 0); controls.update(); resize()
    return () => {
      disposed = true; cancelAnimationFrame(frame); actions.current = null
      observer.disconnect(); intersection.disconnect(); controls.removeEventListener('change', wake); controls.dispose()
      document.removeEventListener('visibilitychange', visibility); reduce.removeEventListener('change', wake); renderer.domElement.removeEventListener('webglcontextlost', lost)
      for (const item of geometries) item.dispose(); for (const item of materials) item.dispose(); for (const item of textures) item.dispose()
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove()
    }
  }, [origin, routes, color, attempt])
  useEffect(() => { actions.current?.refresh() }, [animate])
  useEffect(() => { if (focus) actions.current?.focus(focus) }, [focus])
  return <Localized><div className="sailing-globe-shell">
    {failed ? <div className="sailing-globe-fallback" role="status"><p>此设备暂不能显示立体地图，院校路线清单仍可查看。</p><button className="button" onClick={() => { setFailed(false); setAttempt(value => value + 1) }}>重新加载地图</button></div> : <>
      <div ref={host} className="sailing-globe" role="img" aria-label={tr('立体启航地图')} data-route-color={color} data-route-count={routes.length} tabIndex={0} onKeyDown={event => { if (actions.current?.key(event.key)) event.preventDefault() }} />
      <div className="sailing-label-layer">{routes.map(route => { const branding = universityBrandingById(route.id); return <button key={route.id} ref={element => { if (element) labels.current.set(route.id, element); else labels.current.delete(route.id) }} hidden type="button" className="sailing-map-mark" title={route.school} aria-label={tf('定位院校 {0}', [route.school])} onClick={() => actions.current?.focus(route.location)}>{branding ? <UniversityMark branding={branding} key={branding.path} /> : <span data-verbatim>{route.school.slice(0, 1)}</span>}</button> })}</div>
    </>}
    {!failed && <div className="sailing-globe-controls"><button className="button small" aria-label="放大地图" onClick={() => actions.current?.zoom(.85)}>＋</button><button className="button small" aria-label="缩小地图" onClick={() => actions.current?.zoom(1.15)}>−</button><button className="button small" onClick={() => actions.current?.focus(origin)}>回到出发地</button></div>}
  </div></Localized>
}
