import { useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { AppData, RankingMark, RankingQueue, RankingView } from '../types'
import { addMember, branchIds, groupedNodes, placeBranch, placeLinear, pyramidRows, RANKING_MARKS, RANKING_VIEWS, sameQueue, withoutMembers } from '../lib/rankingQueues'
import type { RankDrop } from '../lib/rankingCanvas'
import { currentLocale, Localized, tf, tr } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { schoolBranding } from '../lib/universityBranding'
import { schoolTheme } from '../lib/universityThemes'
import { useRankingDrag } from '../hooks/useRankingDrag'
import { useRankingMotion } from '../hooks/useRankingMotion'
import { useRankingFullscreen, useRankingZoom } from '../hooks/useRankingViewport'
import { useNarrowLayout } from '../hooks/useNarrowLayout'
import { Modal } from './Modal'
import { Icon } from './Icon'
import { UniversityMark } from './UniversityMark'

import { RankingMap } from './RankingMap'
import { RankingHelp } from './RankingHelp'
import { useMapActions } from './RankingMapActions'
import { frameIndex, styleAssociation } from '../lib/rankingGraph'
import { PopupNotice } from './PopupNotice'

interface Props { initial: RankingQueue; data: AppData; disabled: boolean; error: ReactNode; onBack: () => void; onSave: (next: RankingQueue) => Promise<boolean> }
export function RankingEditor({ initial, data, disabled, error, onBack, onSave }: Props) {
  const [q, setQ] = useState(initial), [view, setView] = useState(initial.view), [editing, setEditing] = useState(false)
  const [selected, select] = useState(''), [anchor, setAnchor] = useState(''), [query, setQuery] = useState('')
  const [discard, setDiscard] = useState(false), [message, setMessage] = useState('')
  const root = useRef<HTMLDivElement>(null), canvas = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null)
  const screen = useRankingFullscreen(root), capture = useRankingMotion(canvas)
  const narrow = useNarrowLayout(), [drawerOverride, setDrawer] = useState<boolean | null>(null)
  const [fullDrawer, setFullDrawer] = useState(false), [fullInspector, setFullInspector] = useState(false)
  const drawer = editing && (screen.full ? fullDrawer : drawerOverride ?? !narrow)
  const dirty = useMemo(() => !sameQueue(initial, q), [initial, q])
  const locale = currentLocale()
  const catalog = useMemo(() => new Map([...data.programs].sort((a, b) => a.serial - b.serial).map(p => [p.id, {
    school: schoolDisplay(p.school, data.schools, locale), name: locale.startsWith('zh') || !p.nameEn ? p.nameZh : p.nameEn, serial: p.serial,
    branding: schoolBranding(p.school, data.schools), theme: schoolTheme(p.school, data.schools),
  }])), [data.programs, data.schools, locale])
  const members = useMemo(() => new Map(q.nodes.map(n => [n.id, n])), [q.nodes])
  const groups = useMemo(() => groupedNodes(q.nodes), [q.nodes])
  const frames = useMemo(() => frameIndex(q), [q.groups])
  const frame = (id: string) => frames.get(id) ?? [id]
  const blockedBranch = (id: string) => new Set([...branchIds(q.nodes, frame(id)[0]), ...frame(id)])
  const excluded = useMemo(() => view === 'map' && selected ? blockedBranch(selected) : new Set<string>(), [q.nodes, selected, view, frames])
  const peersOf = (parent: string | null) => (groups.get(parent) ?? []).map(n => n.id).filter(id => frame(id)[0] === id)
  const choices = q.order.filter(id => !excluded.has(id)), target = choices.includes(anchor) ? anchor : ''
  const current = members.get(selected), siblings = current ? peersOf(current.parent) : []
  const movement = view === 'map' ? siblings : q.order, pos = movement.indexOf(view === 'map' ? frame(selected)[0] : selected)
  function change(next: RankingQueue, id = selected, animate = false) {
    if (!editing || disabled) return
    if (animate) capture()
    setQ({ ...next, view }); select(id); setMessage('')
  }
  function chooseView(v: RankingView) { setView(v); setMessage(''); if (editing) setQ({ ...q, view: v }) }
  function shift(id: string, delta: -1 | 1) {
    const node = members.get(id), sequence = view === 'map' && node ? peersOf(node.parent) : q.order
    const neighbor = sequence[sequence.indexOf(view === 'map' ? frame(id)[0] : id) + delta]
    if (!neighbor) return
    if (view === 'map') change(delta > 0 ? placeBranch(q, id, neighbor, 'peer') : placeBranch(q, neighbor, id, 'peer'), id, true)
    else change(placeLinear(q, id, neighbor, delta > 0), id, true)
  }
  function drop(id: string, at: RankDrop) {
    if (!editing || disabled) return
    if (at.area === 'drawer') {
      if (view === 'map' && frame(id).length > 1) mapActions.confirmRemoval(frame(id))
      else if (members.has(id)) change(withoutMembers(q, new Set([id])), '')
      return
    }
    if (at.area === 'card' && at.id === id) return
    if (view === 'map') {
      if (at.area === 'card' && blockedBranch(id).has(frame(at.id)[0])) { setMessage('不能移到自己的分支内。'); return }
      change(placeBranch(q, id, at.area === 'card' ? at.id : null, at.area === 'card' && at.side === 'peer' ? 'peer' : 'child'), id)
    } else change(placeLinear(q, id, at.area === 'card' ? at.id : null, at.area === 'card' && at.side === 'after'), id)
  }
  const schoolName = (id: string) => { const p = catalog.get(id); return p ? `${p.school} · ${p.name}` : '' }
  const mapActions = useMapActions(q, editing && view === 'map' && !disabled, selected, select, schoolName, change, setMessage)
  const drag = useRankingDrag(root, canvas, view, editing && !disabled && !mapActions.blockDrag, capture, drop), locked = disabled || !!drag.held
  const zoom = useRankingZoom(canvas, stage, locked), { held, over } = drag
  const order = useMemo(() => {
    if (!held || !over || over.area === 'drawer' || view === 'map') return q.order
    return placeLinear(q, held, over.area === 'card' ? over.id : null, over.area === 'card' && over.side === 'after').order
  }, [q, held, over, view])
  const positions = useMemo(() => new Map(order.map((id, i) => [id, i + 1])), [order])
  const forbidden = useMemo(() => held && view === 'map' ? blockedBranch(held) : null, [held, view, q.nodes, frames])
  function back() { if (held) drag.cancel(); else if (mapActions.cancelOverlay()) return; else if (screen.full) screen.exit(); else if (!disabled) { if (dirty) setDiscard(true); else onBack() } }
  function toggleDrawer() { if (screen.full) setFullDrawer(!drawer); else setDrawer(!drawer) }
  function toggleScreen() { if (screen.full) screen.exit(); else { setFullDrawer(false); setFullInspector(false); screen.enter() } }
  function toggleEdit() { setEditing(!editing); setMessage('') }
  const pendingDrop = over?.area === 'card' && forbidden?.has(over.id) ? 'invalid' : over?.area === 'card' ? over.side : undefined
  const help = !editing ? '浏览模式不会移动卡片。要调整排名，请打开编辑模式。' : view === 'map' ? '拖到卡片上成为下级分支，拖到卡片右端则并列；也可点选卡片设置关系。' : '直接拖动卡片换位，松手放下；也可选中卡片后用方向键或移动按钮。'
  function card(id: string, source = false) {
    const p = catalog.get(id); if (!p) return null
    const mark = members.get(id)?.mark ?? 'default', placed = source && members.has(id), rank = positions.get(id)
    return <button type="button" key={id} className={`rank-card${source ? ' is-source' : ''}${!source && id === selected ? ' is-selected' : ''}`} data-mark={mark} data-marked={!source && editing && view === 'map' && mapActions.marked.length > 1 && mapActions.marked.includes(frame(id)[0]) || undefined} data-rank-source={editing ? id : undefined} data-rank-card={source ? undefined : id} data-placeholder={!source && !!held && (id === held || view === 'map' && frame(id)[0] === frame(held)[0]) || undefined} data-drop={!source && over?.area === 'card' && over.id === id && view === 'map' ? pendingDrop : undefined}
      aria-pressed={source ? undefined : id === selected} disabled={disabled || placed} style={{ '--rank-accent': p.theme?.accent ?? '#4273af', '--rank-tint': p.theme?.background ?? '#eef5ff' } as CSSProperties}
      onContextMenu={!source && view === 'map' ? e => mapActions.context(id, e) : undefined}
      onClick={e => { if (source) change(addMember(q, id), id, true); else if (!mapActions.click(id, e.shiftKey)) { select(id); setAnchor(''); setFullInspector(true) } }} onKeyDown={e => { if (editing && !source && view === 'map' && (e.key === 'ContextMenu' || e.shiftKey && e.key === 'F10')) { e.preventDefault(); mapActions.openFromButton(id, e.currentTarget); return } if (editing && !locked && !source && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); shift(id, e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1) } }}>
      <span className="rank-card-top"><span className="rank-number">{source || view === 'map' ? `#${p.serial}` : String(rank).padStart(2, '0')}</span>{p.branding && <UniversityMark key={p.branding.id} branding={p.branding} />}</span>
      <span className="rank-school" data-verbatim>{p.school}</span><strong data-verbatim>{p.name}</strong>
      <span className="rank-card-foot"><span className="rank-status">{source ? placed ? '已加入' : '点选加入' : RANKING_MARKS[mark]}</span>{editing && !placed && <span className="rank-grip" aria-hidden="true" title="拖动排序">⠿</span>}</span>
      {!source && view === 'map' && over?.area === 'card' && over.id === id && id !== held && <span className="rank-target-label">{pendingDrop === 'invalid' ? '不能移到自己的分支内。' : pendingDrop === 'peer' ? '放在右侧并列' : '作为下级分支'}</span>}
    </button>
  }
  const search = query.trim().toLocaleLowerCase(), filtered = drawer ? [...catalog].filter(([, p]) => `${p.serial} ${p.school} ${p.name}`.toLocaleLowerCase().includes(search)) : []
  const save = dirty && <button className="button primary" disabled={locked} onClick={async () => { if (await onSave(q)) setMessage('队列已保存。') }}>保存队列</button>
  return <Modal title="模拟排序" wide className={`rank-modal${screen.full ? ' rank-fullscreen' : ''}`} closeOnBackdrop={false} onClose={back}><Localized><div className={`rank-editor${screen.full ? ' is-fullscreen' : ''}${editing ? ' is-editing' : ''}`} ref={root} {...drag.events} onKeyDown={e => { if (e.key === 'Escape' && (e.target as Element).closest('dialog') === e.currentTarget.closest('dialog') && (mapActions.cancelOverlay() || screen.full && (screen.exit(), true))) { e.preventDefault(); e.stopPropagation() } }}>
    {!screen.full && <div className="rank-heading"><button className="text-button" disabled={locked} onClick={back}><Icon name="left" size={15} />队列列表</button><h3 data-verbatim>{q.name}</h3>{save}</div>}
    <div className="rank-tools"><div className="rank-edit-tools"><button className="button small rank-edit-toggle" aria-pressed={editing} disabled={locked} onClick={toggleEdit}><Icon name="edit" size={15} />编辑模式</button>{editing && <button className="button small" aria-expanded={drawer} disabled={locked} onClick={toggleDrawer}><Icon name="list" size={15} />{drawer ? '收起专业抽屉' : '展开专业抽屉'}</button>}<RankingHelp disabled={locked} /></div><div role="group" aria-label="排列模式" className="rank-views">{(Object.keys(RANKING_VIEWS) as RankingView[]).map(v => <button key={v} disabled={locked} aria-pressed={view === v} onClick={() => chooseView(v)}>{RANKING_VIEWS[v]}</button>)}</div>{screen.full && dirty && save}</div>
    {mapActions.tools}
    <div className={`rank-layout${drawer ? ' with-drawer' : ''}`}>
      {drawer && <aside data-rank-drawer className="rank-drawer" data-over={over?.area === 'drawer' || undefined}><h4>专业抽屉</h4><input type="search" aria-label="搜索专业" placeholder="搜索专业" value={query} onChange={e => setQuery(e.target.value)} /><div className="rank-inventory" data-rank-scroll>{filtered.map(([id]) => card(id, true))}{!filtered.length && <p className="field-hint">没有符合条件的专业。</p>}</div></aside>}
      <section data-rank-board className="rank-board" data-over={over?.area === 'board' || undefined}><div className="rank-board-title"><div><h4>{screen.full ? <span data-verbatim>{q.name}</span> : '主要排序区'}</h4><small>{tf('已排 {0} 个专业', [q.order.length])}</small>{view === 'map' && !!q.links?.length && <small className="rank-link-key">{tf('关联 · {0}', [q.links.length])}</small>}</div>
        <div className="rank-board-actions"><div role="group" className="rank-zoom" aria-label="排序区缩放"><button aria-label="缩小排序区" title="缩小排序区" disabled={locked || zoom.percent <= 50} onClick={zoom.smaller}>−</button><button aria-label="恢复 100%" title="恢复 100%" disabled={locked} onClick={zoom.reset}>{zoom.percent}%</button><button aria-label="放大排序区" title="放大排序区" disabled={locked || zoom.percent >= 200} onClick={zoom.larger}>+</button></div>
          <button ref={screen.toggle} className="button small" aria-pressed={screen.full} disabled={locked} onClick={toggleScreen}><Icon name={screen.full ? 'collapse' : 'expand'} size={16} />{screen.full ? '退出全屏' : '全屏排序区'}</button></div></div>
        {!screen.full && <p className="field-hint">{help}</p>}
        <div ref={canvas} className={`rank-canvas is-${view}`} data-rank-scroll tabIndex={0} role="region" aria-label={tr('排序画布')}>
          <div ref={stage} className="rank-stage">{!order.length ? <div className="rank-empty"><Icon name="list" size={24} /><strong>从专业抽屉开始</strong><span>{editing ? '点选或直接拖入第一个专业。' : '打开编辑模式，添加第一个专业。'}</span>{editing && !drawer && <button className="button small" onClick={toggleDrawer}>展开专业抽屉</button>}</div>
            : view === 'list' ? <div className="rank-list">{order.map(id => card(id))}</div> : view === 'pyramid' ? <div className="rank-pyramid">{pyramidRows(order).map((row, i) => <div className="rank-tier" key={i} aria-label={tf('第 {0} 层', [i + 1])}>{row.map(id => card(id))}</div>)}</div> : <RankingMap childrenByParent={groups} frames={frames} render={card} context={mapActions.context} links={q.links} actions={{ editable: editing && !locked && !mapActions.blockDrag, name: schoolName, onStyle: (a, b, style) => change(styleAssociation(q, a, b, style)) }} />}</div>
        </div>
      </section>
    </div>
    {editing && current && catalog.has(selected) && (!screen.full || fullInspector) && <section className="rank-inspector"><h4 data-verbatim>{schoolName(selected)}</h4>{screen.full && <button className="text-button" onClick={() => setFullInspector(false)}>收起卡片设置</button>}<div className="rank-controls"><label>模拟标记<select aria-label="模拟标记" disabled={locked} value={current.mark} onChange={e => change({ ...q, nodes: q.nodes.map(n => n.id === selected ? { ...n, mark: e.target.value as RankingMark } : n) })}>{(Object.keys(RANKING_MARKS) as RankingMark[]).map(k => <option value={k} key={k}>{RANKING_MARKS[k]}</option>)}</select></label>
      <button className="button small" disabled={locked || pos < 1} onClick={() => shift(selected, -1)}>{view === 'map' ? '向左移' : '上移'}</button><button className="button small" disabled={locked || pos >= movement.length - 1} onClick={() => shift(selected, 1)}>{view === 'map' ? '向右移' : '下移'}</button>
      <button className="text-button danger-quiet" disabled={locked} onClick={() => change(withoutMembers(q, new Set([selected])), '', true)}>放回抽屉</button></div>
      {view === 'map' && <div className="rank-controls rank-relations"><label>参照专业<select aria-label="参照专业" disabled={locked} value={target} onChange={e => setAnchor(e.target.value)}><option value="">选择参照专业</option>{choices.map(id => <option key={id} value={id} data-verbatim>{schoolName(id)}</option>)}</select></label>
        <button className="button small" disabled={locked || !target} onClick={() => change(placeBranch(q, selected, target, 'child'), selected, true)}>作为下级分支</button><button className="button small" disabled={locked || !target} onClick={() => change(placeBranch(q, selected, target, 'peer'), selected, true)}>放在右侧并列</button><button className="button small" disabled={locked || current.parent === null} onClick={() => change(placeBranch(q, selected, null, 'peer'), selected, true)}>移到顶层</button></div>}
    </section>}
    {message === '队列已保存。' ? <PopupNotice text={message} className="rank-saved-notice" error={false} onClose={() => setMessage('')} /> : <div className="rank-save-status" role="status">{message || (dirty ? '有未保存的更改' : '')}</div>}{error}
    <div ref={drag.ghost} hidden className="rank-ghost" aria-hidden="true" />
    {mapActions.overlays}
    {discard && <Modal title="放弃未保存的排序？" closeOnBackdrop={false} onClose={() => setDiscard(false)}><p>返回列表会丢弃本次编辑，已保存的队列不变。</p><div className="modal-footer"><button className="button" autoFocus onClick={() => setDiscard(false)}>继续编辑</button><button className="button danger-quiet" onClick={onBack}>放弃更改</button></div></Modal>}
  </div></Localized></Modal>
}
