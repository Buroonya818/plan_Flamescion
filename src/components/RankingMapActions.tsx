import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import type { RankingQueue } from '../types'
import { addAssociation, frameOf, mergeFrames, removeAssociation, splitFrame } from '../lib/rankingGraph'
import { withoutMembers } from '../lib/rankingQueues'
import { Localized, tf } from '../lib/i18n'
import { Modal } from './Modal'

type Menu = { id: string; x: number; y: number; opener: HTMLElement | null }
function ContextMenu({ menu, close, children }: { menu: Menu; close: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = box.current!, r = el.getBoundingClientRect()
    el.style.left = `${Math.max(4, Math.min(menu.x, innerWidth - r.width - 5))}px`; el.style.top = `${Math.max(4, Math.min(menu.y, innerHeight - r.height - 5))}px`
    el.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true })
    return () => { if (menu.opener?.isConnected) menu.opener.focus({ preventScroll: true }) }
  }, [menu])
  return <div className="rank-menu-cover" onPointerDown={e => { if (e.target === e.currentTarget) { e.preventDefault(); close() } }} onContextMenu={e => e.preventDefault()}><div ref={box} className="rank-menu" role="menu" aria-label="框操作" onKeyDown={e => {
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); close(); return }
    const buttons = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')], i = buttons.indexOf(document.activeElement as HTMLElement)
    const next = e.key === 'ArrowDown' ? (i + 1) % buttons.length : e.key === 'ArrowUp' ? (i + buttons.length - 1) % buttons.length : e.key === 'Home' ? 0 : e.key === 'End' ? buttons.length - 1 : -1
    if (next >= 0) { e.preventDefault(); e.stopPropagation(); buttons[next].focus() }
  }}>{children}</div></div>
}

export function useMapActions(q: RankingQueue, active: boolean, selected: string, select: (id: string) => void, name: (id: string) => string, change: (next: RankingQueue, id: string, animate?: boolean) => void, message: (text: string) => void) {
  const [marked, setMarked] = useState<string[]>([]), [multi, setMulti] = useState(false), [from, setFrom] = useState('')
  const [menu, setMenu] = useState<Menu | null>(null), [remove, setRemove] = useState<string[] | null>(null)
  const [problem, setProblem] = useState('')
  function clear() { setMarked([]); setMulti(false); setFrom(''); setMenu(null); setRemove(null); setProblem('') }
  useEffect(() => { if (!active) clear() }, [active])
  const parentOf = (id: string) => q.nodes.find(n => n.id === id)?.parent
  const validMarks = marked.filter(id => q.order.includes(id))
  function click(id: string, shift: boolean) {
    if (!active) return false
    if (from) {
      try { change(addAssociation(q, from, id), id); setFrom(''); setProblem(''); message('已添加关联。') } catch (e) { setProblem((e as Error).message) }
      return true
    }
    const head = frameOf(q, id)[0]
    if (multi || shift) {
      if (validMarks.length && parentOf(validMarks[0]) !== parentOf(head)) { message('只能多选同一父节点下的框。'); return true }
      const next = validMarks.includes(head) ? validMarks.filter(v => v !== head) : [...validMarks, head]
      setMarked(next); select(next.includes(head) ? id : next.at(-1) ?? ''); message(''); return true
    }
    setMarked([head]); return false
  }
  function open(id: string, x: number, y: number, opener: HTMLElement | null) {
    if (!active || !q.order.includes(id)) return
    const head = frameOf(q, id)[0]; if (!validMarks.includes(head)) setMarked([head]); select(id); setFrom(''); setProblem(''); setMenu({ id,x,y,opener })
  }
  function context(id: string, e: MouseEvent) { if (active) { e.preventDefault(); e.stopPropagation(); open(id, e.clientX, e.clientY, e.currentTarget as HTMLElement) } }
  function openFromButton(id: string, el: HTMLElement) { const r = el.getBoundingClientRect(); open(id, r.left, r.bottom, el) }
  function cancelOverlay() {
    if (menu) { setMenu(null); return true }; if (remove) { setRemove(null); return true }; if (from || multi || validMarks.length > 1) { clear(); return true }; return false
  }
  const frame = menu ? frameOf(q, menu.id) : [], edges = menu ? (q.links ?? []).filter(([a, b]) => a === menu.id || b === menu.id) : []
  const canMerge = validMarks.length >= 2 && validMarks.every(id => parentOf(id) === parentOf(validMarks[0]))
  const tools = active && <Localized><div className="rank-map-tools"><button className="button small" aria-pressed={multi} disabled={!!from} onClick={() => { setMulti(!multi); setMarked([]); message('') }}>多选同级框</button><button className="button small" disabled={!selected || !q.order.includes(selected) || !!from} onClick={e => openFromButton(selected, e.currentTarget)}>框操作</button>{(multi || validMarks.length > 1) && <span role="status">{tf('已选 {0} 个框', [validMarks.length])}</span>}
    {from && <div className="rank-link-prompt" role="status"><strong data-verbatim>{name(from)}</strong><span>点击另一个专业建立关联。</span><button className="text-button" onClick={() => { setFrom(''); setProblem('') }}>取消关联操作</button>{problem && <span role="alert">{problem}</span>}</div>}
  </div></Localized>
  const overlays = active && <Localized>{menu && <ContextMenu menu={menu} close={() => setMenu(null)}><strong className="rank-menu-label" data-verbatim>{name(menu.id)}</strong>
    <button role="menuitem" onClick={() => { setFrom(menu.id); setMenu(null); setMarked([]); setMulti(false) }}>关联</button>
    {canMerge && <button role="menuitem" onClick={() => { change(mergeFrames(q, validMarks), menu.id, true); clear(); message('已合并同级框。') }}>合并</button>}
    {frame.length > 1 && <button role="menuitem" onClick={() => { change(splitFrame(q, menu.id), menu.id, true); clear(); message('已分裂组合。') }}>分裂</button>}
    {edges.map(([a,b]) => <button key={`${a}:${b}`} role="menuitem" onClick={() => { change(removeAssociation(q,a,b), menu.id); setMenu(null) }}>{tf('移除关联：{0}', [name(menu.id === a ? b : a)])}</button>)}
    <button role="menuitem" className="danger-quiet" onClick={() => { setRemove(frame); setMenu(null) }}>删除</button>
  </ContextMenu>}
  {remove && <Modal title="从队列删除" closeOnBackdrop={false} onClose={() => setRemove(null)}><p>{tf('仅从这个模拟队列移除以下 {0} 个专业及其关联。下级分支保留，申请档案不变。', [remove.length])}</p><ul className="rank-remove-names">{remove.map(id => <li key={id} data-verbatim>{name(id)}</li>)}</ul><div className="modal-footer"><button autoFocus className="button" onClick={() => setRemove(null)}>取消</button><button className="button danger-quiet" onClick={() => { change(withoutMembers(q, new Set(remove)), '', true); clear() }}>确认从队列删除</button></div></Modal>}</Localized>
  return { click, context, openFromButton, clear, cancelOverlay, confirmRemoval: setRemove, tools, overlays, marked: validMarks, blockDrag: !!(from || multi || menu || remove) }
}
