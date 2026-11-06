import { useEffect, useRef, useState } from 'react'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { Publication } from '../shared'
import { pdfBytes } from './api'

GlobalWorkerOptions.workerSrc = worker

/** Canvas only: do not mount scripting, annotation/action links, XFA or attachment viewers. */
export function PdfReader({ publication, onReady }: { publication: Publication; onReady: (ready: boolean) => void }) {
  const container = useRef<HTMLDivElement>(null), ready = useRef(onReady)
  ready.current = onReady
  const [error, setError] = useState(''), [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let stopped = false
    let task: ReturnType<typeof getDocument> | undefined
    const canvases = container.current!
    ready.current(false); setError(''); canvases.replaceChildren()
    void (async () => {
      const data = await pdfBytes(publication)
      if (stopped) return
      // PDF.js 6 has removed the old isEvalSupported option; never bypass its current types.
      task = getDocument({ data, enableXfa: false, useSystemFonts: true, useWasm: false, maxImageSize: 16_000_000, stopAtErrors: true })
      const doc = await task.promise
      for (let index = 1; index <= doc.numPages; index++) {
        if (stopped) return
        const page = await doc.getPage(index), viewport = page.getViewport({ scale: 1.35 })
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height)
        canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `PDF ${index} / ${doc.numPages}`)
        canvases.append(canvas)
        await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport }).promise
        page.cleanup()
      }
      if (!stopped) ready.current(true)
    })().catch(error => { if (!stopped) setError(error instanceof Error ? error.message : 'PDF加载失败。') })
    return () => { stopped = true; ready.current(false); void task?.destroy(); canvases.replaceChildren() }
  }, [publication.id, attempt])
  return <section className="t10043-reader" aria-label="上书PDF / Petition PDF"><div ref={container} />{error && <p role="alert">{error} <button type="button" onClick={() => setAttempt(value => value + 1)}>重试 / Retry</button></p>}</section>
}
