import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Localized, tr, useLocale } from '../lib/i18n'
import { PETS, petById } from '../pets/registry'
import { clampPet, clampPetDock, defaultPreference, PET_KEY, readPetPreference } from '../pets/preferences'
import type { Position } from '../pets/preferences'
import type { PetAction, PetDefinition, PetScene } from '../pets/types'
import { chooseIdleAction, MANUAL_QUIET_MS, startIdleTimer } from '../pets/idle'
import './PetCompanion.css'

function PetCanvas({ pet, action, sequence, onFinish, onStatus }: { pet: PetDefinition; action: PetAction; sequence: number; onFinish: () => void; onStatus: (status: 'loading' | 'ready' | 'error') => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<PetScene | null>(null)
  const currentAction = useRef(action), finish = useRef(onFinish)
  currentAction.current = action; finish.current = onFinish
  useEffect(() => {
    const controller = new AbortController(), element = canvas.current!
    onStatus('loading')
    const failure = () => { scene.current?.dispose(); scene.current = null; onStatus('error') }
    element.addEventListener('pet-render-error', failure)
    void pet.loadScene().then(create => { controller.signal.throwIfAborted(); return create(element, controller.signal, () => { if (!controller.signal.aborted) finish.current() }) }).then(adapter => {
      if (controller.signal.aborted) { adapter.dispose(); return }
      scene.current = adapter; adapter.setAction(currentAction.current); onStatus('ready')
    }).catch(() => { if (!controller.signal.aborted) failure() })
    return () => { controller.abort(); element.removeEventListener('pet-render-error', failure); scene.current?.dispose(); scene.current = null }
  }, [pet, onStatus])
  useEffect(() => scene.current?.setAction(action), [action, sequence])
  return <canvas ref={canvas} className="pet-canvas" aria-hidden="true" />
}

export function PetCompanion() {
  useLocale()
  const [initial] = useState(() => { try { return readPetPreference(localStorage) } catch { return defaultPreference() } })
  const [open, setOpen] = useState(initial.open), [id, setId] = useState(petById(initial.id).id)
  const pet = petById(id)
  const [auto, setAuto] = useState(initial.auto)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [position, setPosition] = useState<Position | null>(initial.position)
  const [dockY, setDockY] = useState(initial.dockY)
  const [action, setAction] = useState<PetAction>('idle'), [line, setLine] = useState(pet.lines.idle[0])
  const [sequence, setSequence] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading'), [attempt, setAttempt] = useState(0)
  const panel = useRef<HTMLElement>(null), opener = useRef<HTMLButtonElement>(null), cycle = useRef(0)
  const drag = useRef<{ x: number; y: number; position: Position; moved: boolean } | null>(null), suppressClick = useRef(false)
  const dockDrag = useRef<{ x: number; y: number; top: number; moved: boolean } | null>(null), suppressDockClick = useRef(false)
  const quietUntil = useRef(0), previousRandom = useRef<PetAction | null>(null)
  function close() { setOpen(false); setAction('idle'); setLine(pet.lines.idle[0]); requestAnimationFrame(() => opener.current?.focus()) }
  function interact(next: PetAction, automatic = false) {
    if (status !== 'ready' || !pet.actions.some(item => item.id === next)) return
    if (!automatic) quietUntil.current = Date.now() + MANUAL_QUIET_MS
    setAction(next)
    const lines = pet.lines[next] ?? pet.lines.idle; setLine(lines[cycle.current++ % lines.length])
    // Repeating an interaction restarts its finite scene animation, too.
    setSequence(value => value + 1)
  }
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)'), change = () => setReduced(media.matches)
    media.addEventListener('change', change); return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (!open || !auto || reduced || status !== 'ready' || action !== 'idle') return
    return startIdleTimer({
      eligible: () => !document.hidden && !drag.current && !document.querySelector('dialog[open]') && Date.now() >= quietUntil.current,
      run: () => { const next = chooseIdleAction(pet.randomActions, previousRandom.current); if (next) { previousRandom.current = next; interact(next, true) } },
    })
  }, [open, auto, reduced, status, action, pet, sequence])
  function bound(next: Position) {
    const bounds = panel.current!.getBoundingClientRect()
    return clampPet(next, { width: innerWidth, height: innerHeight }, bounds)
  }
  useEffect(() => {
    const timer = setTimeout(() => { try { localStorage.setItem(PET_KEY, JSON.stringify({ version: 1, open, id, position, auto, dockY })) } catch { /* Optional local preference; never blocks the application. */ } }, 180)
    return () => clearTimeout(timer)
  }, [open, id, position, auto, dockY])
  useEffect(() => {
    const element = opener.current!
    const fit = () => setDockY(current => clampPetDock(current ?? innerHeight * .45, innerHeight, element.getBoundingClientRect().height))
    const observer = new ResizeObserver(fit); observer.observe(element); window.addEventListener('resize', fit); fit()
    return () => { observer.disconnect(); window.removeEventListener('resize', fit) }
  }, [])
  function moveDock(y: number) { setDockY(clampPetDock(y, innerHeight, opener.current!.getBoundingClientRect().height)) }
  function endDock(event: ReactPointerEvent<HTMLButtonElement>) {
    const current = dockDrag.current
    const touchTap = !!current && !current.moved && event.type === 'pointerup' && event.pointerType === 'touch'
    suppressDockClick.current = !!current?.moved || touchTap || event.type === 'pointercancel'
    dockDrag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (touchTap) setOpen(true)
  }
  useEffect(() => {
    if (!open || !panel.current) return
    const fit = () => {
      const bounds = panel.current!.getBoundingClientRect()
      setPosition(current => {
        const next = clampPet(current ?? { x: innerWidth - bounds.width - 18, y: innerHeight - bounds.height - 24 }, { width: innerWidth, height: innerHeight }, bounds)
        return current?.x === next.x && current?.y === next.y ? current : next
      })
    }
    const observer = new ResizeObserver(fit); observer.observe(panel.current); window.addEventListener('resize', fit); fit()
    return () => { observer.disconnect(); window.removeEventListener('resize', fit) }
  }, [open])
  function pointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary) return
    const rect = panel.current!.getBoundingClientRect()
    quietUntil.current = Date.now() + MANUAL_QUIET_MS
    drag.current = { x: event.clientX, y: event.clientY, position: { x: rect.x, y: rect.y }, moved: false }
    suppressClick.current = false; event.currentTarget.setPointerCapture(event.pointerId)
  }
  function pointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const current = drag.current; if (!current) return
    const dx = event.clientX - current.x, dy = event.clientY - current.y
    if (Math.hypot(dx, dy) > 5) current.moved = true
    if (current.moved) setPosition(bound({ x: current.position.x + dx, y: current.position.y + dy }))
  }
  function pointerEnd(event: ReactPointerEvent<HTMLButtonElement>) {
    const moved = drag.current?.moved ?? false
    const touchPat = event.type === 'pointerup' && event.pointerType === 'touch' && drag.current !== null && !moved && event.currentTarget.classList.contains('pet-stage')
    // Touch browsers do not consistently synthesize click after pointer capture.
    if (touchPat) interact(pet.tapAction)
    suppressClick.current = moved || touchPat; drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  const pointer = { onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: pointerEnd, onPointerCancel: pointerEnd, onLostPointerCapture: () => { drag.current = null } }
  return <Localized>
    <button ref={opener} className={`pet-opener ${open ? 'is-open' : ''}`} style={dockY === null ? undefined : { top: dockY }} aria-expanded={open} aria-controls="pet-companion" aria-label="打开小小舞台" title="沿右侧上下拖动，或使用上下方向键移动" onPointerDown={event => {
      if (event.button !== 0 || !event.isPrimary) return
      dockDrag.current = { x: event.clientX, y: event.clientY, top: event.currentTarget.getBoundingClientRect().top, moved: false }
      suppressDockClick.current = false; event.currentTarget.setPointerCapture(event.pointerId)
    }} onPointerMove={event => {
      const current = dockDrag.current; if (!current) return
      const dy = event.clientY - current.y
      if (Math.hypot(event.clientX - current.x, dy) > 5) current.moved = true
      if (current.moved) moveDock(current.top + dy)
    }} onPointerUp={endDock} onPointerCancel={endDock} onLostPointerCapture={() => { dockDrag.current = null }} onKeyDown={event => {
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
      event.preventDefault()
      moveDock(event.key === 'Home' ? 8 : event.key === 'End' ? innerHeight : event.currentTarget.getBoundingClientRect().top + (event.key === 'ArrowUp' ? -20 : 20))
    }} onClick={event => {
      if (suppressDockClick.current && event.detail > 0) { suppressDockClick.current = false; return }
      suppressDockClick.current = false; setOpen(true)
    }}><span aria-hidden="true">✧</span><span>小小舞台</span><small>TEST</small></button>
    {open && <section ref={panel} id="pet-companion" className={`pet-companion pet-${pet.id} pet-action-${action}`} aria-label="小小舞台" style={position ? { left: position.x, top: position.y } : { right: 18, bottom: 24 }} onKeyDown={event => { quietUntil.current = Date.now() + MANUAL_QUIET_MS; if (event.key === 'Escape') { event.stopPropagation(); close() } }}>
      <header className="pet-heading"><button className="pet-grip" aria-label="拖动宠物（方向键移动）" {...pointer} onKeyDown={event => {
        const delta: Record<string, Position> = { ArrowLeft: { x: -20, y: 0 }, ArrowRight: { x: 20, y: 0 }, ArrowUp: { x: 0, y: -20 }, ArrowDown: { x: 0, y: 20 } }
        const step = delta[event.key]; if (!step) return
        event.preventDefault(); const rect = panel.current!.getBoundingClientRect(); setPosition(bound({ x: rect.x + step.x, y: rect.y + step.y }))
      }}><span aria-hidden="true">⠿</span><span>小小舞台</span><small>测试功能</small></button><button className="pet-close" aria-label="收起小小舞台" onClick={close}>×</button></header>
      <label className="pet-selector">选择宠物<select aria-label="选择宠物" value={id} onChange={event => { const next = petById(event.target.value); setStatus('loading'); setId(next.id); setAction('idle'); setLine(next.lines.idle[0]); cycle.current = 0; previousRandom.current = null; quietUntil.current = Date.now() + MANUAL_QUIET_MS }}>{PETS.map(p => <option key={p.id} value={p.id}>{tr(p.name)}</option>)}</select></label>
      <p className="pet-dialogue" role="status" aria-live="polite">{line}</p>
      <button className="pet-stage" aria-label={pet.id === 'focalors' ? '拖动或轻点抚摸宠物' : '拖动或轻点打招呼'} {...pointer} onClick={event => { if (suppressClick.current && event.detail > 0) { suppressClick.current = false; return } suppressClick.current = false; interact(pet.tapAction) }}>
        <span className="pet-halo" aria-hidden="true" />
        <PetCanvas key={`${id}-${attempt}`} pet={pet} action={action} sequence={sequence} onFinish={() => { setAction('idle'); setLine(pet.lines.idle[1]) }} onStatus={setStatus} />
        {status === 'loading' && <span className="pet-loading">正在邀请宠物登场…</span>}
        {status === 'ready' && (action === 'pet' || action === 'cake') && <span className="pet-reaction" aria-hidden="true">{action === 'cake' ? '🍰' : '♡'}</span>}
        {status === 'ready' && (action === 'happy' || action === 'ecstatic') && <span className="pet-reaction" aria-hidden="true">{action === 'ecstatic' ? '✦' : '☺'}</span>}
      </button>
      {status === 'error' && <div className="pet-error" role="alert"><p>宠物加载失败或浏览器不支持 WebGL2；申请功能不受影响。</p><button className="button small" onClick={() => setAttempt(value => value + 1)}>重新邀请</button></div>}
      <div className="pet-actions" role="group" aria-label="宠物互动">
        {pet.actions.map(({ id: value, label, symbol }) => <button key={value} disabled={status !== 'ready'} aria-pressed={action === value} onClick={() => interact(value)}><span aria-hidden="true">{symbol}</span>{label}</button>)}
      </div>
      <div className="pet-bottom"><span>拖动角色或标题可移动</span><button className="text-button" disabled={status !== 'ready' || action === 'idle'} onClick={() => { quietUntil.current = Date.now() + 60000; setAction('idle'); setLine(pet.lines.idle[1]) }}>{action === 'sit' ? '站起来' : '休息一下'}</button></div>
      <label className="pet-auto"><input type="checkbox" aria-label="偶尔自动互动" checked={auto} onChange={event => setAuto(event.target.checked)} />偶尔自动互动</label>
      <p className="pet-motion-note">已启用减少动态：动作以静态姿态展示。</p>
      <details className="pet-credits"><summary>关于这位伙伴</summary>{pet.credits.map(text => <p key={text}>{text}</p>)}</details>
    </section>}
  </Localized>
}
