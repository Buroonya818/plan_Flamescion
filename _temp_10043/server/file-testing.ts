// Isolated test helper only. Never imported by a deployed Function.
import { readFile, writeFile, rename } from 'node:fs/promises'
import type { Entry } from '../../server/repository'
import type { PetitionStore } from './store'

export async function fileTestStore(file: string): Promise<PetitionStore> {
  let state: { counter: number; entries: Record<string, Entry> } = { counter: 0, entries: {} }
  try { state = JSON.parse(await readFile(file, 'utf8')); if (!Number.isSafeInteger(state.counter) || !state.entries) throw new Error('Invalid isolated store') } catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error }
  let queue: Promise<unknown> = Promise.resolve()
  function mutate<T>(operation: () => T): Promise<T> {
    const result = queue.then(async () => {
      const before = structuredClone(state)
      try { const result = operation(); await writeFile(file + '.tmp', JSON.stringify(state), { mode: 0o600 }); await rename(file + '.tmp', file); return result } catch (error) { state = before; throw error }
    })
    queue = result.catch(() => {})
    return result
  }
  return {
    read: async key => { await queue; return structuredClone(state.entries[key] ?? null) },
    write: (key, data, expected) => mutate(() => { const previous = state.entries[key]; if (expected === null ? previous !== undefined : previous?.etag !== expected) return { modified: false }; const etag = `"isolated-${++state.counter}"`; state.entries[key] = { etag, data: structuredClone(data) }; return { modified: true, etag } }),
    delete: key => mutate(() => { delete state.entries[key] }),
    keys: async prefix => { await queue; return Object.keys(state.entries).filter(key => key.startsWith(prefix)).sort() },
  }
}
