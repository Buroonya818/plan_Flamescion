import type { Plugin } from 'vite'
import { randomBytes } from 'node:crypto'
import { createAccountHandler } from '../../server/accounts'
import { MemoryRepository } from '../../server/testing'
import type { Repository } from '../../server/repository'
import { createPetitionHandler } from './handler'
import type { PetitionStore } from './store'

class MemoryStore extends MemoryRepository { async keys(prefix: string) { return [...this.entries.keys()].filter(key => key.startsWith(prefix)).sort() } }
/** Test-only, explicit opt-in. Both APIs are intercepted; no production proxy or real account data. */
export function petitionTestPlugin(options: { accounts?: Repository; petition?: PetitionStore; key?: string } = {}): Plugin {
  const accounts = options.accounts ?? new MemoryRepository(), petition = options.petition ?? new MemoryStore(), key = options.key ?? randomBytes(32).toString('hex')
  return {
    name: 'isolated-temp-10043-test-api',
    configureServer(server) {
      for (const route of ['/api/cloud', '/api/temp-10043']) server.middlewares.use(route, async (req, res) => {
        try {
          const origin = `http://${req.headers.host}`, chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(Buffer.from(chunk))
          const headers = new Headers()
          for (const [key, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value)
          const request = new Request(origin + route + (req.url ?? ''), { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method ?? '') ? undefined : Buffer.concat(chunks) })
          const handler = route === '/api/cloud' ? createAccountHandler(accounts, { enabled: true, allowEmptySetup: true, accountSetupToken: 'isolated-temp-10043-owner-token-000001', origin }) : createPetitionHandler(petition, accounts, { enabled: true, key, origin })
          const response = await handler(request, { production: true, ip: req.socket.remoteAddress ?? 'test' })
          res.statusCode = response.status
          for (const [key, value] of response.headers) if (key !== 'set-cookie') res.setHeader(key, value)
          if (response.headers.getSetCookie().length) res.setHeader('set-cookie', response.headers.getSetCookie().map(cookie => cookie.replace(/;\s*Secure\b/gi, '')))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch { res.statusCode = 503; res.end('{"error":"isolated temporary API failed"}') }
      })
    },
  }
}
