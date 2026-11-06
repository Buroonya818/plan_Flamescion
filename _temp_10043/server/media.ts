import { PDFDocument, PDFName } from 'pdf-lib'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
// Pure JS PNG decoder, no native service and no third-party upload.
const { PNG } = require('pngjs') as { PNG: { sync: { read(bytes: Buffer, options: { checkCRC: boolean }): { width: number; height: number; data: Buffer }; write(image: { width: number; height: number; data: Buffer }): Buffer } } }

export function normalizedSignature(input: unknown): string {
  if (typeof input !== 'string' || input.length > 360_000 || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(input)) throw new Error('签名必须为规范PNG图片。')
  const bytes = Buffer.from(input.slice('data:image/png;base64,'.length), 'base64')
  if (bytes.length < 33 || bytes.length > 256_000 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || bytes.toString('ascii', 12, 16) !== 'IHDR') throw new Error('签名图片无效或过大。')
  const width = bytes.readUInt32BE(16), height = bytes.readUInt32BE(20)
  if (width < 32 || height < 24 || width > 1200 || height > 500 || width * height > 600000 || bytes[24] !== 8) throw new Error('签名图片尺寸无效。')
  const image = PNG.sync.read(bytes, { checkCRC: true })
  let ink = 0
  for (let index = 0; index < image.data.length; index += 4) {
    const alpha = image.data[index + 3] / 255
    for (let channel = 0; channel < 3; channel++) image.data[index + channel] = Math.round(image.data[index + channel] * alpha + 255 * (1 - alpha))
    image.data[index + 3] = 255
    if (Math.min(image.data[index], image.data[index + 1], image.data[index + 2]) < 210) ink++
  }
  if (ink < 20) throw new Error('请先完成可见的签名。')
  const canonical = PNG.sync.write(image)
  if (canonical.length > 256000) throw new Error('签名图片过大，请使用简单背景重试。')
  return 'data:image/png;base64,' + canonical.toString('base64')
}

export async function normalizedPdf(input: unknown) {
  if (typeof input !== 'string' || input.length > 5_600_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(input)) throw new Error('PDF文件无效或超过4MB。')
  const bytes = Buffer.from(input, 'base64')
  if (bytes.length > 4 * 1024 * 1024 || bytes.subarray(0, 5).toString() !== '%PDF-') throw new Error('仅接受有效PDF文件。')
  const source = await PDFDocument.load(bytes, { ignoreEncryption: false, updateMetadata: false, throwOnInvalidObject: true })
  if (!source.getPageCount() || source.getPageCount() > 40) throw new Error('PDF需为1–40页且未加密。')
  // Create a fresh catalog: no document scripts, attachments, forms, links or annotations.
  const target = await PDFDocument.create()
  const pages = await target.copyPages(source, source.getPageIndices())
  for (const page of pages) {
    page.node.delete(PDFName.of('Annots')); page.node.delete(PDFName.of('AA')); target.addPage(page)
  }
  return { bytes: await target.save(), pages: pages.length, sourceBytes: bytes }
}
