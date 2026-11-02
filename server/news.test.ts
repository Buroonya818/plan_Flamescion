import { describe, expect, it } from 'vitest'
import { changeNews, NEWS_KEY, publicNews, readNews, submitNews } from './news'
import { MemoryRepository } from './testing'
import type { NewsRecord } from '../src/lib/news'

const now = Date.parse('2026-11-02T00:00:00.000Z'), user = { id: '00000000-0000-4000-8000-000000000001', username: 'Submitter' }, draft = { countries: ['USA'], sentiment: 'neutral', content: 'private original' }
const authorized = async () => {}
describe('latest developments moderation storage', () => {
  it('does not create storage on public reads; submissions force pending and session identity, then publish only projected edited content', async () => {
    const repo = new MemoryRepository()
    expect(await publicNews(repo)).toEqual({ articles: [] }); expect(repo.entries.size).toBe(0)
    expect((await submitNews(repo, { ...draft, state: 'published', submitter: { accountId: 'forged' } }, user, now, authorized)).status).toBe(201)
    let rows = await readNews(repo), submitted = rows.articles[0]
    expect(submitted.state).toBe('pending'); expect(submitted.submitter).toEqual({ accountId: user.id, username: user.username })
    expect(await publicNews(repo)).toEqual({ articles: [] }); expect(await publicNews(repo, true)).toEqual({ updates: [] })
    expect((await changeNews(repo, 'operator-news-save', { ...draft, content: 'reviewed text', id: submitted.id, state: 'published', confirmed: true, revision: rows.revision }, now + 1000, authorized)).status).toBe(200)
    const result = await publicNews(repo), published = (result as { articles: unknown[] }).articles[0]
    expect(published).toEqual({ ...draft, content: 'reviewed text', id: submitted.id, version: 2, publishedAt: new Date(now + 1000).toISOString(), updatedAt: new Date(now + 1000).toISOString() })
    expect(JSON.stringify(result)).not.toMatch(/Submitter|submitter|accountId|private original|createdAt|state/)
    rows = await readNews(repo); const before = structuredClone(repo.entries.get(NEWS_KEY))
    await changeNews(repo, 'operator-news-save', { ...draft, content: 'reviewed text', id: submitted.id, state: 'published', confirmed: true, revision: rows.revision }, now + 2000, authorized)
    expect(repo.entries.get(NEWS_KEY)).toEqual(before) // repeating save does not invent a new red dot
    await changeNews(repo, 'operator-news-save', { ...draft, content: 'rejected private', id: submitted.id, state: 'rejected', revision: rows.revision }, now + 2000, authorized)
    expect(await publicNews(repo)).toEqual({ articles: [] }); expect(await publicNews(repo, true)).toEqual({ updates: [] })
    rows = await readNews(repo)
    await changeNews(repo, 'operator-news-delete', { id: submitted.id, revision: rows.revision, confirmed: true }, now, authorized)
    expect((await readNews(repo)).articles).toEqual([])
  })
  it('rejects invalid drafts, stale CAS, missing confirmation and revoked authority without replacing content', async () => {
    const repo = new MemoryRepository()
    await submitNews(repo, draft, user, now, authorized)
    const rows = await readNews(repo), article = rows.articles[0], before = structuredClone(repo.entries.get(NEWS_KEY))
    const body = { ...draft, id: article.id, state: 'published', revision: rows.revision, confirmed: true }
    for (const value of [{ ...body, revision: 'stale' }, { ...body, confirmed: false }, { ...body, countries: ['XXX'] }, { ...body, content: '' }, { ...body, state: 'forged' }]) await expect(changeNews(repo, 'operator-news-save', value, now, authorized)).rejects.toThrow()
    await expect(changeNews(repo, 'operator-news-delete', { id: article.id, revision: rows.revision }, now, authorized)).rejects.toThrow()
    const revoked = async () => { throw new Error('revoked') }
    await expect(changeNews(repo, 'operator-news-save', body, now, revoked)).rejects.toThrow('revoked')
    await expect(submitNews(repo, draft, user, now, revoked)).rejects.toThrow('revoked')
    expect(repo.entries.get(NEWS_KEY)).toEqual(before)
    const originalWrite = repo.write.bind(repo)
    repo.write = async (key, data, expected) => key === NEWS_KEY ? { modified: false } : originalWrite(key, data, expected)
    await expect(changeNews(repo, 'operator-news-save', body, now, authorized)).rejects.toThrow(/列表已变化/)
    expect(repo.entries.get(NEWS_KEY)).toEqual(before)
  })
  it('enforces queue bounds and fails closed on corrupt stored records', async () => {
    const repo = new MemoryRepository(), date = new Date(now).toISOString()
    const rows: NewsRecord[] = Array.from({ length: 20 }, (_, i) => ({ ...draft, sentiment: 'neutral', id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`, version: 1, state: 'pending', createdAt: date, updatedAt: date, submitter: { accountId: user.id, username: user.username } }))
    await repo.write(NEWS_KEY, { version: 1, articles: rows }, null)
    await expect(submitNews(repo, draft, user, now, authorized)).rejects.toThrow(/已满/)
    const entry = await repo.read(NEWS_KEY)
    await repo.write(NEWS_KEY, { version: 1, articles: [{ ...rows[0], countries: ['XXX'] }] }, entry!.etag)
    await expect(publicNews(repo)).rejects.toThrow(/存储校验失败/)
  })
})
