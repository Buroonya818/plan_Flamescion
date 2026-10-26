import { describe, expect, it } from 'vitest'
import { createServer, request } from 'node:http'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { localPetMiddleware } from '../scripts/local-pet-assets'

describe('loopback-only licensed pet assets', () => {
  it('serves only an exact allowlist without CORS, mutations, traversal or production hosting', async () => {
    const root = await mkdtemp(join(process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Temp', 'opencode') : process.env.TMPDIR!, 'pet-route-test-'))
    await mkdir(join(root, 'data')); await writeFile(join(root, '琪亚娜.pmx'), 'synthetic-test-model')
    const middleware = localPetMiddleware(root)
    const server = createServer((req, res) => { void middleware(req, res, () => { res.statusCode = 404; res.end() }) })
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    const port = (server.address() as { port: number }).port, url = `http://127.0.0.1:${port}/pet-assets/qkiana/`
    try {
      const success = await fetch(`${url}model.pmx`)
      expect(success.status).toBe(200); expect(await success.text()).toBe('synthetic-test-model')
      expect(success.headers.get('cache-control')).toBe('no-store')
      expect(success.headers.get('cross-origin-resource-policy')).toBe('same-origin')
      expect(success.headers.has('access-control-allow-origin')).toBe(false)
      expect((await fetch(`${url}model.pmx`, { method: 'HEAD' })).status).toBe(200)
      expect((await fetch(`${url}model.pmx`, { method: 'POST', body: '{}' })).status).toBe(405)
      expect((await fetch(`${url}model.pmx`, { headers: { origin: 'https://untrusted.example' } })).status).toBe(403)
      // Node fetch intentionally rewrites Host; a raw request exercises the actual guard.
      const hostileHost = await new Promise<number | undefined>((resolve, reject) => {
        request(`${url}model.pmx`, { headers: { Host: 'untrusted.example' } }, response => { response.resume(); resolve(response.statusCode) }).on('error', reject).end()
      })
      expect(hostileHost).toBe(403)
      for (const path of ['../使用规则.txt', '%2e%2e%2f琪亚娜.pmx', 'body.png', '武器环.pmx', 'model.pmx/extra']) expect((await fetch(url + path)).status).toBe(404)
    } finally { await new Promise<void>(resolve => server.close(() => resolve())); await rm(root, { recursive: true, force: true }) }
  })
})
