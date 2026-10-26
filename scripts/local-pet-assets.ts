import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'

// These files prohibit redistribution. Never import them as Vite assets or copy to dist.
const files: Record<string, [string, string]> = {
  'model.pmx': ['琪亚娜.pmx', 'application/octet-stream'],
  'body.png': ['data/q版薪炎律者.png', 'image/png'],
  'eyes.jpg': ['data/薪炎律者眼睛.jpg', 'image/jpeg'],
  'skin.jpg': ['data/皮肤.jpg', 'image/jpeg'],
  'blue.tga': ['data/blue.tga', 'application/octet-stream'],
  'blush.tga': ['data/blush1.tga', 'application/octet-stream'],
}
const PREFIX = '/pet-assets/qkiana/'
export function localPetMiddleware(root = resolve('Pets/QKiana')) {
  return async (request: IncomingMessage, response: ServerResponse, next: () => void) => {
    if (!request.url?.startsWith('/pet-assets/')) { next(); return }
    response.setHeader('Cache-Control', 'no-store'); response.setHeader('X-Content-Type-Options', 'nosniff'); response.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
    const fail = (status: number) => { response.statusCode = status; response.end() }
    try {
      const host = new URL(`http://${request.headers.host}`)
      const remote = request.socket.remoteAddress
      if (!['127.0.0.1', 'localhost', '[::1]'].includes(host.hostname) || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remote ?? '')) { fail(403); return }
      if (request.headers.origin && request.headers.origin !== host.origin) { fail(403); return }
      if (!['GET', 'HEAD'].includes(request.method ?? '')) { response.setHeader('Allow', 'GET, HEAD'); fail(405); return }
      const path = request.url.split('?')[0]
      const key = path.slice(PREFIX.length)
      const entry = path.startsWith(PREFIX) && Object.hasOwn(files, key) ? files[key] : undefined
      if (!entry) { fail(404); return }
      const bytes = await readFile(resolve(root, entry[0]))
      response.setHeader('Content-Type', entry[1]); response.setHeader('Content-Length', bytes.length)
      response.statusCode = 200; response.end(request.method === 'HEAD' ? undefined : bytes)
    } catch { fail(404) }
  }
}
export function localPetAssetsPlugin(): Plugin {
  return { name: 'local-only-licensed-pet-assets', configureServer(server) { server.middlewares.use(localPetMiddleware()) }, configurePreviewServer(server) { server.middlewares.use(localPetMiddleware()) } }
}
