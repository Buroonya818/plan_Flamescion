import { useCallback, useEffect, useRef, useState } from 'react'
import type { NewsArticle, NewsDraft, NewsRecord, NewsState, NewsUpdate } from '../lib/news'
import { NEWS_LENGTH, NEWS_SENTIMENTS, newsMatchesLanguage, newsSentimentLabel, parseNewsArticles, parseNewsDraft } from '../lib/news'
import { DESTINATIONS, destinationFor } from '../data/destinations'
import { cloudRequest } from '../lib/cloud'
import { currentLocale, LANGUAGES, Localized, tr, useLocale } from '../lib/i18n'
import type { Locale } from '../lib/i18n'
import { Modal } from './Modal'
import { PopupNotice } from './PopupNotice'
import { DestinationLabel } from './DestinationSelector'
import { UNIVERSITIES } from '../data/universities'
import { searchUniversities } from '../lib/universities'

const emptyDraft = (): NewsDraft => ({ countries: [], languages: [currentLocale()], sentiment: 'neutral', content: '', scope: 'country' })
/** News covers regions generally; this label does not change the university catalog's CHN inclusion rules. */
function NewsDestination({ code }: { code: string }) {
  const destination = destinationFor(code)
  return destination ? <DestinationLabel destination={destination.code === 'CHN' ? { ...destination, name: '中国大陆' } : destination} /> : <span data-verbatim>{code}</span>
}
function NewsFields({ draft, onChange, disabled }: { draft: NewsDraft; onChange: (value: NewsDraft) => void; disabled: boolean }) {
  const [query, setQuery] = useState(''), [manual, setManual] = useState(''), [country, setCountry] = useState('')
  const selected = draft.universities ?? [], manualCountry = draft.countries.includes(country) ? country : draft.countries[0] ?? ''
  const choices = searchUniversities(UNIVERSITIES.filter(u => draft.countries.includes(u.country)), query)
  return <Localized><fieldset className="news-fields editor-fieldset" disabled={disabled}><fieldset className="news-countries"><legend>涉及国家／地区（可多选）</legend>{DESTINATIONS.map(d => <label key={d.code}><input type="checkbox" checked={draft.countries.includes(d.code)} onChange={e => onChange({ ...draft, countries: e.target.checked ? [...draft.countries, d.code] : draft.countries.filter(c => c !== d.code), ...(draft.scope === 'schools' ? { universities: selected.filter(u => e.target.checked || u.country !== d.code) } : {}) })} /><NewsDestination code={d.code} /></label>)}</fieldset>
    <label>涉及对象<select aria-label="涉及对象" value={draft.scope ?? 'country'} onChange={e => { const { universities: _universities, ...base } = draft; onChange(e.target.value === 'schools' ? { ...base, scope: 'schools', universities: [] } : { ...base, scope: 'country' }) }}><option value="country">该国家/地区政策</option><option value="schools">指定院校政策</option></select></label>
    {draft.scope === 'schools' && <section className="news-school-picker"><label>搜索涉及院校<input aria-label="搜索涉及院校" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <fieldset className="news-school-options"><legend>知识库院校（可单选或多选）</legend>{choices.map(u => <label key={u.id}><input type="checkbox" checked={selected.some(row => row.knowledgeId === u.id)} onChange={e => onChange({ ...draft, universities: e.target.checked ? [...selected, { country: u.country, knowledgeId: u.id }] : selected.filter(row => row.knowledgeId !== u.id) })} /><span data-verbatim>{u.names[currentLocale()]} · {u.nameEn}</span></label>)}</fieldset>
      {!choices.length && <p className="field-hint">此地区或搜索结果暂无院校，可在下方自行填写。</p>}
      <div className="news-manual-school"><label>院校所属国家／地区<select aria-label="院校所属国家／地区" value={manualCountry} onChange={e => setCountry(e.target.value)}><option value="" disabled>请选择地区</option>{draft.countries.map(code => <option key={code} value={code}>{code}</option>)}</select></label><label>自行填写院校<input aria-label="自行填写院校" value={manual} maxLength={200} onChange={e => setManual(e.target.value)} /></label><button className="button small" type="button" disabled={!manual.trim() || !manualCountry || selected.length >= 50} onClick={() => { const name = manual.trim(); if (!selected.some(row => row.country === manualCountry && row.name?.normalize('NFKC').toLowerCase() === name.normalize('NFKC').toLowerCase())) onChange({ ...draft, universities: [...selected, { country: manualCountry, name }] }); setManual('') }}>添加涉及院校</button></div>
      <div className="news-selected-schools">{selected.map((u, i) => <span key={u.knowledgeId ?? `${u.country}:${u.name}`}><span data-verbatim>{u.knowledgeId ? UNIVERSITIES.find(row => row.id === u.knowledgeId)?.names[currentLocale()] : u.name}</span><button type="button" className="text-button" aria-label={`${tr('移除涉及院校')} ${i + 1}`} onClick={() => onChange({ ...draft, universities: selected.filter((_, index) => index !== i) })}>×</button></span>)}</div>
    </section>}
    <fieldset className="news-languages"><legend>动向语言</legend>{LANGUAGES.map(language => <label key={language.value}><input type="checkbox" checked={draft.languages.includes(language.value)} onChange={event => onChange({ ...draft, languages: event.target.checked ? [...draft.languages, language.value] : draft.languages.filter(value => value !== language.value) })} /><span data-verbatim>{language.label}</span></label>)}</fieldset>
    <p className="field-hint">可多选。动向仅显示在所选语言界面，简体中文与繁体中文互通；正文不会自动翻译。</p>
    <label>动向倾向<select className={`news-sentiment-select news-${draft.sentiment}`} aria-label="动向倾向" value={draft.sentiment} onChange={e => onChange({ ...draft, sentiment: e.target.value as NewsDraft['sentiment'] })}>{NEWS_SENTIMENTS.map(value => <option className={`news-${value}`} key={value} value={value}>{newsSentimentLabel(value)}</option>)}</select></label>
    <label>动向正文<textarea aria-label="动向正文" maxLength={NEWS_LENGTH} rows={5} value={draft.content} onChange={e => onChange({ ...draft, content: e.target.value })} /></label>
  </fieldset></Localized>
}

function NewsText({ article }: { article: NewsDraft }) {
  return <Localized><div className="news-meta"><span className={`news-sentiment news-${article.sentiment}`}>{newsSentimentLabel(article.sentiment)}</span><span className="news-destinations">{article.countries.map(code => <NewsDestination key={code} code={code} />)}</span><span className="news-language-tags" title={tr('动向语言')} data-verbatim>{LANGUAGES.filter(language => article.languages.includes(language.value)).map(language => language.label).join(' · ')}</span></div><div className="news-policy-target"><strong>{article.scope === 'schools' ? '指定院校政策' : '该国家/地区政策'}</strong>{article.scope === 'schools' && <ul>{article.universities?.map(u => <li key={u.knowledgeId ?? `${u.country}:${u.name}`} data-verbatim>{u.knowledgeId ? UNIVERSITIES.find(row => row.id === u.knowledgeId)?.names[currentLocale()] : u.name}</li>)}</ul>}</div><p className="news-content" data-verbatim>{article.content}</p></Localized>
}

export function LatestNews({ cloud, canSubmit, onClose, onRead }: { cloud: boolean; canSubmit: boolean; onClose: () => void; onRead: (articles: NewsUpdate[]) => void }) {
  const locale = useLocale()
  const [snapshot, setSnapshot] = useState<{ locale: Locale; articles: NewsArticle[] }>(), [loading, setLoading] = useState(cloud)
  const [draft, setDraft] = useState<NewsDraft | null>(null), [error, setError] = useState(''), [message, setMessage] = useState(''), [sending, setSending] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const request = useRef(0)
  const articles = snapshot?.locale === locale ? snapshot.articles : undefined
  const reload = useCallback(async () => {
    if (!cloud) return
    const id = ++request.current
    setLoading(true); setError('')
    try {
      const result = await cloudRequest<{ articles: unknown }>('news', 'GET', undefined, { language: locale })
      const rows = parseNewsArticles(result.articles).filter(article => newsMatchesLanguage(article.languages, locale))
      if (id !== request.current || currentLocale() !== locale) return
      setSnapshot({ locale, articles: rows }); onRead(rows)
    } catch (e) { if (id === request.current) setError(e instanceof Error ? e.message : '最新动向暂不可用。') }
    finally { if (id === request.current) setLoading(false) }
  }, [cloud, locale, onRead])
  useEffect(() => { void reload(); return () => { request.current++ } }, [reload])
  async function submit() {
    if (!cloud || !canSubmit || !draft || sending) return
    setError(''); setMessage('')
    let value: NewsDraft
    try { value = parseNewsDraft(draft) } catch (e) { setError((e as Error).message); return }
    setSending(true)
    try { await cloudRequest('user-news-submit', 'POST', value); setDraft(null); setSubmitting(false); setMessage('投稿已送审，审核发布前仅平台管理员可见。') }
    catch (e) { setError(e instanceof Error ? e.message : '投稿失败，请保留草稿。') }
    finally { setSending(false) }
  }
  return <Modal title="最新动向" wide closeOnBackdrop={false} onClose={() => { if (!sending) onClose() }}><Localized><div className="news-reader">
    {!cloud && <p>最新动向在云端提供；离线副本不联网读取或投稿。</p>}
    {error && <PopupNotice text={error} onClose={() => setError('')} />}{message && <PopupNotice text={message} error={false} onClose={() => setMessage('')} />}
    {cloud && <><div className="section-heading"><h3>已发布动向</h3><div className="news-reader-actions">{canSubmit && <button className="button small primary" disabled={sending} aria-expanded={submitting} aria-controls="news-submission-form" onClick={() => { setDraft(value => value ?? emptyDraft()); setSubmitting(value => !value) }}>向管理员投稿</button>}<button className="button small" disabled={loading || sending} onClick={() => void reload()}>刷新动向</button></div></div>
      {canSubmit && submitting && draft && <section className="news-submission" id="news-submission-form"><form onSubmit={e => { e.preventDefault(); void submit() }}><p className="field-hint">投稿不会直接公开；管理员可以二次编辑、发布或拒绝。请勿填写个人隐私。</p><NewsFields draft={draft} onChange={setDraft} disabled={sending} /><button className="button primary" disabled={sending}>{sending ? '正在提交…' : '提交审核'}</button></form></section>}
      {!canSubmit && <p className="field-hint">登录自己的账号后可以投稿。</p>}{loading && <p role="status">正在读取最新动向…</p>}{articles?.length === 0 && <p>暂无已发布动向。</p>}<div className="news-list">{articles?.map(a => <article className="news-article" key={a.id}><NewsText article={a} /><time dateTime={a.updatedAt}>{new Date(a.updatedAt).toLocaleString(locale, { hour12: false })}</time></article>)}</div></>}
  </div></Localized></Modal>
}

const stateLabel = (state: NewsState) => state === 'published' ? '已发布' : state === 'rejected' ? '已拒绝' : '待审核'
export function NewsManager() {
  const [articles, setArticles] = useState<NewsRecord[]>([]), [revision, setRevision] = useState<string | null>(null)
  const [editor, setEditor] = useState<{ id?: string; draft: NewsDraft } | null>(null), [filter, setFilter] = useState<NewsState | ''>('pending')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')
  async function reload() { const result = await cloudRequest<{ articles: NewsRecord[]; revision: string | null }>('operator-news'); setArticles(result.articles); setRevision(result.revision) }
  useEffect(() => { void reload().catch(e => setError(e.message)) }, [])
  async function operation(work: () => Promise<void>) {
    if (busy) return
    setBusy(true); setError('')
    try { await work(); await reload() } catch (e) { setError(e instanceof Error ? e.message : '操作失败，请保留草稿。') }
    finally { setBusy(false) }
  }
  async function save(state: NewsState) {
    if (!editor) return
    let value: NewsDraft
    try { value = parseNewsDraft(editor.draft) } catch (e) { setError((e as Error).message); return }
    await operation(async () => { await cloudRequest('operator-news-save', 'POST', { ...value, ...(editor.id ? { id: editor.id } : {}), revision, state, confirmed: state === 'published' }); setEditor(null) })
  }
  const visible = articles.filter(a => !filter || a.state === filter)
  return <Localized><section className="panel news-manager"><div className="section-heading"><h2>最新动向管理</h2><div className="login-actions"><button className="button small" disabled={busy} onClick={() => void operation(reload)}>刷新动向</button><button className="button small primary" disabled={busy} onClick={() => { setEditor({ draft: emptyDraft() }); setError('') }}>新增动向</button></div></div>
    <label>审核状态<select aria-label="审核状态" value={filter} onChange={e => setFilter(e.target.value as NewsState | '')}><option value="">全部</option>{(['pending', 'published', 'rejected'] as const).map(state => <option key={state} value={state}>{stateLabel(state)}</option>)}</select></label>
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <div className="news-list">{visible.map(a => <article className="news-article" key={a.id}><div className="news-meta"><strong>{stateLabel(a.state)}</strong><time dateTime={a.createdAt}>{new Date(a.createdAt).toLocaleString(currentLocale(), { hour12: false })}</time>{a.submitter && <span data-verbatim>{a.submitter.username}</span>}</div><NewsText article={a} /><div className="login-actions"><button className="button small" disabled={busy} onClick={() => { setEditor({ id: a.id, draft: { ...parseNewsDraft(a), scope: a.scope ?? 'country' } }); setError('') }}>编辑与审核</button><button className="button small danger-quiet" disabled={busy} onClick={() => { if (window.confirm(tr('确认永久删除这篇动向？此操作无法撤销。'))) void operation(async () => { await cloudRequest('operator-news-delete', 'POST', { id: a.id, revision, confirmed: true }) }) }}>删除动向</button></div></article>)}</div>
    {!visible.length && <p>当前没有这类动向。</p>}
    {editor && <Modal title="编辑与审核" wide closeOnBackdrop={false} onClose={() => { if (!busy) setEditor(null) }}><p className="field-hint">核对正文后再发布；待审核与已拒绝内容不会公开。</p><NewsFields draft={editor.draft} onChange={draft => setEditor({ ...editor, draft })} disabled={busy} /><button className="button small" disabled={busy} onClick={() => void operation(reload)}>刷新动向</button><div className="news-editor-actions"><button className="button" disabled={busy} onClick={() => setEditor(null)}>取消</button><button className="button" disabled={busy} onClick={() => void save('pending')}>保存待审核</button><button className="button danger-quiet" disabled={busy} onClick={() => void save('rejected')}>拒绝投稿</button><button className="button primary" disabled={busy} onClick={() => void save('published')}>确认发布</button></div></Modal>}
  </section></Localized>
}
