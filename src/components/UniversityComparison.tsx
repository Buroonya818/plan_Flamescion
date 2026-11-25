import { useRef } from 'react'
import type { University } from '../lib/universities'
import { NATIONAL_RANKING_LABEL, RANKING_KEYS, RANKING_LABELS, UNIVERSITY_COMPARE_LIMIT } from '../lib/universities'
import { tf, tr, useLocale } from '../lib/i18n'
import { Modal } from './Modal'

export function UniversityComparison({ schools, onRemove, onClear, onClose }: {
  schools: readonly University[]; onRemove: (id: string) => void; onClear: () => void; onClose: () => void
}) {
  const locale = useLocale(), back = useRef<HTMLButtonElement>(null)
  const removals = useRef(new Map<string, HTMLButtonElement>())
  function remove(index: number) {
    // Keep keyboard focus in the dialog when the focused column disappears.
    const next = schools[index + 1] ?? schools[index - 1]
    const focusTarget = next ? removals.current.get(next.id) : back.current
    focusTarget?.focus()
    onRemove(schools[index].id)
  }
  return <Modal title="大学对比" wide className="comparison-modal" onClose={onClose}>
    {schools.length === 0 ? <p>还没有选校。回到院校列表，勾选“加入对比”，最多可选 5 所，不限地区。</p> : <>
      <p className="readonly-caption">只列本校排名，不借用母校或合作院校的名次。NA 不代表 0；全美榜不适用于非美国院校。</p>
      <p className="field-hint">{schools.length === UNIVERSITY_COMPARE_LIMIT ? '已选满 5 所，移除一所后可继续添加。' : tf('已选 {0} / {1} 所', [schools.length, UNIVERSITY_COMPARE_LIMIT])} <span className="comparison-scroll-hint">表格可左右滑动。</span></p>
      <div className="comparison-scroll" role="region" tabIndex={0} aria-label="排名对比表格区域">
        <table className="comparison-table" aria-label="本校排名对照表"><thead><tr><th scope="col">榜单及版本</th>
          {schools.map((u, index) => <th key={u.id} scope="col" data-university-id={u.id}>
            <span className="comparison-code" data-verbatim>{u.country}</span><span data-verbatim>{u.names[locale]}</span>
            <button type="button" className="text-button" aria-label={tf('移出对比：{0}', [u.names[locale]])} onClick={() => remove(index)} ref={node => { if (node) removals.current.set(u.id, node); else removals.current.delete(u.id) }}>移出对比</button>
          </th>)}
        </tr></thead><tbody>
          {RANKING_KEYS.map(key => <tr key={key}><th scope="row" data-verbatim>{RANKING_LABELS[key]}</th>{schools.map(u => <td key={u.id} data-verbatim>{u.rankings[key] ?? 'NA'}</td>)}</tr>)}
          <tr><th scope="row" data-verbatim>{NATIONAL_RANKING_LABEL}</th>{schools.map(u => <td key={u.id}>{u.country === 'USA' ? u.nationalRank ?? 'NA' : tr('不适用')}</td>)}</tr>
        </tbody></table>
      </div>
    </>}
    <div className="modal-footer"><button type="button" className="button" disabled={!schools.length} onClick={() => { back.current?.focus(); onClear() }}>清空对比</button><button type="button" ref={back} className="button primary" onClick={onClose}>继续选校</button></div>
  </Modal>
}
