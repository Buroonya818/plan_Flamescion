import { describe, expect, it } from 'vitest'
import { hasNewsUpdates, NEWS_SEEN_KEY, parseNewsArticles, parseNewsDraft, parseNewsUpdates, readNewsSeen, rememberNewsVersions } from './news'
import { UNIVERSITIES } from '../data/universities'
import countries from '../data/newsUniversityCountries.json' with { type: 'json' }

const id = '00000000-0000-4000-8000-000000000001', date = '2026-11-02T00:00:00.000Z'
describe('latest developments public schema and unread metadata', () => {
  it('validates scoped university identities and manual text against exactly the selected destinations', () => {
    expect(countries).toEqual(Object.fromEntries(UNIVERSITIES.map(u => [u.id, u.country])))
    const base = { countries: ['USA', 'GBR'], sentiment: 'neutral', content: '<b>plain text</b>', scope: 'schools', universities: [{ country: 'USA', knowledgeId: 'usa-universityofwashington' }, { country: 'GBR', name: '  New School <text>  ' }] }
    expect(parseNewsDraft(base)).toMatchObject({ scope: 'schools', universities: [{ country: 'USA', knowledgeId: 'usa-universityofwashington' }, { country: 'GBR', name: 'New School <text>' }] })
    for (const changes of [{ scope: 'bad' }, { scope: 'country' }, { scope: undefined }, { universities: [] }, { universities: null }, { universities: [...base.universities, base.universities[0]] }, { universities: [{ country: 'CAN', name: 'X' }] }, { universities: [{ country: 'GBR', knowledgeId: 'usa-universityofwashington' }] }, { universities: [{ country: 'USA', knowledgeId: '__proto__' }] }, { universities: [{ country: 'USA', name: 'x'.repeat(201) }] }, { universities: [{ country: 'USA', name: '\u0000evil' }] }, { universities: [{ country: 'USA', knowledgeId: 'usa-universityofwashington', name: 'spoofed identity' }] }, { universities: [{ country: 'USA', name: 'A' }, { country: 'USA', name: 'a' }] }]) expect(() => parseNewsDraft({ ...base, ...changes })).toThrow()
    const raw = { ...base, id, version: 1, publishedAt: date, updatedAt: date, submitter: { private: true }, moderation: 'private' }
    const publicRecord = parseNewsArticles([raw])[0]
    expect(publicRecord.scope).toBe('schools'); expect(publicRecord).not.toHaveProperty('submitter'); expect(publicRecord).not.toHaveProperty('moderation')
  })
  it('uses only existing destinations, canonical ordering, explicit impact, nonempty bounded plain text', () => {
    expect(parseNewsDraft({ countries: ['USA', 'GBR'], languages: ['ja', 'zh-CN'], sentiment: 'positive', content: '  <b>用户原文</b>  ' })).toEqual({ countries: ['GBR', 'USA'], languages: ['zh-CN', 'ja'], sentiment: 'positive', content: '<b>用户原文</b>' })
    for (const changes of [{ countries: [] }, { countries: ['XXX'] }, { countries: ['USA', 'USA'] }, { languages: [] }, { languages: 'en' }, { languages: ['en', 'en'] }, { languages: ['fr'] }, { sentiment: 'normal' }, { content: ' ' }, { content: 'x'.repeat(4001) }]) expect(() => parseNewsDraft({ countries: ['USA'], sentiment: 'neutral', content: '原文', ...changes })).toThrow()
  })
  it('projects public fields only and rejects malformed ids, versions or timestamps', () => {
    const raw = { id, version: 1, countries: ['USA'], sentiment: 'negative', content: '正文', publishedAt: date, updatedAt: date, submitter: { accountId: id, username: 'Private' }, state: 'published', internal: 'secret' }
    expect(parseNewsArticles([raw])).toEqual([{ id, version: 1, countries: ['USA'], languages: ['zh-CN'], sentiment: 'negative', content: '正文', publishedAt: date, updatedAt: date }])
    for (const changes of [{ version: 0 }, { version: 1.2 }, { id: '../evil' }, { updatedAt: 'not-date' }]) expect(() => parseNewsArticles([{ ...raw, ...changes }])).toThrow()
    expect(() => parseNewsUpdates([{ id, version: 1 }, { id, version: 2 }])).toThrow()
  })
  it('unread tracks published versions, including when the reader switches languages', () => {
    const storage = { getItem: (key: string) => key === NEWS_SEEN_KEY ? JSON.stringify({ [id]: 1, invalid: 2 }) : null }
    const seen = readNewsSeen(storage)
    expect(seen).toEqual({ [id]: 1 })
    expect(hasNewsUpdates([{ id, version: 1 }], seen)).toBe(false)
    expect(hasNewsUpdates([{ id, version: 2 }], seen)).toBe(true)
    expect(hasNewsUpdates([], seen)).toBe(false)
    const other = '00000000-0000-4000-8000-000000000002'
    expect(rememberNewsVersions({ [id]: 2 }, [{ id: other, version: 3 }, { id, version: 1 }])).toEqual({ [id]: 2, [other]: 3 })
    expect(rememberNewsVersions(seen, [])).toEqual(seen)
    expect(readNewsSeen({ getItem: () => '{broken' })).toEqual({})
    expect(readNewsSeen({ getItem: () => { throw new Error('blocked') } })).toEqual({})
  })
})
