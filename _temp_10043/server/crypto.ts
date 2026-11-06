import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, timingSafeEqual } from 'node:crypto'

export interface Sealed { version: 1; nonce: string; tag: string; ciphertext: string }
export const digest = (text: string | Uint8Array) => createHash('sha256').update(text).digest('hex')
export const secureEqual = (a: string, b: string) => timingSafeEqual(Buffer.from(digest(a), 'hex'), Buffer.from(digest(b), 'hex'))
export function encryption(key: string) {
  if (!/^[a-f0-9]{64}$/i.test(key)) throw new Error('TEMP_10043_KEY must be 32 random bytes; collection disabled')
  const master = Buffer.from(key, 'hex')
  const aes = Buffer.from(hkdfSync('sha256', master, Buffer.from('temp-10043-v1'), Buffer.from('encryption'), 32))
  const mac = Buffer.from(hkdfSync('sha256', master, Buffer.from('temp-10043-v1'), Buffer.from('dedup-and-receipts'), 32))
  return {
    hmac: (text: string) => createHmac('sha256', mac).update(text).digest('hex'),
    seal(value: unknown, path: string): Sealed {
      const nonce = randomBytes(12), cipher = createCipheriv('aes-256-gcm', aes, nonce)
      cipher.setAAD(Buffer.from(path))
      const ciphertext = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()])
      return { version: 1, nonce: nonce.toString('hex'), tag: cipher.getAuthTag().toString('hex'), ciphertext: ciphertext.toString('base64') }
    },
    open<T>(raw: unknown, path: string): T {
      const value = raw as Sealed
      if (!value || value.version !== 1 || !/^[a-f0-9]{24}$/.test(value.nonce) || !/^[a-f0-9]{32}$/.test(value.tag) || typeof value.ciphertext !== 'string') throw new Error('Invalid encrypted document')
      const cipher = createDecipheriv('aes-256-gcm', aes, Buffer.from(value.nonce, 'hex'))
      cipher.setAAD(Buffer.from(path)); cipher.setAuthTag(Buffer.from(value.tag, 'hex'))
      return JSON.parse(Buffer.concat([cipher.update(Buffer.from(value.ciphertext, 'base64')), cipher.final()]).toString('utf8')) as T
    },
  }
}
