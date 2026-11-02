import { getStore } from '@netlify/blobs'
import type { Repository } from './repository'

export function netlifyRepository(): Repository {
  const store = getStore({ name: 'flamescion-cloud-v1', consistency: 'strong' })
  return {
    read: async key => {
      const entry = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' })
      if (entry && !entry.etag) throw new Error('Missing conditional-write ETag')
      return entry ? { data: entry.data, etag: entry.etag! } : null
    },
    write: (key, data, expected) => store.setJSON(key, data, expected === null ? { onlyIfNew: true } : { onlyIfMatch: expected }),
    delete: key => store.delete(key),
  }
}
