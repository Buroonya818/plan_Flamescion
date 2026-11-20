import { randomUUID } from 'node:crypto'
import { NEWS_LIMIT, newsId, newsMatchesLanguage, newsTimestamp, parseNewsArticles, parseNewsDraft, parseNewsUpdates } from '../src/lib/news'
import type { NewsRecord, NewsState } from '../src/lib/news'
import type { Locale } from '../src/lib/languages'
import { HttpError, response } from './handler'
import type { Repository } from './repository'
import { news250Record } from './news250'

export const NEWS_KEY = 'latest-news-v1'
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

export async function readNews(repo: Repository): Promise<{ articles: NewsRecord[]; revision: string | null }> {
  const entry = await repo.read(NEWS_KEY)
  if (!entry) return { articles: [], revision: null }
  try {
    const raw = entry.data
    if (!object(raw) || raw.version !== 1 || !Array.isArray(raw.articles)) throw new Error('version')
    const records = raw.articles.map(v => object(v) ? news250Record(v) : v)
    const updates = parseNewsUpdates(records)
    const articles = records.map((v: unknown, i: number): NewsRecord => {
      if (!object(v) || !['pending', 'published', 'rejected'].includes(String(v.state)) || !newsTimestamp(v.createdAt) || !newsTimestamp(v.updatedAt) || (v.state === 'published' || v.publishedAt !== undefined) && !newsTimestamp(v.publishedAt)) throw new Error('record')
      if (v.submitter !== undefined && (!object(v.submitter) || !newsId(v.submitter.accountId) || typeof v.submitter.username !== 'string' || !/^[A-Za-z][A-Za-z0-9_-]{2,31}$/.test(v.submitter.username))) throw new Error('submitter')
      return { ...parseNewsDraft(v), ...updates[i], state: v.state as NewsState, createdAt: v.createdAt, updatedAt: v.updatedAt, ...(v.publishedAt !== undefined ? { publishedAt: v.publishedAt as string } : {}), ...(v.submitter !== undefined ? { submitter: { accountId: (v.submitter as { accountId: string }).accountId, username: (v.submitter as { username: string }).username } } : {}) }
    })
    return { articles, revision: entry.etag }
  } catch { throw new HttpError(503, '最新动向存储校验失败，请保留数据并联系维护者。') }
}

export async function publicNews(repo: Repository, statusOnly = false, locale: Locale = 'zh-CN') {
  const { articles } = await readNews(repo)
  const published = articles.filter(a => a.state === 'published' && newsMatchesLanguage(a.languages, locale)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.id.localeCompare(a.id))
  return statusOnly ? { updates: published.map(({ id, version }) => ({ id, version })) } : { articles: parseNewsArticles(published) }
}

function draft(body: Record<string, unknown>) {
  try { return parseNewsDraft(body) } catch (e) { throw new HttpError(400, (e as Error).message) }
}

/** Identity comes only from the authenticated account; forged moderation fields are ignored. */
export async function submitNews(repo: Repository, body: Record<string, unknown>, user: { id: string; username: string }, now: number, authorize: () => Promise<void>) {
  const value = draft(body), date = new Date(now).toISOString()
  const article: NewsRecord = { ...value, id: randomUUID(), version: 1, state: 'pending', createdAt: date, updatedAt: date, submitter: { accountId: user.id, username: user.username } }
  for (let n = 0; n < 3; n++) {
    const { articles, revision } = await readNews(repo)
    if (articles.length >= NEWS_LIMIT || articles.filter(a => a.state === 'pending' && a.submitter?.accountId === user.id).length >= 20) throw new HttpError(409, '投稿列表已满，请等待审核后再试。')
    await authorize()
    if ((await repo.write(NEWS_KEY, { version: 1, articles: [article, ...articles] }, revision)).modified) return response({ ok: true }, 201)
  }
  throw new HttpError(409, '最新动向列表已变化，请保留草稿并重试。')
}

/** Caller checks platform role, origin, JSON, method, preview boundary and rate limit. */
export async function changeNews(repo: Repository, action: string, body: Record<string, unknown>, now: number, authorize: () => Promise<void>) {
  const { articles, revision } = await readNews(repo)
  if (body.revision !== revision) throw new HttpError(409, '最新动向列表已变化，请保留草稿并刷新。')
  const existing = body.id === undefined ? undefined : articles.find(a => a.id === body.id)
  if (body.id !== undefined && (!newsId(body.id) || !existing)) throw new HttpError(404, '这篇动向不存在或已删除。')
  let updated: NewsRecord[]
  if (action === 'operator-news-delete') {
    if (!existing || body.confirmed !== true) throw new HttpError(400, '请确认永久删除这篇动向。')
    updated = articles.filter(a => a.id !== existing.id)
  } else {
    const value = draft(body)
    if (!['pending', 'published', 'rejected'].includes(String(body.state))) throw new HttpError(400, '审核状态无效。')
    const state = body.state as NewsState
    if (state === 'published' && body.confirmed !== true) throw new HttpError(400, '请确认发布这篇动向。')
    if (!existing && articles.length >= NEWS_LIMIT) throw new HttpError(409, '最新动向列表已满，请先清理旧内容。')
    if (existing && existing.state === state && JSON.stringify(parseNewsDraft(existing)) === JSON.stringify(value)) return response({ ok: true })
    if (existing && existing.version >= Number.MAX_SAFE_INTEGER) throw new HttpError(400, '这篇动向版本已达上限。')
    const date = new Date(now).toISOString(), article: NewsRecord = { ...value, id: existing?.id ?? randomUUID(), version: (existing?.version ?? 0) + 1, state, createdAt: existing?.createdAt ?? date, updatedAt: date, ...(existing?.submitter ? { submitter: existing.submitter } : {}), ...(existing?.publishedAt ? { publishedAt: existing.publishedAt } : state === 'published' ? { publishedAt: date } : {}) }
    updated = existing ? articles.map(a => a.id === existing.id ? article : a) : [article, ...articles]
  }
  await authorize()
  if (!(await repo.write(NEWS_KEY, { version: 1, articles: updated }, revision)).modified) throw new HttpError(409, '最新动向列表已变化，请保留草稿并刷新。')
  return response({ ok: true })
}
