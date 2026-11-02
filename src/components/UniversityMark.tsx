import { useState } from 'react'
import type { UniversityBranding } from '../lib/universityBranding'

/** No external requests or fallback lookups. Missing images fail closed without an empty-image icon. */
export function UniversityMark({ branding, className = '', alt = '' }: { branding: UniversityBranding; className?: string; alt?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return <img className={`university-mark ${className}`} src={branding.path} width={branding.width} height={branding.height} alt={alt} aria-hidden={alt ? undefined : true} loading="lazy" decoding="async" draggable={false} onError={() => setFailed(true)} />
}
