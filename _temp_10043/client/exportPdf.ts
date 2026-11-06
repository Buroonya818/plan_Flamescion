import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import type { Publication, SignatureView } from '../shared'
import { maskId, maskName, schoolFor } from '../shared'

export const SIGNATURES_PER_PAGE = 8
export const VOLUME_SIZE = 250
export const appendixPages = (count: number) => Math.ceil(count / SIGNATURES_PER_PAGE)
function lines(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lineHeight: number) {
  let line = '', rows = 0
  for (const char of [...text]) {
    if (line && ctx.measureText(line + char).width > width) { ctx.fillText(line, x, y + rows++ * lineHeight); line = char } else line += char
  }
  if (line) ctx.fillText(line, x, y + rows++ * lineHeight)
  return rows
}
async function signatureCard(record: SignatureView, index: number): Promise<Uint8Array> {
  const canvas = document.createElement('canvas'); canvas.width = 1020; canvas.height = 656
  const ctx = canvas.getContext('2d')!, school = schoolFor(record.schoolId)!, major = school.majors.find(value => value.code === record.major)!
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#c7cddb'; ctx.lineWidth = 3; ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4)
  ctx.fillStyle = '#17233c'; ctx.font = 'bold 37px sans-serif'
  ctx.fillText(`#${index + 1}  ${record.cohort === 'parent' ? '家长 / Parent' : record.cohort === 'alumni' ? '21以前校友 / Alumni' : record.cohort + '级 / Cohort'}`, 28, 52)
  ctx.font = '32px sans-serif'
  let y = 103
  y += lines(ctx, `${major.code} — ${major.zh}`, 28, y, 955, 40) * 40
  y += lines(ctx, school.en, 28, y + 4, 955, 37) * 37 + 8
  ctx.fillText(record.cohort === 'parent' ? '学号／姓名未收集 / No ID or name collected' : `${maskId(record.studentId)}  |  ${maskName(record.name)}`, 28, y)
  const image = new Image(); image.src = record.signature; await image.decode()
  const area = { x: 28, y: 315, width: 955, height: 216 }, scale = Math.min(area.width / image.width, area.height / image.height)
  ctx.drawImage(image, area.x + (area.width - image.width * scale) / 2, area.y + (area.height - image.height * scale) / 2, image.width * scale, image.height * scale)
  ctx.font = '28px sans-serif'; ctx.fillStyle = '#404d63'
  const kind = record.kind === 'green' ? '跨版本授权 / Continuing consent' : '仅本版本 / This version only'
  ctx.fillText(kind, 28, 565)
  ctx.font = '24px sans-serif'
  lines(ctx, `原签署版本 / Signed: ${record.publication.version} · ${record.submittedAt.slice(0, 10)}`, 28, 594, 955, 28)
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('签名卡生成失败。')), 'image/png'))
  return new Uint8Array(await blob.arrayBuffer())
}

/** The admin browser does the merge locally; no personal data is sent to an external PDF service. */
export async function createSignedPdf(original: Uint8Array, publication: Publication, records: SignatureView[], exportedAt: string, offset = 0, total = records.length) {
  const doc = await PDFDocument.load(original, { updateMetadata: false }), font = await doc.embedFont(StandardFonts.Helvetica)
  const originalCount = doc.getPageCount(), pages = appendixPages(records.length)
  for (let start = 0; start < records.length; start += SIGNATURES_PER_PAGE) {
    const page = doc.addPage([595.28, 841.89]), pageIndex = Math.floor(start / SIGNATURES_PER_PAGE)
    page.drawText('Student / parent signatures - privacy-masked appendix', { x: 36, y: 805, size: 12, font, color: rgb(.1, .15, .25) })
    page.drawText(`Publication: ${publication.id}`, { x: 36, y: 786, size: 8, font })
    page.drawText(`PDF SHA256: ${publication.sha256}`, { x: 36, y: 772, size: 7, font })
    page.drawText(`Export: ${exportedAt} | This volume: ${records.length} | Snapshot total: ${total}`, { x: 36, y: 758, size: 8, font })
    const chunk = records.slice(start, start + SIGNATURES_PER_PAGE)
    for (let index = 0; index < chunk.length; index++) {
      const image = await doc.embedPng(await signatureCard(chunk[index], offset + start + index))
      page.drawImage(image, { x: 36 + index % 2 * 267.5, y: 574 - Math.floor(index / 2) * 171, width: 255.5, height: 164 })
    }
    page.drawText(`Appendix ${pageIndex + 1}/${pages} | Document page ${originalCount + pageIndex + 1}/${originalCount + pages}`, { x: 36, y: 27, size: 9, font })
  }
  doc.setTitle('Petition - signed privacy-masked copy'); doc.setAuthor('TEMP-10043'); doc.setSubject(`Publication ${publication.id}; source SHA256 ${publication.sha256}`)
  return doc.save()
}
