import { useState } from 'react'
import { ADMIN_GUIDE, APP_VERSION, RELEASE_NOTES } from '../data/information'
import { LanguageSelector, Localized } from '../lib/i18n'
import { Modal } from './Modal'

export function AdminGuide({ onClose }: { onClose: () => void }) {
  return <Modal title="管理员使用说明" wide onClose={onClose}>
    <div className="information-body">
      <p className="information-intro">本说明为只读帮助，不会修改进度或配置。涉及替换、清空或删除时请先导出备份。</p>
      <nav className="guide-navigation" aria-label="使用说明目录">{ADMIN_GUIDE.map(section => <button className="button small" key={section.id} onClick={() => document.getElementById(`guide-${section.id}`)?.scrollIntoView({ block: 'start' })}>{section.title}</button>)}</nav>
      {ADMIN_GUIDE.map(section => <section className="guide-section" id={`guide-${section.id}`} key={section.id} aria-labelledby={`guide-heading-${section.id}`}>
        <h3 id={`guide-heading-${section.id}`}>{section.title}</h3><ul>{section.paragraphs.map(text => <li key={text}>{text}</li>)}</ul>
      </section>)}
    </div>
    <div className="modal-footer"><span /><button className="button" onClick={onClose}>关闭</button></div>
  </Modal>
}

function ReleaseNotes({ onClose }: { onClose: () => void }) {
  return <Modal title="版本更新说明" wide onClose={onClose}>
    <div className="information-body">
      <p className="information-intro">当前版本 <strong data-verbatim>v{APP_VERSION}</strong>。测试版先在test验收，通过后再发布到main；注册登录仍暂不推进。</p>
      {RELEASE_NOTES.map(release => <article className="release-note" key={release.version}>
        <header><h3 data-verbatim>v{release.version}</h3><time dateTime={release.date}>{release.date}</time><span className={`status-badge tone-${release.status === 'testing' ? 'purple' : 'green'}`}>{release.status === 'testing' ? '测试版 · 待验收' : '已验收基线'}</span></header>
        <h4>{release.title}</h4><ul>{release.changes.map(text => <li key={text}>{text}</li>)}</ul>
      </article>)}
      <p className="field-hint">此处记录功能版本，不是存档格式版本。更早阶段未单独编号，不补造发布记录。</p>
    </div>
    <div className="modal-footer"><span /><button className="button" onClick={onClose}>关闭</button></div>
  </Modal>
}

export function ProductInfoBar() {
  const [notes, setNotes] = useState(false)
  return <Localized><div className="product-info-bar">
    <button className="text-button version-button" aria-label="版本更新说明" onClick={() => setNotes(true)}><span data-verbatim>v{APP_VERSION}</span><span>版本更新说明</span></button>
    <LanguageSelector />
    {notes && <ReleaseNotes onClose={() => setNotes(false)} />}
  </div></Localized>
}
