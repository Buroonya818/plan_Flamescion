import { useEffect, useRef, useState } from 'react'
import type { AppData } from '../types'
import { createInitialData, loadData, saveData, STORAGE_KEY } from '../lib/domain'

function initialLoad() {
  try {
    const result = loadData(window.localStorage)
    return { ...result, baseline: window.localStorage.getItem(STORAGE_KEY) }
  } catch {
    return { data: createInitialData(), raw: null, baseline: null, error: '浏览器禁止本地存储，无法保存修改。请允许站点存储后刷新；当前不会覆盖任何存档。' }
  }
}

export function useApplicationData(editable: boolean) {
  const [initial] = useState(initialLoad)
  const [data, setData] = useState(initial.data)
  const [error, setError] = useState(initial.error)
  const [raw, setRaw] = useState(initial.raw)
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const baseline = useRef(initial.baseline)
  const active = useRef(false)
  useEffect(() => { active.current = true; return () => { active.current = false } }, [])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if ((event.key === STORAGE_KEY || event.key === null) && event.newValue !== baseline.current) {
        if (editable) setError('另一个页面已修改本地存档。为避免覆盖，请先导出当前页面数据，再刷新；也可以通过确认导入或清空来替换。')
        else {
          const latest = initialLoad()
          setData(latest.data); setError(latest.error); setRaw(latest.raw); baseline.current = latest.baseline
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [editable])

  function commit(next: AppData, replace = false, businessChange = true): boolean {
    if (!editable || !active.current) return false
    try {
      if (!replace && (raw !== null || window.localStorage.getItem(STORAGE_KEY) !== baseline.current)) {
        setError('当前存档处于保护状态，修改未保存。请先备份，再刷新、导入有效备份或确认清空。')
        return false
      }
      if (!replace && JSON.stringify(next) === JSON.stringify(data)) return true
      const saved = businessChange ? { ...next, updatedAt: new Date().toISOString() } : next
      saveData(window.localStorage, saved)
      baseline.current = JSON.stringify(saved)
      setData(saved)
      setError('')
      setRaw(null)
      setSavedAt(new Date())
      return true
    } catch {
      setError('保存失败：浏览器存储不可用或空间不足。修改尚未生效，请保留当前编辑内容、导出已有进度，并检查浏览器设置。')
      return false
    }
  }

  function reload() {
    const latest = initialLoad()
    setError(latest.error); setRaw(latest.raw)
    if (latest.error) return false
    baseline.current = latest.baseline
    setData(previous => JSON.stringify(previous) === JSON.stringify(latest.data) ? previous : latest.data)
    return true
  }
  return { data, commit, error, raw, savedAt, reload }
}
