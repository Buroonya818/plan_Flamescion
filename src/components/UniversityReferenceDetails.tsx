import type { University, UniversityRelation } from '../lib/universities'
import { RANKING_KEYS } from '../lib/universities'
import { Localized, tf, tr, useLocale } from '../lib/i18n'

const CPT_LABELS = { normal: '无变化', review: '审查加强', suspend: '暂停收紧', uncovered: '未覆盖／待核实' }
export function UniversityReferenceDetails({ university: u, universities, automatic = false }: { university: University; universities: readonly University[]; automatic?: boolean }) {
  const locale = useLocale()
  const related = (relation: UniversityRelation) => {
    const target = universities.find(item => item.id === relation.id) ?? relation.reference
    return { target, name: target?.names[locale] ?? (locale.startsWith('zh') ? relation.nameZh : relation.nameEn) }
  }
  return <Localized>
    {u.country === 'USA' && <div className="university-national"><strong data-verbatim>U.S. News National Universities 2027: {u.nationalRank ?? 'NA'}</strong>{!u.nationalRank && <p>无独立全美名次记录；不套用其它院校排名。</p>}</div>}
    {u.relations?.map((relation, index) => {
      const { target, name } = related(relation)
      return <div className="university-relation" key={index}><strong>关联院校（非本校排名）</strong><p><a href={relation.source} target="_blank" rel="noreferrer" data-verbatim>{name}</a>{target?.country === 'USA' && <span data-verbatim> · U.S. News National Universities 2027: {target.nationalRank ?? 'NA'}</span>}</p>
        {target && <dl className="university-rankings">{RANKING_KEYS.map(key => <div key={key}><dt data-verbatim>{key === 'cs' ? 'CSRankings 2016–2026' : `${key === 'usnews' ? 'U.S. News' : key.toUpperCase()} ${key === 'arwu' ? '2026' : key === 'usnews' ? '2026–2027' : '2027'}`}</dt><dd data-verbatim>{target.rankings[key] ?? 'NA'}</dd></div>)}</dl>}
      </div>
    })}
    {u.partners && <div className="university-partners"><strong>外方合作院校</strong>{u.partners.map((relation, index) => <p key={index}><a href={relation.source} target="_blank" rel="noreferrer" data-verbatim>{related(relation).name}</a></p>)}</div>}
    {u.cpt && <section className="university-cpt" aria-label={tr('CPT政策参考')}>
      <strong>CPT政策参考</strong> <span className={`cpt-status cpt-${u.cpt.status}`}>{tr(CPT_LABELS[u.cpt.status])}</span>
      <p className="field-hint">{u.cpt.sourceType === 'user-document' ? 'CPT状态仅按用户提供文档分类记录，未作外部核验；文档未注明逐校适用范围与核实日期，未覆盖不等于无变化，不作为签证或法律保证。' : automatic ? 'CPT来自cptmap社区反馈与自动缓存，不是院校官方政策或实时核验；未覆盖不等于无变化，不代表全校或所有项目统一适用。' : 'CPT为cptmap社区参考快照，不是院校官方政策或实时查询；未覆盖不等于无变化，不代表全校或所有项目统一适用，不作为签证或法律保证。本轮未浏览院校官网。'}</p>
      <p className="field-hint">{u.cpt.sourceType === 'user-document' ? <><span>用户提供文档</span> <span data-verbatim>{u.cpt.source}</span></> : <a href={u.cpt.source} target="_blank" rel="noreferrer" data-verbatim>cptmap.com</a>} · {tr(u.cpt.sourceType === 'user-document' ? '导入日期' : '采集日期')} <span data-verbatim>{u.cpt.collectedAt}</span> · {u.cpt.sourceType === 'user-document' ? tr(u.cpt.sourceUpdated) : <span data-verbatim>{u.cpt.sourceUpdated}</span>}</p>
      {u.cpt.sourceType === 'cptmap-community' && u.cpt.status !== 'uncovered' && <details className="cpt-calculation"><summary>社区线报如何决定状态</summary><p>仅计算来源页面最近1000条窗口内的顶层状态线报，7天半衰期，较新的权重更高；平票取更严重状态，回复、点赞和AI总结不参与。没有有效线报才用来源初始状态。</p><p>{u.cpt.basis === 'community' ? '当前采用社区加权结果。' : '暂无有效社区状态线报，采用来源初始状态。'}</p>{u.cpt.votes && <p>{tf('顶层状态线报：无变化 {0} · 审查加强 {1} · 暂停收紧 {2}', [u.cpt.votes.normal, u.cpt.votes.review, u.cpt.votes.suspend])}</p>}{u.cpt.latestReport && <p>最近状态线报：<time data-verbatim>{u.cpt.latestReport}</time></p>}</details>}
      {u.cpt.summary && <details><summary>来源AI总结（不参与状态计算）</summary><p data-verbatim>{u.cpt.summary}</p><time data-verbatim>{u.cpt.summaryUpdatedAt}</time></details>}
      {u.cpt.evidence && <details><summary>适用范围与证据（来源原文）</summary><p data-verbatim>{u.cpt.nameEn} · {u.cpt.evidence} · {u.cpt.scope}</p>{u.cpt.note && <p data-verbatim>{u.cpt.note}</p>}{u.cpt.sourceChecked && <p data-verbatim>{u.cpt.sourceChecked}</p>}</details>}
      <p className="cpt-disclaimer">仅为学子反馈，仅供参考，实际操作详见各校官网，本站对结果概不负责。</p>
    </section>}
  </Localized>
}
