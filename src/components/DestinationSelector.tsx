import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { DESTINATIONS, destinationFor, OTHER_DESTINATIONS, POPULAR_DESTINATIONS } from '../data/destinations'
import type { Destination } from '../data/destinations'
import { tr, useLocale } from '../lib/i18n'

/** Self-hosted SVGs also work on Windows where emoji flags are often letters. */
export function DestinationLabel({ destination }: { destination: Destination }) {
  return <span className="destination-label"><img className="destination-flag" src={`/flags/${destination.alpha2.toLowerCase()}.svg`} alt="" />{destination.eu && <img className="destination-flag" src="/flags/eu.svg" alt={tr('欧盟成员')} />}<span><b>{destination.code}</b> · {tr(destination.name)}</span></span>
}

export function DestinationSelector({ value, onChange, alphabetical = false, label = '所属国家地区', emptyLabel = '未选择' }: { value: string; onChange: (value: string) => void; alphabetical?: boolean; label?: string; emptyLabel?: string }) {
  useLocale()
  const id = useId(), root = useRef<HTMLDivElement>(null), trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const options = [undefined, ...(alphabetical ? DESTINATIONS : [...POPULAR_DESTINATIONS, ...OTHER_DESTINATIONS])]
  const index = Math.max(0, options.findIndex(d => d?.code === value))
  const selected = destinationFor(value)
  const typeahead = useRef({ text: '', at: 0 })
  const [active, setActive] = useState(index)
  useEffect(() => {
    if (!open) return
    buttons.current[active]?.focus({ preventScroll: true })
    buttons.current[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])
  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  function choose(code: string) { onChange(code); setOpen(false); trigger.current?.focus({ preventScroll: true }) }
  function navigate(event: KeyboardEvent) {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpen(false); trigger.current?.focus(); return }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      setActive(event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : (active + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
    } else if (event.key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey && event.key !== ' ') {
      event.preventDefault()
      const now = Date.now(), text = (now - typeahead.current.at < 800 ? typeahead.current.text : '') + event.key.toLowerCase()
      typeahead.current = { text, at: now }
      const next = options.findIndex(d => d && (d.code.toLowerCase().startsWith(text) || tr(d.name).toLowerCase().startsWith(text)))
      if (next >= 0) setActive(next)
    }
  }
  return <div className="destination-field" ref={root} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
    <span id={`${id}-label`}>{tr(label)}</span>
    <button type="button" ref={trigger} className="destination-trigger" aria-labelledby={`${id}-label ${id}-value`} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-list` : undefined}
      onClick={() => { setActive(index); setOpen(!open) }} onKeyDown={event => { if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); setActive(index); setOpen(true) } }}>
      <span id={`${id}-value`}>{selected ? <DestinationLabel destination={selected} /> : tr(emptyLabel)}</span><span aria-hidden="true">▾</span>
    </button>
    {open && <div id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className="destination-options" onKeyDown={navigate}>
      {options.map((d, i) => <div key={d?.code ?? ''}>
        {!alphabetical && (i === 1 || i === POPULAR_DESTINATIONS.length + 1) && <div className="destination-group" aria-hidden="true">{tr(i === 1 ? '热门目的地' : '其它目的地')}</div>}
        <button type="button" role="option" aria-selected={i === index} tabIndex={i === active ? 0 : -1} ref={node => { buttons.current[i] = node }} onFocus={() => setActive(i)} onClick={() => choose(d?.code ?? '')}>{d ? <DestinationLabel destination={d} /> : tr(emptyLabel)}{i === index && <span aria-hidden="true">✓</span>}</button>
      </div>)}
    </div>}
  </div>
}
