import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Localized } from '../lib/i18n'

/** Deliberately local, silent and finite. Never writes an application record. */
export function Celebration({ automatic = false }: { automatic?: boolean }) {
  const [burst, setBurst] = useState<{ id: number; kind: 'fireworks' | 'starlight'; reduced: boolean } | null>(null)
  useEffect(() => { if (automatic) setBurst({ id: Date.now(), kind: 'fireworks', reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches }) }, [automatic])
  useEffect(() => {
    if (!burst) return
    const timer = window.setTimeout(() => setBurst(null), 2600)
    return () => window.clearTimeout(timer)
  }, [burst])
  return <Localized>{!automatic && <button type="button" className="button small celebrate-button" onClick={() => setBurst({ id: Date.now(), kind: Math.random() < .5 ? 'fireworks' : 'starlight', reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches })}><span aria-hidden="true">✦ </span>庆祝</button>}
    {burst && <div key={burst.id} className={`celebration celebration-${burst.kind}${burst.reduced ? ' celebration-still' : ''}`} data-testid="celebration" role="status"><span className="celebration-message">每一份努力，都值得庆祝！</span><div aria-hidden="true">{Array.from({ length: burst.reduced ? 0 : 48 }, (_, index) => <i key={index} style={{ '--angle': `${index * 137.5}deg`, '--distance': `${65 + index % 5 * 27}px`, '--x': `${5 + index * 17 % 90}%`, '--y': `${50 + index * 13 % 40}%`, '--delay': `${index % 6 * 65}ms`, '--spark': ['#df5071', '#efb344', '#4f9be1', '#8d68cc', '#44a98c'][index % 5] } as CSSProperties} />)}</div></div>}
  </Localized>
}
