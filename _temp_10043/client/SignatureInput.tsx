import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'

const WIDTH = 1000, HEIGHT = 320
const FONTS = ['italic 64px cursive', 'italic 64px Georgia, serif', '600 64px "Segoe UI", sans-serif']
export type SignatureMethod = 'draw' | 'text' | 'image'
export function SignatureInput({ onChange }: { onChange: (png: string, method: SignatureMethod) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), held = useRef<number | null>(null)
  const [method, setMethod] = useState<SignatureMethod>('draw'), [text, setText] = useState(''), [font, setFont] = useState(0), [error, setError] = useState('')
  const callback = useRef(onChange); callback.current = onChange
  function clear() { const ctx = canvas.current!.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, WIDTH, HEIGHT); held.current = null; callback.current('', method); setError('') }
  useEffect(() => { clear(); setText(''); /* Never persist personal signatures in browser storage. */ }, [method]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (method !== 'text') return
    clear()
    if (!text.trim()) return
    const ctx = canvas.current!.getContext('2d')!
    ctx.font = FONTS[font]; const ratio = Math.min(1, (WIDTH - 72) / ctx.measureText(text).width)
    ctx.font = FONTS[font].replace('64px', `${Math.floor(64 * ratio)}px`); ctx.fillStyle = '#17233c'; ctx.textBaseline = 'middle'
    ctx.fillText(text, 36, HEIGHT / 2)
    callback.current(canvas.current!.toDataURL('image/png'), method)
  }, [text, font, method]) // eslint-disable-line react-hooks/exhaustive-deps
  const point = (event: PointerEvent<HTMLCanvasElement>) => { const rect = event.currentTarget.getBoundingClientRect(); return [Math.max(0, Math.min(WIDTH, (event.clientX - rect.left) / rect.width * WIDTH)), Math.max(0, Math.min(HEIGHT, (event.clientY - rect.top) / rect.height * HEIGHT))] as const }
  function down(event: PointerEvent<HTMLCanvasElement>) {
    if (method !== 'draw' || held.current !== null || event.button !== 0) return
    held.current = event.pointerId; event.currentTarget.setPointerCapture(event.pointerId)
    const ctx = event.currentTarget.getContext('2d')!, [x, y] = point(event)
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#17233c'
  }
  function move(event: PointerEvent<HTMLCanvasElement>) { if (held.current !== event.pointerId) return; const ctx = event.currentTarget.getContext('2d')!; ctx.lineTo(...point(event)); ctx.stroke() }
  function end(event: PointerEvent<HTMLCanvasElement>) { if (held.current !== event.pointerId) return; move(event); held.current = null; callback.current(event.currentTarget.toDataURL('image/png'), method) }
  async function image(file: File | undefined) {
    if (!file) return
    setError('')
    try {
      if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2 * 1024 * 1024) throw new Error('仅支持2MB以内PNG/JPG图片。')
      const bitmap = await createImageBitmap(file)
      try {
        if (bitmap.width * bitmap.height > 16_000_000) throw new Error('图片像素过大，请先缩小。')
        clear(); const ctx = canvas.current!.getContext('2d')!, scale = Math.min((WIDTH - 40) / bitmap.width, (HEIGHT - 32) / bitmap.height)
        const width = bitmap.width * scale, height = bitmap.height * scale
        ctx.drawImage(bitmap, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height)
        callback.current(canvas.current!.toDataURL('image/png'), method)
      } finally { bitmap.close() }
    } catch (error) { clear(); setError(error instanceof Error ? error.message : '图片处理失败。') }
  }
  return <fieldset className="t10043-signature"><legend>您的签名 / Your signature</legend>
    <label>签名方式 / Method<select aria-label="签名方式 / Method" value={method} onChange={event => setMethod(event.target.value as SignatureMethod)}><option value="draw">手写 / Draw</option><option value="text">文字艺术字体 / Styled text</option><option value="image">PNG/JPG图片 / Image</option></select></label>
    {method === 'text' && <div className="t10043-grid"><label>签名文字 / Signature text<input maxLength={80} value={text} onChange={event => setText(event.target.value)} /></label><label>系统字体 / System font<select aria-label="系统字体 / System font" value={font} onChange={event => setFont(Number(event.target.value))}><option value={0}>手写体 / Cursive</option><option value={1}>衬线斜体 / Serif italic</option><option value={2}>清晰字体 / Sans serif</option></select></label></div>}
    {method === 'image' && <label>上传签名 / Upload signature<input type="file" accept="image/png,image/jpeg" onChange={event => void image(event.target.files?.[0])} /></label>}
    <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-label="您的签名 / Your signature" onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end} style={{ touchAction: method === 'draw' ? 'none' : 'auto' }} />
    <p>支持鼠标、触屏与艺术字外观。图片将规范化并移除元数据；不上传SVG、字体或其它附件。手写图像不是证书数字签名。</p>
    <button type="button" onClick={() => { clear(); setText('') }}>清空签名 / Clear</button>{error && <p role="alert">{error}</p>}
  </fieldset>
}
