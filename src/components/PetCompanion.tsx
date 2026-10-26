import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Localized, tr, useLocale } from '../lib/i18n'
import { PETS, petById } from '../pets/registry'
import { clampPet, defaultPreference, PET_KEY, readPetPreference } from '../pets/preferences'
import type { Position } from '../pets/preferences'
import type { PetAction, PetDefinition, PetScene } from '../pets/types'
import './PetCompanion.css'

const LINES: Record<PetAction, readonly string[]> = {
  idle: ['聚光灯就位！今天的主角，可是你哦。', '不必一直扮演坚强，休息一会儿也没关系。'],
  pet: ['哼，谢幕前可不许弄乱我的发型……再摸一下也不是不行。', '这份温柔，我就郑重收下啦。'],
  dance: ['那么，请欣赏这一支属于我们的谢幕圆舞曲。'],
  cake: ['蛋糕？咳，我只是替你认真品鉴一下！', '下午茶时间到！努力之后，也要有一点甜。'],
  applause: ['听见掌声了吗？今天的你，也完成了很棒的一幕。', '不必一步到位。下一幕，我们一起慢慢来。'],
}

function PetCanvas({ pet, action, sequence, onFinish, onStatus }: { pet: PetDefinition; action: PetAction; sequence: number; onFinish: () => void; onStatus: (status: 'loading' | 'ready' | 'error') => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<PetScene | null>(null)
  const currentAction = useRef(action), finish = useRef(onFinish)
  currentAction.current = action; finish.current = onFinish
  useEffect(() => {
    const controller = new AbortController(), element = canvas.current!
    onStatus('loading')
    const failure = () => { scene.current?.dispose(); scene.current = null; onStatus('error') }
    element.addEventListener('pet-render-error', failure)
    void pet.loadScene().then(create => { controller.signal.throwIfAborted(); return create(element, controller.signal, () => finish.current()) }).then(adapter => {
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
  const [position, setPosition] = useState<Position | null>(initial.position)
  const [action, setAction] = useState<PetAction>('idle'), [line, setLine] = useState(LINES.idle[0])
  const [sequence, setSequence] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading'), [attempt, setAttempt] = useState(0)
  const panel = useRef<HTMLElement>(null), opener = useRef<HTMLButtonElement>(null), cycle = useRef(0)
  const drag = useRef<{ x: number; y: number; position: Position; moved: boolean } | null>(null), suppressClick = useRef(false)
  const pet = petById(id)
  function close() { setOpen(false); setAction('idle'); requestAnimationFrame(() => opener.current?.focus()) }
  function interact(next: PetAction) {
    if (status !== 'ready') return
    setAction(next)
    const lines = LINES[next]; setLine(lines[cycle.current++ % lines.length])
    // Repeating an interaction restarts its finite scene animation, too.
    setSequence(value => value + 1)
  }
  function bound(next: Position) {
    const bounds = panel.current!.getBoundingClientRect()
    return clampPet(next, { width: innerWidth, height: innerHeight }, bounds)
  }
  useEffect(() => {
    const timer = setTimeout(() => { try { localStorage.setItem(PET_KEY, JSON.stringify({ version: 1, open, id, position })) } catch { /* Optional local preference; never blocks the application. */ } }, 180)
    return () => clearTimeout(timer)
  }, [open, id, position])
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
    if (touchPat) interact('pet')
    suppressClick.current = moved || touchPat; drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }
  const pointer = { onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: pointerEnd, onPointerCancel: pointerEnd, onLostPointerCapture: () => { drag.current = null } }
  return <Localized>
    <button ref={opener} className={`pet-opener ${open ? 'is-open' : ''}`} aria-expanded={open} aria-controls="pet-companion" aria-label="打开宠物" onClick={() => setOpen(true)}><span aria-hidden="true">✧</span><span>网页宠物</span><small>TEST</small></button>
    {open && <section ref={panel} id="pet-companion" className={`pet-companion pet-action-${action}`} aria-label="网页宠物实验室" style={position ? { left: position.x, top: position.y } : { right: 18, bottom: 24 }} onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); close() } }}>
      <header className="pet-heading"><button className="pet-grip" aria-label="拖动宠物（方向键移动）" {...pointer} onKeyDown={event => {
        const delta: Record<string, Position> = { ArrowLeft: { x: -20, y: 0 }, ArrowRight: { x: 20, y: 0 }, ArrowUp: { x: 0, y: -20 }, ArrowDown: { x: 0, y: 20 } }
        const step = delta[event.key]; if (!step) return
        event.preventDefault(); const rect = panel.current!.getBoundingClientRect(); setPosition(bound({ x: rect.x + step.x, y: rect.y + step.y }))
      }}><span aria-hidden="true">⠿</span><span>小小舞台</span><small>TEST</small></button><button className="pet-close" aria-label="收起宠物" onClick={close}>×</button></header>
      <label className="pet-selector">选择宠物<select aria-label="选择宠物" value={id} onChange={event => { setId(event.target.value); setAction('idle'); setLine(LINES.idle[0]) }}>{PETS.map(p => <option key={p.id} value={p.id}>{tr(p.name)}</option>)}</select></label>
      <p className="pet-dialogue" role="status" aria-live="polite">{line}</p>
      <button className="pet-stage" aria-label="拖动或轻点抚摸宠物" {...pointer} onClick={event => { if (suppressClick.current && event.detail > 0) { suppressClick.current = false; return } suppressClick.current = false; interact('pet') }}>
        <span className="pet-halo" aria-hidden="true" />
        <PetCanvas key={`${id}-${attempt}`} pet={pet} action={action} sequence={sequence} onFinish={() => { setAction('idle'); setLine(LINES.idle[1]) }} onStatus={setStatus} />
        {status === 'loading' && <span className="pet-loading">正在邀请宠物登场…</span>}
        {status === 'ready' && (action === 'pet' || action === 'cake') && <span className="pet-reaction" aria-hidden="true">{action === 'cake' ? '🍰' : '♡'}</span>}
      </button>
      {status === 'error' && <div className="pet-error" role="alert"><p>宠物加载失败或浏览器不支持 WebGL2；申请功能不受影响。</p><button className="button small" onClick={() => setAttempt(value => value + 1)}>重新邀请</button></div>}
      <div className="pet-actions" role="group" aria-label="宠物互动">
        {([['pet', '摸摸头', '♡'], ['dance', '跳支舞', '♪'], ['cake', '下午茶', '♧'], ['applause', '为你鼓掌', '✧']] as const).map(([value, label, symbol]) => <button key={value} disabled={status !== 'ready'} aria-pressed={action === value} onClick={() => interact(value)}><span aria-hidden="true">{symbol}</span>{label}</button>)}
      </div>
      <div className="pet-bottom"><span>拖动角色或标题可移动</span><button className="text-button" disabled={status !== 'ready' || action === 'idle'} onClick={() => { setAction('idle'); setLine(LINES.idle[1]) }}>休息一下</button></div>
      <p className="pet-motion-note">已启用减少动态：动作以静态姿态展示。</p>
      <details className="pet-credits"><summary>关于这位伙伴</summary><p>角色／原模型：HoYoverse；模型编辑：给你柠檬椰果养乐多你会跟我玩吗。</p><p>舞步参考《罪人的终幕》，为实验编排，并非原版动作或官方产品；无音乐。仅保存本机宠物偏好，不读取申请数据。</p></details>
    </section>}
  </Localized>
}
