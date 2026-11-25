import { useMemo, useState } from 'react'
import type { University, UniversityOrder } from '../lib/universities'
import { orderUniversities, RANKING_KEYS, RANKING_LABELS, searchUniversities, toggleComparedUniversity, UNIVERSITY_COMPARE_LIMIT } from '../lib/universities'
import { destinationFor } from '../data/destinations'
import { tf, tr, useLocale } from '../lib/i18n'
import { DestinationLabel, DestinationSelector } from './DestinationSelector'
import { Modal } from './Modal'
import { UniversityReferenceDetails } from './UniversityReferenceDetails'
import { useNarrowLayout } from '../hooks/useNarrowLayout'
import { useCptReference } from '../hooks/useCptReference'
import { UNIVERSITIES } from '../data/universities'
import { UNIVERSITY_BRANDING_COUNT, universityBrandingById } from '../lib/universityBranding'
import { UniversityMark } from './UniversityMark'
import { MarqueeText } from './MarqueeText'
import { UniversityComparison } from './UniversityComparison'

const PAGE_SIZE = 24

export function UniversityKnowledge({ universities = UNIVERSITIES, onClose, cloud = false }: { universities?: readonly University[]; onClose: () => void; cloud?: boolean }) {
  const locale = useLocale()
  const live = useCptReference(cloud)
  const catalog = useMemo(() => {
    if (!live.feed) return universities
    const feed = live.feed, records = new Map(feed.records.map(r => [r.id, r]))
    return universities.map(u => {
      const record = records.get(u.id)
      if (u.country !== 'USA' || !record || record.nameEn !== u.cpt?.nameEn) return u
      const { id: _id, ...reference } = record
      return { ...u, cpt: { ...reference, source: 'https://cptmap.com/', sourceType: 'cptmap-community' as const, collectedAt: feed.collectedAt, sourceUpdated: feed.sourceUpdated } }
    })
  }, [universities, live.feed])
  const narrow = useNarrowLayout(), [filtersOpen, setFiltersOpen] = useState(false)
  const [query, setQuery] = useState(''), [countries, setCountries] = useState<string[]>([]), [order, setOrder] = useState<UniversityOrder>('country'), [page, setPage] = useState(0)
  const [compareIds, setCompareIds] = useState<string[]>([]), [comparisonOpen, setComparisonOpen] = useState(false)
  const compared = useMemo(() => compareIds.map(id => universities.find(u => u.id === id)).filter(u => u !== undefined), [compareIds, universities])
  const results = useMemo(() => orderUniversities(searchUniversities(catalog, query, countries), order, locale), [catalog, query, countries, order, locale])
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE)), current = Math.min(page, pages - 1)
  return <><Modal title="院校知识库" wide className="university-modal" onClose={onClose}>
    <div className="university-body">
    <p className="readonly-caption">本地参考快照，不读取或修改申请清单。名次保留并列与区间，NA 表示未参与、未收录或无独立适用名次，不代表 0。</p>
    <p className="field-hint">{tf('已支持 {0} 所院校校徽／校标；其余保留文字资料。', [UNIVERSITY_BRANDING_COUNT])} <a href="/university-logos/ATTRIBUTION.md" target="_blank" rel="noreferrer">{tr('校徽来源与许可')}</a></p>
    {cloud && <div className="cpt-freshness" role="status"><p>CPT由服务端每24小时仅从cptmap接口自动更新；打开知识库读取共享缓存，不向来源发送申请数据。</p>{live.loading && <p>正在读取CPT共享缓存，内置参考仍可浏览。</p>}{live.failed ? <p className="cloud-warning">CPT自动更新暂不可用，继续显示上次参考，请留意采集时间。</p> : live.feed && <><p>{tr('CPT最近成功更新')}：<time data-verbatim>{live.feed.collectedAt}</time></p>{live.stale && <p className="cloud-warning">CPT缓存已过期或最近更新失败；保留上次成功结果，不代表政策已核实。</p>}</>}</div>}
    {narrow && <button type="button" className="button university-filter-toggle" aria-expanded={filtersOpen} aria-controls="university-filter-fields" onClick={() => setFiltersOpen(value => !value)}>{filtersOpen ? '收起搜索与筛选' : '搜索与筛选'}<span>{tf('共 {0} 所院校', [results.length])}</span></button>}
    <div className="university-filters" id="university-filter-fields" hidden={narrow && !filtersOpen}>
      <label>搜索院校<input type="search" aria-label="搜索院校" value={query} onChange={e => { setQuery(e.target.value); setPage(0) }} maxLength={500} placeholder="名称、英文名或简称" /></label>
      <DestinationSelector multiple value={countries} onChange={codes => { setCountries(codes); setPage(0) }} label="筛选目的地（可多选）" emptyLabel="全部目的地" />
      <label>院校浏览顺序<select aria-label="院校浏览顺序" value={order} onChange={e => { setOrder(e.target.value as UniversityOrder); setPage(0) }}><option value="country">按目的地三字码</option>{RANKING_KEYS.map(key => <option value={key} key={key}>{RANKING_LABELS[key]}</option>)}</select></label>
    </div>
    <p className="field-hint">排名升序浏览，NA 置后；中外合办院校独立成组，始终保持指定顺序。</p>
    <p className="university-count" role="status">{tf('共 {0} 所院校 · 第 {1} / {2} 页', [results.length, current + 1, pages])}</p>
    <div className="university-results">
      {results.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE).map(u => {
        const branding = universityBrandingById(u.id), selected = compareIds.includes(u.id), atLimit = !selected && compareIds.length >= UNIVERSITY_COMPARE_LIMIT
        return <article className="university-card" key={u.id} data-university-id={u.id}>
        <div className={`university-heading${branding ? ' has-mark' : ''}`}><h3><MarqueeText text={u.names[locale]} focusable /></h3>{branding && <UniversityMark key={branding.path} branding={branding} />}</div><p data-verbatim className="university-english">{u.nameEn}</p>
        <div className="university-country"><DestinationLabel destination={destinationFor(u.country)!} />
          <label className="compare-choice"><input type="checkbox" checked={selected} disabled={atLimit} aria-label={tf('加入对比：{0}', [u.names[locale]])} onChange={() => setCompareIds(ids => toggleComparedUniversity(ids, u.id))} />{atLimit ? '对比已满' : '加入对比'}</label>
        </div>
        <dl className="university-names"><div><dt>本国语言名称</dt><dd data-verbatim>{u.nativeName}</dd></div><div><dt>院校简称</dt><dd data-verbatim>{u.abbreviation}</dd></div></dl>
        <dl className="university-rankings">{RANKING_KEYS.map(key => <div key={key}><dt>{RANKING_LABELS[key]}</dt><dd data-verbatim>{u.rankings[key] ?? 'NA'}</dd></div>)}</dl>
        <UniversityReferenceDetails university={u} universities={universities} automatic={cloud} />
        {u.note && <p className="field-hint">{tr(u.note)}</p>}
        {u.wikidata && <a className="university-source" href={`https://www.wikidata.org/wiki/${u.wikidata}`} target="_blank" rel="noreferrer">名称资料来源</a>}
        {!u.wikidata && u.identitySource && <a className="university-source" href={u.identitySource} target="_blank" rel="noreferrer">名称资料来源</a>}
      </article> })}
      {!results.length && <p>没有匹配的院校；可改用英文名或简称搜索。</p>}
    </div>
    <nav className="university-pagination" aria-label={tr('院校知识库分页')}><button type="button" className="button" disabled={current === 0} onClick={() => setPage(current - 1)}>上一页</button><span>{current + 1} / {pages}</span><button type="button" className="button" disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}>下一页</button></nav>
    <details className="university-sources"><summary>版本、来源与口径</summary><p>快照：2026-10-31。四大全球综合榜前 200 并集，加指定补充及全美综合大学前 50（含并列）。CSRankings：All Areas / World，官网默认 2016–2026。排名不是录取承诺，学校与校区不继承母校名次。</p>
      <ul><li><a href="https://www.topuniversities.com/world-university-rankings" target="_blank" rel="noreferrer">QS 2027</a></li><li><a href="https://www.timeshighereducation.com/world-university-rankings/latest/world-ranking" target="_blank" rel="noreferrer">THE 2027</a></li><li><a href="https://www.shanghairanking.com/rankings/arwu/2026" target="_blank" rel="noreferrer">ARWU 2026</a></li><li><a href="https://xuanxiao.org/en/rankings/usnews/global-rankings/2027" target="_blank" rel="noreferrer">U.S. News Global 2026–2027</a> / <a href="https://xuanxiao.org/en/rankings/usnews/regional/national-universities/2027" target="_blank" rel="noreferrer">National Universities 2027</a></li><li><a href="https://csrankings.org/#/index?all&world" target="_blank" rel="noreferrer">CSRankings 2016–2026 · All Areas / World</a></li></ul>
      <p>U.S. News 官方站本轮不可达，采用注明官方来源的公开转载并交叉核对版本及部分名次，未声称直接下载官方完整数据。名称参考 Wikidata CC0 结构化资料，简称可有通行变体；请复核大学官网。</p>
    </details></div>
    <div className="modal-footer"><button type="button" className="button primary" aria-haspopup="dialog" onClick={() => setComparisonOpen(true)}>{tf('大学对比（{0}/{1}）', [compareIds.length, UNIVERSITY_COMPARE_LIMIT])}</button><button type="button" className="button" onClick={onClose}>关闭</button></div>
  </Modal>
    {comparisonOpen && <UniversityComparison schools={compared} onRemove={id => setCompareIds(ids => ids.filter(selected => selected !== id))} onClear={() => setCompareIds([])} onClose={() => setComparisonOpen(false)} />}
  </>
}
