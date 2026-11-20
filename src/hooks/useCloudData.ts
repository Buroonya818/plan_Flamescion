import { useCallback, useEffect, useRef, useState } from 'react'
import { CloudError, cloudRequest, parseSnapshot } from '../lib/cloud'
import type { CloudSnapshot } from '../lib/cloud'
import { createInitialData } from '../lib/domain'
import type { AppData, ViewMode } from '../types'
import { FULL_DETAIL } from '../lib/detailAccess'
import { detailConcealed, rememberConcealed } from '../lib/detailPreference'

export function useCloudData(mode: ViewMode, sharedUser?: string, scope = 'cloud') {
  const [data, setData] = useState(createInitialData)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const [detailVisibility, setDetailVisibility] = useState(FULL_DETAIL)
  const snapshot = useRef<CloudSnapshot | null>(null)
  const active = useRef(false)
  const writing = useRef(false)
  const generation = useRef(0)
  const expired = useRef(false)
  const concealed = useRef(mode === 'detail' && detailConcealed(scope))

  const reload = useCallback(async (replace = true) => {
    if (writing.current) return false
    const read = ++generation.current
    try {
      const action = mode === 'large' ? 'offers' : 'data'
      const result = parseSnapshot(await cloudRequest<CloudSnapshot>(sharedUser === undefined ? action : `share-${action}`, 'GET', undefined, { ...(sharedUser === undefined ? {} : { publicUser: sharedUser }), ...(mode === 'detail' && concealed.current ? { conceal: 'true' } : {}) }), mode === 'large')
      if (!active.current || read !== generation.current) return false
      if (mode === 'admin' && result.authenticated !== true) { expired.current = true; throw new CloudError('管理员会话已失效，请登出并重新登录。', 401) }
      if (mode === 'admin' && snapshot.current && !replace && result.revision !== snapshot.current.revision && JSON.stringify(result.data) !== JSON.stringify(snapshot.current.data)) {
        setError('另一设备已修改云端存档。当前版本与草稿已保留；请先导出需要保留的内容，再载入最新数据。')
        return false
      }
      snapshot.current = result
      // Preserve references for identical polls, but compare the payload and policy too:
      // the same archive revision can have a different projection after a session expires.
      setData(previous => JSON.stringify(previous) === JSON.stringify(result.data) ? previous : result.data)
      const visibility = result.detailVisibility ?? FULL_DETAIL
      setDetailVisibility(previous => JSON.stringify(previous) === JSON.stringify(visibility) ? previous : visibility)
      setReady(true); setError(''); expired.current = false
      return true
    } catch (failure) {
      if (active.current && read === generation.current && mode === 'detail' && failure instanceof CloudError && [401, 403].includes(failure.status)) { snapshot.current = null; setData(createInitialData()); setReady(false) }
      if (active.current && read === generation.current) setError(failure instanceof Error ? failure.message : '云端读取失败。')
      return false
    }
  }, [mode, sharedUser])

  useEffect(() => {
    active.current = true
    void reload()
    const refresh = () => { if (document.visibilityState === 'visible') void reload(false) }
    const security = (event: Event) => {
      const pending = reload(false)
      if (event instanceof CustomEvent && Array.isArray(event.detail?.pending)) event.detail.pending.push(pending)
    }
    const timer = window.setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('flamescion-security-changed', security)
    return () => { active.current = false; generation.current++; window.clearInterval(timer); window.removeEventListener('focus', refresh); document.removeEventListener('visibilitychange', refresh); window.removeEventListener('flamescion-security-changed', security) }
  }, [reload])

  async function commit(next: AppData, _replace = false, _businessChange = true): Promise<boolean> {
    if (sharedUser !== undefined || mode !== 'admin' || !active.current || writing.current || !snapshot.current || expired.current) return false
    writing.current = true; generation.current++; setBusy(true)
    try {
      const result = parseSnapshot(await cloudRequest<CloudSnapshot>('save', 'PUT', { data: next, revision: snapshot.current.revision }))
      if (!active.current) return false
      snapshot.current = result
      setData(result.data); setError(''); setSavedAt(new Date())
      return true
    } catch (failure) {
      if (failure instanceof CloudError && failure.status === 401) expired.current = true
      if (active.current) setError(failure instanceof Error ? failure.message : '云端保存失败，请保留草稿。')
      return false
    } finally { writing.current = false; if (active.current) setBusy(false) }
  }

  // A network-backed store never falls back to or overwrites the legacy offline key.
  async function hideSensitive() {
    if (mode !== 'detail') return
    // Invalidate in-flight full reads and discard the full snapshot immediately.
    concealed.current = true; rememberConcealed(scope, true); generation.current++
    snapshot.current = null; setData(createInitialData()); setReady(false)
    try { await cloudRequest(sharedUser === undefined ? 'detail-logout' : 'share-logout', 'POST', {}, sharedUser === undefined ? {} : { publicUser: sharedUser }) }
    finally { await reload(true) }
  }
  async function revealSensitive() { concealed.current = false; rememberConcealed(scope, false); await reload(true) }
  return { data, detailVisibility, commit, error, raw: null, savedAt, ready, busy, reload: () => reload(true), hideSensitive, revealSensitive }
}
