import { describe, expect, it } from 'vitest'
import { changeNews, NEWS_KEY, publicNews, readNews, submitNews } from './news'
import { MemoryRepository } from './testing'
import type { NewsRecord } from '../src/lib/news'
import { news250Record } from './news250'

const now = Date.parse('2026-11-02T00:00:00.000Z'), user = { id: '00000000-0000-4000-8000-000000000001', username: 'Submitter' }, draft = { countries: ['USA'], sentiment: 'neutral', content: 'private original' }
const authorized = async () => {}
describe('latest developments moderation storage', () => {
  it('normalizes only the two exact owner-authorized legacy articles, without writes or overrides of later edits', async () => {
    const repo = new MemoryRepository(), createdAt = '2026-11-03T07:29:48.110Z'
    const usa = { ...draft, id: '4bcd28b5-5cdb-453a-a4c8-7056431f48d2', version: 2, state: 'published', createdAt, publishedAt: createdAt, updatedAt: createdAt, content: '华盛顿大学(西雅图)CS硕士只招本校学生\n\n华盛顿大学(西雅图)的计算机科学硕士不招其他国家就读的本科生!只招自己学校的本科学生!\n不要盲目递交申请，以免浪费时间和申请费!' }
    const gbr = { ...usa, countries: ['GBR'], id: '3a91dd37-c20d-4cc5-ace7-d7a1ae7b143f', version: 1, updatedAt: '2026-11-03T16:49:47.027Z', content: '学生签不再计入十年永居' }
    await repo.write(NEWS_KEY, { version: 1, articles: [usa, gbr] }, null)
    const before = structuredClone(repo.entries.get(NEWS_KEY)), migrated = await readNews(repo)
    expect(migrated.articles[0]).toMatchObject({ version: 3, scope: 'schools', universities: [{ country: 'USA', knowledgeId: 'usa-universityofwashington' }], content: usa.content, publishedAt: usa.publishedAt })
    expect(migrated.articles[1]).toMatchObject({ version: 2, scope: 'country', content: gbr.content })
    expect(await publicNews(repo, true)).toEqual({ updates: [{ id: usa.id, version: 3 }, { id: gbr.id, version: 2 }].sort((a, b) => b.id.localeCompare(a.id)) })
    expect(repo.entries.get(NEWS_KEY)).toEqual(before)
    expect(news250Record(news250Record(usa))).toEqual(news250Record(usa))
    for (const changed of [{ ...usa, scope: 'country' }, { ...usa, content: 'later text' }, { ...usa, version: 4 }, { ...usa, id: user.id }]) expect(news250Record(changed)).toBe(changed)
  })
  it('retains known and manual policy targets through private moderation and reconstructs only public target fields', async () => {
    const repo = new MemoryRepository(), value = { ...draft, scope: 'schools', universities: [{ country: 'USA', knowledgeId: 'usa-universityofwashington' }, { country: 'USA', name: '<script>not executable</script>' }] }
    await submitNews(repo, value, user, now, authorized)
    let rows = await readNews(repo)
    expect(rows.articles[0]).toMatchObject(value); expect(await publicNews(repo)).toEqual({ articles: [] })
    await changeNews(repo, 'operator-news-save', { ...value, id: rows.articles[0].id, revision: rows.revision, confirmed: true, state: 'published' }, now + 1000, authorized)
    const result = await publicNews(repo)
    expect(result).toMatchObject({ articles: [{ scope: 'schools', universities: value.universities }] })
    expect(JSON.stringify(result)).not.toMatch(/submitter|Submitter|accountId/)
    rows = await readNews(repo); const before = structuredClone(repo.entries.get(NEWS_KEY))
    await expect(changeNews(repo, 'operator-news-save', { ...value, countries: ['GBR'], id: rows.articles[0].id, revision: rows.revision, confirmed: true, state: 'published' }, now, authorized)).rejects.toThrow()
    expect(repo.entries.get(NEWS_KEY)).toEqual(before)
  })
  it('does not create storage on public reads; submissions force pending and session identity, then publish only projected edited content', async () => {
    const repo = new MemoryRepository()
    expect(await publicNews(repo)).toEqual({ articles: [] }); expect(repo.entries.size).toBe(0)
    expect((await submitNews(repo, { ...draft, state: 'published', submitter: { accountId: 'forged' } }, user, now, authorized)).status).toBe(201)
    let rows = await readNews(repo), submitted = rows.articles[0]
    expect(submitted.state).toBe('pending'); expect(submitted.submitter).toEqual({ accountId: user.id, username: user.username })
    expect(await publicNews(repo)).toEqual({ articles: [] }); expect(await publicNews(repo, true)).toEqual({ updates: [] })
    expect((await changeNews(repo, 'operator-news-save', { ...draft, content: 'reviewed text', id: submitted.id, state: 'published', confirmed: true, revision: rows.revision }, now + 1000, authorized)).status).toBe(200)
    const result = await publicNews(repo), published = (result as { articles: unknown[] }).articles[0]
    expect(published).toEqual({ ...draft, languages: ['zh-CN'], content: 'reviewed text', id: submitted.id, version: 2, publishedAt: new Date(now + 1000).toISOString(), updatedAt: new Date(now + 1000).toISOString() })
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
  it('filters both public response types by language and allows the two Chinese interfaces to read one another', async () => {
    const repo = new MemoryRepository()
    const publish = async (content: string, languages?: string[]) => {
      const { revision } = await readNews(repo)
      return changeNews(repo, 'operator-news-save', { ...draft, content, languages, state: 'published', confirmed: true, revision }, now, authorized)
    }
    await publish('Legacy')
    await publish('Traditional and English', ['zh-TW', 'en'])
    await publish('Japanese only', ['ja'])
    const all = (await readNews(repo)).articles, before = structuredClone(repo.entries.get(NEWS_KEY))
    for (const [locale, content] of [['zh-CN', ['Legacy', 'Traditional and English']], ['zh-TW', ['Legacy', 'Traditional and English']], ['en', ['Traditional and English']], ['ja', ['Japanese only']], ['de', []]] as const) {
      const rows = all.filter(article => (content as readonly string[]).includes(article.content))
      const result = await publicNews(repo, false, locale)
      expect(result).toMatchObject({ articles: expect.arrayContaining(rows.map(({ id }) => expect.objectContaining({ id }))) })
      expect(Object.values(result)[0]).toHaveLength(rows.length)
      expect(await publicNews(repo, true, locale)).toEqual({ updates: rows.sort((a, b) => b.id.localeCompare(a.id)).map(({ id, version }) => ({ id, version })) })
    }
    expect(repo.entries.get(NEWS_KEY)).toEqual(before)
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
    const rows: NewsRecord[] = Array.from({ length: 20 }, (_, i) => ({ ...draft, languages: ['zh-CN'], sentiment: 'neutral', id: `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`, version: 1, state: 'pending', createdAt: date, updatedAt: date, submitter: { accountId: user.id, username: user.username } }))
    await repo.write(NEWS_KEY, { version: 1, articles: rows }, null)
    await expect(submitNews(repo, draft, user, now, authorized)).rejects.toThrow(/已满/)
    const entry = await repo.read(NEWS_KEY)
    await repo.write(NEWS_KEY, { version: 1, articles: [{ ...rows[0], countries: ['XXX'] }] }, entry!.etag)
    await expect(publicNews(repo)).rejects.toThrow(/存储校验失败/)
  })
})
