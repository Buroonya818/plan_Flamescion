import type { Entry, Repository, WriteResult } from './repository'

// Used only by isolated tests. Production imports the Netlify adapter, never this repository.
export class MemoryRepository implements Repository {
  entries = new Map<string, Entry>()
  failWrites = false
  counter = 0
  async read(key: string): Promise<Entry | null> { return structuredClone(this.entries.get(key) ?? null) }
  async write(key: string, data: unknown, expected: string | null): Promise<WriteResult> {
    if (this.failWrites) throw new Error('test storage failure')
    const before = this.entries.get(key)
    if (expected === null ? before !== undefined : before?.etag !== expected) return { modified: false }
    const etag = `"test-${++this.counter}"`
    this.entries.set(key, { data: structuredClone(data), etag })
    return { modified: true, etag }
  }
  async delete(key: string) { this.entries.delete(key) }
}
