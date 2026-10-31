import type { University, UniversityRelation } from '../lib/universities'
import { RANKING_KEYS } from '../lib/universities'
import { Localized, tr, useLocale } from '../lib/i18n'

const CPT_LABELS = { normal: '无变化', review: '审查加强', suspend: '暂停收紧', uncovered: '未覆盖／待核实' }
export function UniversityReferenceDetails({ university: u, universities }: { university: University; universities: readonly University[] }) {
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
      <p className="field-hint">{u.cpt.sourceType === 'user-document' ? 'CPT状态仅按用户提供文档分类记录，未作外部核验；文档未注明逐校适用范围与核实日期，未覆盖不等于无变化，不作为签证或法律保证。' : 'CPT状态仅为cptmap来源快照，不代表全校或所有项目统一政策；未覆盖不等于无变化，请以学校国际学生办公室为准。'}</p>
      <p className="field-hint">{u.cpt.sourceType === 'user-document' ? <><span>用户提供文档</span> <span data-verbatim>{u.cpt.source}</span></> : <a href={u.cpt.source} target="_blank" rel="noreferrer" data-verbatim>cptmap.com</a>} · {tr(u.cpt.sourceType === 'user-document' ? '导入日期' : '采集日期')} <span data-verbatim>{u.cpt.collectedAt}</span> · {u.cpt.sourceType === 'user-document' ? tr(u.cpt.sourceUpdated) : <span data-verbatim>{u.cpt.sourceUpdated}</span>}</p>
      {u.cpt.evidence && <details><summary>适用范围与证据（来源原文）</summary><p data-verbatim>{u.cpt.nameEn} · {u.cpt.evidence} · {u.cpt.scope}</p>{u.cpt.note && <p data-verbatim>{u.cpt.note}</p>}{u.cpt.sourceChecked && <p data-verbatim>{u.cpt.sourceChecked}</p>}</details>}
      {u.cpt.policySource && <a href={u.cpt.policySource} target="_blank" rel="noreferrer">学校政策来源</a>}
    </section>}
  </Localized>
}
