import { formatUpdatedAt, sortPrograms } from '../lib/domain'
import type { AppData } from '../types'
import { currentLocale, Localized } from '../lib/i18n'
import { WaitingLabel } from './WaitingPanel'
import { PopupNotice } from './PopupNotice'

export function OfferView({ data, onExit, error, cloud = false }: { data: AppData; onExit: () => void; error: string; cloud?: boolean }) {
  const offers = sortPrograms(data.programs.filter(program => program.stages.admission.status === 'Offer'), 'custom', data.pinnedIds, data.customization)
  return <Localized><main className="offer-page">
    <header className="offer-header"><div><span className="eyebrow">FLAMESCION · 录取模式{cloud ? ' · 云端共享' : ''}</span><h1>我的 Offer</h1><p className="latest-update">信息最新修改时间：<time dateTime={data.updatedAt ?? undefined}>{formatUpdatedAt(data.updatedAt, currentLocale())}</time></p></div><button className="button" onClick={onExit}>返回模式选择</button></header>
    {error && <PopupNotice text={error} />}
    {offers.length ? <div className="offer-list">{offers.map(program => <article className="offer-card panel" key={program.id} data-testid={`offer-${program.id}`}><h2 data-verbatim>{program.school}</h2><p data-verbatim className="offer-name">{program.nameZh}</p>{!currentLocale().startsWith('zh') && program.nameEn && <p data-verbatim>{program.nameEn}</p>}<p className="offer-time offer-date">{program.stages.admission.offerDate ? <>录取日期：<time dateTime={program.stages.admission.offerDate}>{program.stages.admission.offerDate}</time></> : '录取日期未设置'}</p><WaitingLabel program={program} /><p className="offer-time">专业最新修改：<time dateTime={program.updatedAt ?? undefined}>{formatUpdatedAt(program.updatedAt, currentLocale())}</time></p></article>)}</div> : !error && <div className="panel offer-empty">静待佳音...</div>}
  </main></Localized>
}
