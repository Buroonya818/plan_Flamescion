import { ADMIN_GUIDE, APP_VERSION, RELEASE_NOTES } from '../data/information'
import { Localized } from '../lib/i18n'
import { Modal } from './Modal'
import { USER_MANUAL } from '../data/userManual'
import { AuthorFooter } from './AuthorFooter'
import { EXTRA_LINKS } from '../data/quickGuide'
import { HISTORICAL_ART_CREDITS } from '../data/release260Guide'

function ManualExtras({ id }: { id: string }) {
  return <Localized>{id === 'links' && <ul className="manual-extra-links">{EXTRA_LINKS.map(link => <li key={link.label}><strong>{link.label}</strong>{link.urls.map(url => <a key={url} href={url} target="_blank" rel="noopener noreferrer" data-verbatim>{url}</a>)}</li>)}</ul>}
    {id === 'historical-art' && <ul className="historical-art-credits">{HISTORICAL_ART_CREDITS.map(credit => <li key={credit.label}><strong>{credit.label}</strong><p data-verbatim>{credit.authors}</p></li>)}</ul>}
  </Localized>
}

export function UserManual({ onClose }: { onClose: () => void }) {
  return <Modal title="说明书" wide onClose={onClose}>
    <div className="information-body user-manual-body">
      <p className="information-intro">先看“一分钟上手”就能开始，后面是按需查阅的详细说明。编辑步骤仅供存档所有者使用；阅读不会修改存档或授予访问权限。</p>
      <nav className="guide-navigation" aria-label="说明书目录">{USER_MANUAL.map(section => <button type="button" className="button small" key={section.id} onClick={() => document.getElementById(`manual-${section.id}`)?.scrollIntoView({ block: 'start' })}>{section.title}</button>)}</nav>
      {USER_MANUAL.map(section => <section className="guide-section" id={`manual-${section.id}`} key={section.id} aria-labelledby={`manual-heading-${section.id}`}>
        <h3 id={`manual-heading-${section.id}`}>{section.title}</h3><ul>{section.paragraphs.map(text => <li key={text}>{text}</li>)}</ul>{section.id === 'start' && <blockquote className="manual-quotation"><p>当执拗的黑暗填满长夜的时候，它或许是在等待一颗划破自己的流星。</p><cite>——琪亚娜·卡斯兰娜</cite></blockquote>}<ManualExtras id={section.id} />
      </section>)}
      <AuthorFooter />
    </div>
    <div className="modal-footer"><span /><button type="button" className="button" onClick={onClose}>关闭</button></div>
  </Modal>
}

export function AdminGuide({ onClose }: { onClose: () => void }) {
  return <Modal title="管理员使用说明" wide onClose={onClose}>
    <div className="information-body">
      <p className="information-intro">本说明为只读帮助，不会修改进度或配置。涉及替换、清空或删除时请先导出备份。</p>
      <nav className="guide-navigation" aria-label="使用说明目录">{ADMIN_GUIDE.map(section => <button className="button small" key={section.id} onClick={() => document.getElementById(`guide-${section.id}`)?.scrollIntoView({ block: 'start' })}>{section.title}</button>)}</nav>
      {ADMIN_GUIDE.map(section => <section className="guide-section" id={`guide-${section.id}`} key={section.id} aria-labelledby={`guide-heading-${section.id}`}>
        <h3 id={`guide-heading-${section.id}`}>{section.title}</h3><ul>{section.paragraphs.map(text => <li key={text}>{text}</li>)}</ul><ManualExtras id={section.id} />
      </section>)}
    </div>
    <div className="modal-footer"><span /><button className="button" onClick={onClose}>关闭</button></div>
  </Modal>
}

export function ReleaseNotes({ onClose }: { onClose: () => void }) {
  return <Modal title="版本更新说明" wide onClose={onClose}>
    <div className="information-body">
      <p className="information-intro">当前版本 <strong data-verbatim>v{APP_VERSION}</strong>。新版本先在test验证；账号功能是否启用以部署设置为准。</p>
      {RELEASE_NOTES.map(release => <article className="release-note" key={release.version}>
        <header><h3 data-verbatim>v{release.version}</h3><time dateTime={release.date}>{release.date}</time><span className={`status-badge tone-${release.status === 'testing' ? 'purple' : 'green'}`}>{release.status === 'testing' ? '测试版 · 待验收' : '已验证版本'}</span></header>
        <h4>{release.title}</h4><ul>{release.changes.map(text => <li key={text}>{text}</li>)}</ul>
      </article>)}
      <p className="field-hint">此处记录功能版本，不是存档格式版本。更早阶段未单独编号，不补造发布记录。</p>
    </div>
    <div className="modal-footer"><span /><button className="button" onClick={onClose}>关闭</button></div>
  </Modal>
}
