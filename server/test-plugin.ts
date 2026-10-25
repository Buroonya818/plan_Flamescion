import type { Plugin } from 'vite'
import { MemoryRepository } from './testing'
import { createAccountHandler } from './accounts'
import type { Repository } from './repository'

// Enabled ONLY by `vite --mode test` AND FLAMESCION_TEST_CLOUD=1.
// Never contacts Netlify, never reads actual browser data, never runs in deployed Functions.
export function cloudTestPlugin(secureCookies = false, accounts: { enabled?: boolean; ownerToken?: string; repository?: Repository } = {}): Plugin {
  const stores = new Map<string, MemoryRepository>()
  return {
    name: 'isolated-cloud-test-api',
    configureServer(server) {
      server.middlewares.use('/api/cloud', async (req, res) => {
        try {
          const id = String(req.headers['x-flamescion-test-id'] ?? 'default').slice(0, 200)
          if (!stores.has(id)) stores.set(id, new MemoryRepository())
          const origin = `http://${req.headers.host}`
          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value)
          const request = new Request(`${origin}/api/cloud${req.url ?? ''}`, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method ?? '') ? undefined : Buffer.concat(chunks) })
          const handler = createAccountHandler(accounts.repository ?? stores.get(id)!, { setupToken: 'isolated-test-setup-token-not-production-0001', origin, enabled: accounts.enabled, accountSetupToken: accounts.ownerToken ?? 'isolated-account-owner-token-not-production-0001', allowEmptySetup: !!accounts.enabled })
          const response = await handler(request, { ip: req.socket.remoteAddress ?? 'test', production: true })
          res.statusCode = response.status
          for (const [key, value] of response.headers) if (key !== 'set-cookie') res.setHeader(key, value)
          const cookies = response.headers.getSetCookie()
          if (cookies.length) res.setHeader('set-cookie', secureCookies ? cookies : cookies.map(cookie => cookie.replace(/;\s*Secure\b/gi, '')))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch { res.statusCode = 503; res.end('{"error":"isolated test server failed"}') }
      })
    },
  }
}
