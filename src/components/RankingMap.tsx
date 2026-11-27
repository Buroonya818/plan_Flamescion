import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import type { RankingLink, RankingNode } from '../types'
import { Localized } from '../lib/i18n'
import { RankingAssociations, type AssociationActions } from './RankingAssociations'

interface TreeProps { childrenByParent: Map<string | null, RankingNode[]>; frames: Map<string, string[]>; parent: string | null; render: (id: string) => ReactNode; context: (id: string, e: MouseEvent) => void }
function Branches(props: TreeProps) {
  const { childrenByParent, frames, parent, render, context } = props, children = childrenByParent.get(parent)
  if (!children?.length) return null
  return <ul className="rank-branches">{children.map(n => {
    const group = frames.get(n.id)
    if (group && group[0] !== n.id) return null
    return <li key={n.id} data-branch-parent={parent ?? ''} className={group ? 'rank-group-item' : undefined} style={group ? { '--group-offset': `calc(${(group.length - 1) / 2} * (var(--node-width) + 6px))` } as CSSProperties : undefined}>
      {group ? <div className="rank-composite" data-rank-frame={n.id} onContextMenu={e => context(n.id, e)}><div>{group.map(id => <Localized key={id}>{render(id)}</Localized>)}</div></div> : <Localized>{render(n.id)}</Localized>}
      <Branches {...props} parent={n.id} />
    </li>
  })}</ul>
}
export function RankingMap({ links, actions, ...props }: Omit<TreeProps, 'parent'> & { links?: RankingLink[]; actions: AssociationActions }) {
  return <div className={`rank-map${links?.length ? ' has-links' : ''}`}><Branches {...props} parent={null} />{!!links?.length && <RankingAssociations links={links} tree={props.childrenByParent} frames={props.frames} {...actions} />}</div>
}
