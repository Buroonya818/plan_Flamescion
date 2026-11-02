import { useEffect, useState } from 'react'
import type { ComponentType } from 'react'
import { Modal } from './Modal'
import { Localized, tr } from '../lib/i18n'

/** Cache a requested feature, not the whole application; failures leave the archive and current mode mounted. */
export function deferred<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, title: string, panel = false) {
  let loaded: ComponentType<P> | null = null, pending: Promise<ComponentType<P>> | null = null
  return function DeferredFeature(props: P) {
    const [Feature, setFeature] = useState<ComponentType<P> | null>(() => loaded)
    const [failed, setFailed] = useState(false)
    useEffect(() => {
      if (Feature) return
      let active = true
      if (!pending) pending = load().then(module => { loaded = module.default; return module.default }).catch(error => { pending = null; throw error })
      void pending.then(component => { if (active) setFeature(() => component) }).catch(() => { if (active) setFailed(true) })
      return () => { active = false }
    }, [Feature])
    if (Feature) return <Feature {...props} />
    const content = <Localized><div className="deferred-status" role={failed ? 'alert' : 'status'}><p>{failed ? '功能加载失败，存档未改变。请检查网络后重试。' : '正在加载此功能，存档仍然保留。'}</p>{failed && <button className="button" onClick={() => { if (window.confirm(tr('重新载入页面会放弃未保存草稿；已保存存档保留。确定继续？'))) window.location.reload() }}>重新载入页面</button>}</div></Localized>
    const close = (props as { onClose?: () => void }).onClose
    return panel ? <section className="panel">{content}</section> : <Modal title={title} onClose={() => close?.()}>{content}</Modal>
  }
}
