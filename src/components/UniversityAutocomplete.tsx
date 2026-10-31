import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { searchUniversities } from '../lib/universities'
import type { University } from '../lib/universities'
import { tr, useLocale } from '../lib/i18n'

export function UniversityAutocomplete({ universities, value, onChange, onPick }: { universities: readonly University[]; value: string; onChange: (value: string) => void; onPick: (university: University) => void }) {
  const locale = useLocale(), id = useId()
  const [show, setShow] = useState(false), [active, setActive] = useState(-1)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setShow(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [])
  const matches = useMemo(() => value.trim() ? searchUniversities(universities, value).slice(0, 8) : [], [universities, value])
  const expanded = show && matches.length > 0
  function pick(u: University) { onPick(u); setShow(false); setActive(-1) }
  return <div className="university-autocomplete" ref={root} onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setShow(false) }}>
    <label htmlFor={id}>{tr('院校名称')}</label>
    <input id={id} role="combobox" aria-autocomplete="list" aria-haspopup="listbox" aria-expanded={expanded} aria-controls={expanded ? `${id}-list` : undefined} aria-activedescendant={expanded && active >= 0 ? `${id}-${active}` : undefined}
      value={value} maxLength={200} autoComplete="off" onChange={event => { onChange(event.target.value); setShow(true); setActive(-1) }}
      onKeyDown={event => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); setShow(false); return }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          if (!matches.length) return
          event.preventDefault(); setShow(true)
          setActive(index => index < 0 ? event.key === 'ArrowDown' ? 0 : matches.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
        } else if (event.key === 'Enter' && expanded && active >= 0) { event.preventDefault(); pick(matches[active]) }
      }} />
    {expanded && <div id={`${id}-list`} role="listbox" aria-label={tr('候选院校')} className="university-suggestions">
      {matches.map((u, index) => <button type="button" role="option" id={`${id}-${index}`} key={u.id} tabIndex={-1} aria-selected={active === index}
        onMouseDown={event => event.preventDefault()} onClick={() => pick(u)} onPointerMove={event => { if (event.pointerType === 'mouse') setActive(index) }}>
        <strong data-verbatim>{u.names[locale]}</strong><span data-verbatim>{u.nameEn}</span><small data-verbatim>{u.abbreviation}</small>
      </button>)}
    </div>}
  </div>
}
