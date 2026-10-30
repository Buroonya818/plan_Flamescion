import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { tf, tr } from '../lib/i18n'
import { Icon } from './Icon'

export function usePanelCollapse(title: string) {
  const [collapsed, setCollapsed] = useState(false)
  const id = useId()
  const toggle = <button type="button" className="panel-collapse-toggle" aria-label={tf(collapsed ? '展开{0}' : '折叠{0}', [tr(title)])} aria-expanded={!collapsed} aria-controls={id} onClick={() => setCollapsed(v => !v)}><span className={collapsed ? 'collapse-chevron is-collapsed' : 'collapse-chevron'}><Icon name="down" size={18} /></span><span>{tr(collapsed ? '展开' : '折叠')}</span></button>
  return { collapsed, id, toggle, expand: () => setCollapsed(false) }
}
export function CollapseBody({ collapsed, id, children }: { collapsed: boolean; id: string; children: ReactNode }) {
  return <div id={id} className={`panel-collapse-body${collapsed ? ' is-collapsed' : ''}`} aria-hidden={collapsed} inert={collapsed}><div className="panel-collapse-inner">{children}</div></div>
}
