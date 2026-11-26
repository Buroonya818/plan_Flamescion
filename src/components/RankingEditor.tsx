import { useMemo, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { AppData, RankingMark, RankingQueue, RankingView } from '../types'
import { addMember, branchIds, groupedNodes, placeBranch, placeLinear, pyramidRows, RANKING_MARKS, RANKING_VIEWS, withoutMembers } from '../lib/rankingQueues'
import { currentLocale, Localized, tf, tr } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { schoolBranding } from '../lib/universityBranding'
import { schoolTheme } from '../lib/universityThemes'
import { useRankingDrag } from '../hooks/useRankingDrag'
import type { RankDrop } from '../hooks/useRankingDrag'
import { useNarrowLayout } from '../hooks/useNarrowLayout'
import { Modal } from './Modal'
import { Icon } from './Icon'
import { UniversityMark } from './UniversityMark'

// Keep each level behind a component boundary so localization never recursively clones a whole deep tree.
function MapBranches({ groups, parent, render }: { groups: ReturnType<typeof groupedNodes>; parent: string | null; render: (id: string) => ReactNode }) {
  const children = groups.get(parent)
  if (!children?.length) return null
  return <ul className="rank-branches">{children.map(n => <li key={n.id}><Localized>{render(n.id)}</Localized><MapBranches groups={groups} parent={n.id} render={render} /></li>)}</ul>
}

interface Props { initial: RankingQueue; data: AppData; disabled: boolean; error: ReactNode; onBack: () => void; onSave: (next: RankingQueue) => Promise<boolean> }
export function RankingEditor({ initial, data, disabled, error, onBack, onSave }: Props) {
  const [q, setQ] = useState(initial), [selected, select] = useState(''), [anchor, setAnchor] = useState('')
  const narrow = useNarrowLayout(), [drawerOverride, setDrawer] = useState<boolean | null>(null), drawer = drawerOverride ?? !narrow
  const [query, setQuery] = useState(''), [discard, setDiscard] = useState(false), [message, setMessage] = useState('')
  const dirty = JSON.stringify(initial) !== JSON.stringify(q)
  const locale = currentLocale()
  const catalog = useMemo(() => new Map([...data.programs].sort((a, b) => a.serial - b.serial).map(p => [p.id, {
    school: schoolDisplay(p.school, data.schools, locale), name: locale.startsWith('zh') || !p.nameEn ? p.nameZh : p.nameEn, serial: p.serial,
    branding: schoolBranding(p.school, data.schools), theme: schoolTheme(p.school, data.schools),
  }])), [data.programs, data.schools, locale])
  const members = useMemo(() => new Map(q.nodes.map(n => [n.id, n])), [q.nodes])
  const positions = useMemo(() => new Map(q.order.map((id, i) => [id, i + 1])), [q.order])
  const groups = useMemo(() => groupedNodes(q.nodes), [q.nodes])
  const excluded = useMemo(() => q.view === 'map' && selected ? branchIds(q.nodes, selected) : new Set<string>(), [q.nodes, selected, q.view])
  const choices = q.order.filter(id => !excluded.has(id)), target = choices.includes(anchor) ? anchor : ''
  const current = members.get(selected), siblings = current ? (groups.get(current.parent) ?? []).map(n => n.id) : []
  const movement = q.view === 'map' ? siblings : q.order, pos = movement.indexOf(selected)
  function change(next: RankingQueue, id = selected) { if (!disabled) { setQ(next); select(id); setMessage('') } }
  function add(id: string) { change(addMember(q, id), id) }
  function remove(id: string) { change(withoutMembers(q, new Set([id])), '') }
  function shift(id: string, delta: -1 | 1) {
    const node = members.get(id), sequence = q.view === 'map' && node ? (groups.get(node.parent) ?? []).map(n => n.id) : q.order
    const neighbor = sequence[sequence.indexOf(id) + delta]
    if (!neighbor) return
    if (q.view === 'map') change(delta > 0 ? placeBranch(q, id, neighbor, 'peer') : placeBranch(q, neighbor, id, 'peer'), id)
    else change(placeLinear(q, id, neighbor, delta > 0), id)
  }
  function drop(id: string, at: RankDrop) {
    if (at.area === 'drawer') { if (members.has(id)) remove(id); return }
    if (at.area === 'card' && at.id === id) return
    if (q.view === 'map') {
      if (at.area === 'card' && branchIds(q.nodes, id).has(at.id)) { setMessage('不能移到自己的分支内。'); return }
      change(placeBranch(q, id, at.area === 'card' ? at.id : null, at.area === 'card' && at.side === 'peer' ? 'peer' : 'child'), id)
    } else change(placeLinear(q, id, at.area === 'card' ? at.id : null, at.area === 'card' && at.side === 'after'), id)
  }
  const drag = useRankingDrag(q.view, disabled, drop), locked = disabled || !!drag.held
  function back() { if (!locked) { if (dirty) setDiscard(true); else onBack() } }
  const over = drag.over, dropLabel = over?.area === 'card' ? ({ before: '插入前面', after: '插入后面', child: '作为下级分支', peer: '放在右侧并列' } as const)[over.side] : over?.area === 'drawer' ? '放回抽屉' : '放入排序区'
  function card(id: string, source = false) {
    const p = catalog.get(id); if (!p) return null
    const mark = members.get(id)?.mark ?? 'default', placed = source && members.has(id), rank = positions.get(id)
    return <button type="button" key={id} className={`rank-card${source ? ' is-source' : ''}${!source && id === selected ? ' is-selected' : ''}`} data-mark={mark} data-rank-source={id} data-rank-card={source ? undefined : id} data-drop={over?.area === 'card' && over.id === id && drag.held !== id && !source ? over.side : undefined}
      aria-pressed={source ? undefined : id === selected} disabled={disabled || placed} style={{ '--rank-accent': p.theme?.accent ?? '#4273af', '--rank-tint': p.theme?.background ?? '#eef5ff' } as CSSProperties}
      onClick={() => { if (source) add(id); else { select(id); setAnchor('') } }} onKeyDown={e => { if (!source && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); shift(id, e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1) } }}>
      <span className="rank-card-top"><span className="rank-number">{source ? `#${p.serial}` : q.view === 'map' ? `#${p.serial}` : String(rank).padStart(2, '0')}</span>{p.branding && <UniversityMark key={p.branding.id} branding={p.branding} />}</span>
      <span className="rank-school" data-verbatim>{p.school}</span><strong data-verbatim>{p.name}</strong>
      <span className="rank-card-foot"><span className="rank-status">{source ? placed ? '已加入' : '点选加入' : RANKING_MARKS[mark]}</span>{!placed && <span className="rank-grip" aria-hidden="true" title="长按拖动">⠿</span>}</span>
    </button>
  }
  const search = query.trim().toLocaleLowerCase(), filtered = [...catalog].filter(([, p]) => `${p.serial} ${p.school} ${p.name}`.toLocaleLowerCase().includes(search))
  const schoolName = (id: string) => { const p = catalog.get(id); return p ? `${p.school} · ${p.name}` : '' }
  return <Modal title="模拟排序" wide className="rank-modal" closeOnBackdrop={false} onClose={back}><Localized><div className="rank-editor" ref={drag.root} {...drag.events}>
    <div className="rank-heading"><button className="text-button" disabled={locked} onClick={back}><Icon name="left" size={15} />队列列表</button><h3 data-verbatim>{q.name}</h3><button className="button primary" disabled={locked || !dirty} onClick={async () => { if (await onSave(q)) setMessage('队列已保存。') }}>保存队列</button></div>
    <div className="rank-tools"><button className="button small" aria-expanded={drawer} disabled={locked} onClick={() => setDrawer(!drawer)}><Icon name="list" size={15} />{drawer ? '收起专业抽屉' : '展开专业抽屉'}</button><div role="group" aria-label="排列模式" className="rank-views">{(Object.keys(RANKING_VIEWS) as RankingView[]).map(v => <button key={v} disabled={locked} aria-pressed={q.view === v} onClick={() => change({ ...q, view: v })}>{RANKING_VIEWS[v]}</button>)}</div></div>
    <div className={`rank-layout${drawer ? ' with-drawer' : ''}`}>
      {drawer && <aside data-rank-drawer className="rank-drawer" data-over={over?.area === 'drawer' || undefined}><h4>专业抽屉</h4><input type="search" aria-label="搜索专业" placeholder="搜索专业" value={query} onChange={e => setQuery(e.target.value)} /><div className="rank-inventory" data-rank-scroll>{filtered.map(([id]) => card(id, true))}{!filtered.length && <p className="field-hint">没有符合条件的专业。</p>}</div></aside>}
      <section data-rank-board className="rank-board" data-over={over?.area === 'board' || undefined}><div className="rank-board-title"><h4>主要排序区</h4><span>{tf('已排 {0} 个专业', [q.order.length])}</span></div>
        <p className="field-hint">{q.view === 'map' ? '拖到卡片上成为下级分支，拖到卡片右端则并列；也可点选卡片设置关系。' : '越靠前越喜欢。长按卡片拖动，或点选卡片后调整位置。'}</p>
        <div className={`rank-canvas is-${q.view}`} data-rank-scroll tabIndex={0} aria-label={tr(RANKING_VIEWS[q.view])}>
          {!q.order.length ? <div className="rank-empty"><Icon name="plus" size={24} /><strong>从专业抽屉开始</strong><span>点选或长按拖入第一个专业。</span>{!drawer && <button className="button small" onClick={() => setDrawer(true)}>展开专业抽屉</button>}</div>
            : q.view === 'list' ? <div className="rank-list">{q.order.map(id => card(id))}</div> : q.view === 'pyramid' ? <div className="rank-pyramid">{pyramidRows(q.order).map((row, i) => <div className="rank-tier" key={i} aria-label={tf('第 {0} 层', [i + 1])}>{row.map(id => card(id))}</div>)}</div> : <div className="rank-map"><MapBranches groups={groups} parent={null} render={card} /></div>}
        </div>
      </section>
    </div>
    {current && catalog.has(selected) && <section className="rank-inspector"><h4 data-verbatim>{schoolName(selected)}</h4><div className="rank-controls"><label>模拟标记<select aria-label="模拟标记" disabled={locked} value={current.mark} onChange={e => change({ ...q, nodes: q.nodes.map(n => n.id === selected ? { ...n, mark: e.target.value as RankingMark } : n) })}>{(Object.keys(RANKING_MARKS) as RankingMark[]).map(k => <option value={k} key={k}>{RANKING_MARKS[k]}</option>)}</select></label>
      <button className="button small" disabled={locked || pos < 1} onClick={() => shift(selected, -1)}>{q.view === 'map' ? '向左移' : '上移'}</button><button className="button small" disabled={locked || pos >= movement.length - 1} onClick={() => shift(selected, 1)}>{q.view === 'map' ? '向右移' : '下移'}</button>
      <button className="text-button danger-quiet" disabled={locked} onClick={() => remove(selected)}>放回抽屉</button></div>
      {q.view === 'map' && <div className="rank-controls rank-relations"><label>参照专业<select aria-label="参照专业" disabled={locked} value={target} onChange={e => setAnchor(e.target.value)}><option value="">选择参照专业</option>{choices.map(id => <option key={id} value={id} data-verbatim>{schoolName(id)}</option>)}</select></label>
        <button className="button small" disabled={locked || !target} onClick={() => change(placeBranch(q, selected, target, 'child'))}>作为下级分支</button><button className="button small" disabled={locked || !target} onClick={() => change(placeBranch(q, selected, target, 'peer'))}>放在右侧并列</button><button className="button small" disabled={locked || current.parent === null} onClick={() => change(placeBranch(q, selected, null, 'peer'))}>移到顶层</button></div>}
    </section>}
    <div className="rank-save-status" role="status">{message || (dirty ? '有未保存的更改' : '')}</div>{error}
    {drag.held && <div ref={drag.ghost} className="rank-ghost" aria-hidden="true"><span data-verbatim>{catalog.get(drag.held)?.name}</span><strong>{dropLabel}</strong></div>}
    {discard && <Modal title="放弃未保存的排序？" closeOnBackdrop={false} onClose={() => setDiscard(false)}><p>返回列表会丢弃本次编辑，已保存的队列不变。</p><div className="modal-footer"><button className="button" autoFocus onClick={() => setDiscard(false)}>继续编辑</button><button className="button danger-quiet" onClick={onBack}>放弃更改</button></div></Modal>}
  </div></Localized></Modal>
}
