import { useEffect, useState } from 'react'
import { PopupNotice } from './PopupNotice'
import { cloudRequest } from '../lib/cloud'
import { Localized } from '../lib/i18n'
import { Icon } from './Icon'

interface ShareStatus { initialized: boolean; detailPasswordRequired: boolean; detailPasswordSet: boolean; username: string }
export function ShareModeSelector({ username, onSelect }: { username: string; onSelect: (mode: 'detail' | 'large') => void }) {
  const [status, setStatus] = useState<ShareStatus | null>(null)
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function refresh() {
    setBusy(true); setError('')
    try {
      const next = await cloudRequest<ShareStatus>('share-status', 'GET', undefined, { publicUser: username })
      if (!next.initialized || typeof next.detailPasswordRequired !== 'boolean') throw new Error('只读分享页面不可用。')
      setStatus(next); return next
    } catch (failure) { setStatus(null); setError(failure instanceof Error ? failure.message : '只读分享页面不可用。'); return null }
    finally { setBusy(false) }
  }
  useEffect(() => { void refresh() }, [username])
  async function detail() {
    const next = await refresh()
    if (!next) return
    onSelect('detail')
  }
  return <Localized><main className="mode-page mode-selection-page"><section className="mode-panel panel">
    <div className="mode-brand"><Icon name="plane" size={32} /><span>FLAMESCION</span></div><p className="shared-user" data-verbatim>{status?.username ?? username}</p><h1>选择查看模式</h1><p className="information-intro">只读分享 · 无需账号登录</p>
    <div className="mode-options">
      <button className="mode-card" disabled={busy || !status} onClick={() => void detail()}><Icon name="list" size={26} /><strong>详细模式</strong><span>{status?.detailPasswordRequired === false ? '免密查看 · 完整只读进度' : '免密进入 · 敏感信息可解锁'}</span></button>
      <button className="mode-card" disabled={busy || !status} onClick={() => onSelect('large')}><Icon name="spark" size={26} /><strong>录取模式</strong><span>公开只读 · Offer 名称与时间</span></button>
    </div>
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div className="channel-controls"><button className="button" disabled={busy} onClick={() => void refresh()}>重新连接</button></div>
  </section></main></Localized>
}
