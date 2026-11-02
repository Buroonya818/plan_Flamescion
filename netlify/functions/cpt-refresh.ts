import type { Config, Context } from '@netlify/functions'
import { refreshCptCache } from '../../server/cptCache'
import { netlifyRepository } from '../../server/netlifyRepository'

/** Scheduled only, never an anonymous refresh endpoint or an account-data proxy. */
export default async function handler(_request: Request, context: Context) {
  if (context.deploy.context !== 'production') return new Response(null, { status: 403 })
  try { return Response.json(await refreshCptCache(netlifyRepository(), Date.now())) }
  catch { return Response.json({ refreshed: false, reason: 'storage-unavailable' }, { status: 503 }) }
}
export const config: Config = { schedule: '0 0 * * *' }
