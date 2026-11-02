import { describe, expect, it } from 'vitest'
import { hasNewsUpdates, NEWS_SEEN_KEY, parseNewsArticles, parseNewsDraft, parseNewsUpdates, readNewsSeen } from './news'

const id = '00000000-0000-4000-8000-000000000001', date = '2026-11-02T00:00:00.000Z'
describe('latest developments public schema and unread metadata', () => {
  it('uses only existing destinations, canonical ordering, explicit impact, nonempty bounded plain text', () => {
    expect(parseNewsDraft({ countries: ['USA', 'GBR'], sentiment: 'positive', content: '  <b>用户原文</b>  ' })).toEqual({ countries: ['GBR', 'USA'], sentiment: 'positive', content: '<b>用户原文</b>' })
    for (const changes of [{ countries: [] }, { countries: ['XXX'] }, { countries: ['USA', 'USA'] }, { sentiment: 'normal' }, { content: ' ' }, { content: 'x'.repeat(4001) }]) expect(() => parseNewsDraft({ countries: ['USA'], sentiment: 'neutral', content: '原文', ...changes })).toThrow()
  })
  it('projects public fields only and rejects malformed ids, versions or timestamps', () => {
    const raw = { id, version: 1, countries: ['USA'], sentiment: 'negative', content: '正文', publishedAt: date, updatedAt: date, submitter: { accountId: id, username: 'Private' }, state: 'published', internal: 'secret' }
    expect(parseNewsArticles([raw])).toEqual([{ id, version: 1, countries: ['USA'], sentiment: 'negative', content: '正文', publishedAt: date, updatedAt: date }])
    for (const changes of [{ version: 0 }, { version: 1.2 }, { id: '../evil' }, { updatedAt: 'not-date' }]) expect(() => parseNewsArticles([{ ...raw, ...changes }])).toThrow()
    expect(() => parseNewsUpdates([{ id, version: 1 }, { id, version: 2 }])).toThrow()
  })
  it('unread state tracks only published versions, drops deleted ids and tolerates unavailable or corrupt optional storage', () => {
    const storage = { getItem: (key: string) => key === NEWS_SEEN_KEY ? JSON.stringify({ [id]: 1, invalid: 2 }) : null }
    const seen = readNewsSeen(storage)
    expect(seen).toEqual({ [id]: 1 })
    expect(hasNewsUpdates([{ id, version: 1 }], seen)).toBe(false)
    expect(hasNewsUpdates([{ id, version: 2 }], seen)).toBe(true)
    expect(hasNewsUpdates([], seen)).toBe(false)
    expect(readNewsSeen({ getItem: () => '{broken' })).toEqual({})
    expect(readNewsSeen({ getItem: () => { throw new Error('blocked') } })).toEqual({})
  })
})
