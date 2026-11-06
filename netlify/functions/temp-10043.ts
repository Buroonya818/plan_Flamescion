// TEMP-10043 removal hook: delete this entire Function with the temporary module.
import type { Config, Context } from '@netlify/functions'
import { getStore } from '@netlify/blobs'
import { netlifyRepository } from '../../server/netlifyRepository'
import { createPetitionHandler } from '../../_temp_10043/server/handler'
import { STORE_NAME } from '../../_temp_10043/server/store'
import type { PetitionStore } from '../../_temp_10043/server/store'

export default async function handler(request: Request, context: Context) {
  try {
    const raw = getStore({ name: STORE_NAME, consistency: 'strong' })
    const store: PetitionStore = {
      read: async key => { const result = await raw.getWithMetadata(key, { type: 'json', consistency: 'strong' }); if (result && !result.etag) throw new Error('Missing ETag'); return result ? { data: result.data, etag: result.etag! } : null },
      write: (key, data, etag) => raw.setJSON(key, data, etag === null ? { onlyIfNew: true } : { onlyIfMatch: etag }),
      delete: key => raw.delete(key),
      keys: async prefix => { const result = await raw.list({ prefix }); if (result.blobs.length > 50000) throw new Error('Review collection capacity before expanding'); return result.blobs.map(blob => blob.key).sort() },
    }
    return createPetitionHandler(store, netlifyRepository(), { enabled: process.env.TEMP_10043_ENABLED === '1' && process.env.FLAMESCION_ACCOUNTS === '1', key: process.env.TEMP_10043_KEY, origin: process.env.FLAMESCION_SITE_ORIGIN })(request, { ip: context.ip, production: context.deploy.context === 'production' })
  } catch { return Response.json({ error: '临时联名未就绪，已停止收集。' }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store' } }) }
}

export const config: Config = { path: '/api/temp-10043', rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ['ip', 'domain'] } }
