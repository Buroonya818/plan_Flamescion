import { useState } from 'react'
import { RANKING_QUICK_HELP } from '../data/rankingQuickHelp'
import { Localized } from '../lib/i18n'
import { Modal } from './Modal'

/** The same four steps are available in the library and beside the board, without leaving a draft. */
export function RankingHelp({ disabled = false }: { disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  return <Localized><button type="button" className="button small rank-help-button" disabled={disabled} aria-haspopup="dialog" onClick={() => setOpen(true)}>模拟排序说明</button>
    {open && <Modal title="模拟排序说明" onClose={() => setOpen(false)}><ol className="rank-quick-help">{RANKING_QUICK_HELP.map(text => <li key={text}>{text}</li>)}</ol></Modal>}
  </Localized>
}
