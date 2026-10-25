import { getStore } from '@netlify/blobs'
import type { Config, Context } from '@netlify/functions'
import { createAccountHandler } from '../../server/accounts'
import type { Repository } from '../../server/repository'

export default async function handler(request: Request, context: Context) {
  try {
    const store = getStore({ name: 'flamescion-cloud-v1', consistency: 'strong' })
    const repo: Repository = {
      read: async key => {
        const entry = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' })
        if (entry && !entry.etag) throw new Error('Missing conditional-write ETag')
        return entry ? { data: entry.data, etag: entry.etag! } : null
      },
      write: (key, data, expected) => store.setJSON(key, data, expected === null ? { onlyIfNew: true } : { onlyIfMatch: expected }),
      delete: key => store.delete(key),
    }
    return createAccountHandler(repo, { enabled: process.env.FLAMESCION_ACCOUNTS === '1', accountSetupToken: process.env.ACCOUNT_SETUP_TOKEN, setupToken: process.env.CLOUD_SETUP_TOKEN, origin: process.env.FLAMESCION_SITE_ORIGIN })(request, { ip: context.ip, production: context.deploy.context === 'production' })
  } catch {
    return Response.json({ error: '云端存储尚未配置成功。请通过 Netlify 构建部署 Functions 和 Blobs，不能仅上传 dist。' }, { status: 503, headers: { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store' } })
  }
}

export const config: Config = { path: '/api/cloud' }
