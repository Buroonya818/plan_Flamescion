import { useEffect, useState } from 'react'
import { cloudRequest, parseSnapshot } from '../lib/cloud'
import type { CloudSnapshot } from '../lib/cloud'
import type { AppData } from '../types'
import { OfferView } from './OfferView'
import { Localized } from '../lib/i18n'

export function PublicOffers({ username }: { username: string }) {
  const [data, setData] = useState<AppData | null>(null), [error, setError] = useState('')
  useEffect(() => {
    let active = true
    const load = async () => {
      try { const result = parseSnapshot(await cloudRequest<CloudSnapshot>('offers', 'GET', undefined, { publicUser: username }), true); if (active) { setData(result.data); setError('') } }
      catch (failure) { if (active) { setData(null); setError(failure instanceof Error ? failure.message : '公开录取页面不可用。') } }
    }
    void load(); const timer = window.setInterval(() => void load(), 30000)
    return () => { active = false; window.clearInterval(timer) }
  }, [username])
  const exit = () => { window.location.href = window.location.pathname }
  return data ? <OfferView data={data} cloud error={error} onExit={exit} /> : <Localized><main className="mode-page"><section className="panel"><h1>录取模式</h1><p role={error ? 'alert' : 'status'}>{error || '正在读取云端存档…'}</p><button className="button" onClick={exit}>返回主页</button></section></main></Localized>
}
