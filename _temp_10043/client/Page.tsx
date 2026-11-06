import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { CATALOG, COHORTS, schoolFor } from '../shared'
import type { Cohort, Publication, SignatureView, Support } from '../shared'
import { api, download, pdfBytes, PetitionError, submissionIdentity } from './api'
import type { ListedSignature, ListedSuggestion, Manifest, Status } from './api'
import { PdfReader } from './PdfReader'
import { SignatureInput } from './SignatureInput'
import type { SignatureMethod } from './SignatureInput'
import './styles.css'

const cohortLabel = (value: Cohort) => value === 'parent' ? '家长 / Parent' : value === 'alumni' ? '21以前校友 / Alumni (21 or earlier)' : value + '级 / Cohort'
function Confirm({ children, busy, onCancel, onConfirm }: { children: ReactNode; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current!.showModal(); return () => dialog.current?.close() }, [])
  return <dialog className="t10043-confirm" ref={dialog} onCancel={event => { event.preventDefault(); if (!busy) onCancel() }}><h2>请再次确认 / Confirm again</h2>{children}<div className="t10043-actions"><button type="button" disabled={busy} onClick={onCancel}>返回修改 / Back</button><button type="button" className="t10043-purple" disabled={busy} onClick={onConfirm}>{busy ? '提交中… / Submitting…' : '确认提交 / Confirm submission'}</button></div></dialog>
}

function Terms({ onAccept }: { onAccept: () => void }) {
  return <section className="t10043-terms"><h2>参与声明与个人资料说明 / Participation and privacy notice</h2>
    <p>本功能为本站临时联名功能，与留学申请管理的数据和权限分开。它是学生自发倡议，不代表西交利物浦大学或任何政府机关。联名旨在就27 Spring美国PP 10043相关事件及学校的回应和支持措施表达诉求；请在下一页完整阅读当前版本上书后，自主决定是否参与。</p>
    <p>This temporary, student-led petition is separate from application planning. It is not an official university or government service. Read the current letter before deciding whether to participate.</p>
    <ul><li><strong>绿色：跨版本授权。</strong>你同意当前上书，并明确授权将此次签名沿用到未来修改版本。签署时须另行勾选并二次确认，记录原签署版本和PDF摘要。记录保留至本人凭回执撤回、admin删除或整个临时功能清除。</li>
    <li><strong>蓝色：仅同意当前版本。</strong>上书内容或版本号更新后，此签名不计入新版；删除PDF时，这类身份信息及签名将被删除。需要支持新版时，请重新阅读并签署。</li>
    <li><strong>红色：提出修改建议。</strong>如当前版本不符合预期，可提交具体建议，仅供admin审阅，不等于签署；是否采纳及何时发布由发起者审核决定。</li></ul>
    <p><strong>Green:</strong> explicit continuing consent for future revisions. <strong>Blue:</strong> current publication only; it expires on revision and is erased when the PDF is removed. <strong>Red:</strong> private suggestions, not a signature.</p>
    <p>收集年级、学院、专业、学号、英文姓名及签名；家长不填学号和姓名。资料在现有Netlify托管环境处理，可能涉及跨境存储。个人资料和签名加密存储，仅授权平台admin可查看完整记录；不会放入原站申请备份、分享或公开名单。但加密不能保证绝对不泄露，请不要填写不必要的第三人信息。</p>
    <p>admin可生成用于向学校及相关收件方提交的签名版PDF：年级和专业可见，学号及姓名部分遮罩，<strong>签名外观原样保留，仍可能识别本人</strong>。导出后的副本无法由本站保证召回。签名可用手写、系统字体文字或PNG/JPG；不是身份认证或证书数字签名，本站不保证其法律效力。</p>
    <p>Personal details and signatures are encrypted at rest and accessible to the authorized platform admin. Netlify hosting may involve cross-border storage. In exported letters, IDs and names are partly masked, but the original signature remains identifiable. Exported copies cannot be recalled reliably. This is not verified identity or a certificate-based digital signature.</p>
    <p>重复的学号及姓名会提示但不拦截。请如实填写，妥善保管提交回执；回执可撤回自己的签名，不应公开。本站不在浏览器中保存身份草稿，刷新会丢失未提交内容。</p>
    <div className="t10043-actions"><a className="t10043-button" href="/">不同意，返回 / Disagree & return</a><button type="button" className="t10043-purple" onClick={onAccept}>我已阅读并同意，查看上书 / Agree & read</button></div>
  </section>
}

function Withdrawal() {
  const [receipt, setReceipt] = useState(''), [message, setMessage] = useState(''), [busy, setBusy] = useState(false)
  async function withdraw(event: FormEvent) {
    event.preventDefault()
    if (!window.confirm('确定撤回此回执对应的签名并删除记录？已导出的外部副本无法保证召回。\nWithdraw this signature? Previously exported copies cannot be recalled.')) return
    setBusy(true); setMessage('')
    try { await api('withdraw', { receipt: receipt.trim(), confirmed: true }); setReceipt(''); setMessage('已撤回并删除此签名记录。 / Signature withdrawn and deleted.') } catch (error) { setMessage(error instanceof Error ? error.message : '撤回失败。') } finally { setBusy(false) }
  }
  return <details className="t10043-withdraw"><summary>凭回执撤回我的签名 / Withdraw with receipt</summary><form onSubmit={event => void withdraw(event)}><label>私密提交回执 / Private receipt<textarea value={receipt} onChange={event => setReceipt(event.target.value)} required maxLength={200} autoComplete="off" /></label><button disabled={busy || !receipt.trim()}>撤回并删除 / Withdraw & delete</button>{message && <p role="status">{message}</p>}</form></details>
}

function SignForm({ publication, kind, onCancel, onComplete }: { publication: Publication; kind: Support; onCancel: () => void; onComplete: (receipt: string, duplicate: boolean) => void }) {
  const [cohort, setCohort] = useState<Cohort | ''>(''), [schoolId, setSchool] = useState(''), [major, setMajor] = useState(''), [studentId, setId] = useState(''), [name, setName] = useState('')
  const [signature, setSignature] = useState(''), [method, setMethod] = useState<SignatureMethod>('draw'), [privacy, setPrivacy] = useState(false), [future, setFuture] = useState(false)
  const [confirm, setConfirm] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const identity = useRef(submissionIdentity()), school = schoolFor(schoolId)
  async function submit() {
    setBusy(true); setError('')
    try {
      const result = await api<{ receipt: string; possibleDuplicate: boolean }>('sign', { ...identity.current, publication: publication.id, kind, cohort, schoolId, major, studentId: cohort === 'parent' ? '' : studentId, name: cohort === 'parent' ? '' : name, signature, signatureMethod: method, autoConsent: kind === 'green' && future, privacyConsent: privacy, termsVersion: 1, confirmed: true })
      onComplete(result.receipt, result.possibleDuplicate)
    } catch (error) { setError(error instanceof Error ? error.message : '提交失败，请保留内容重试。') } finally { setBusy(false) }
  }
  function review(event: FormEvent) { event.preventDefault(); setError(''); if (!signature) { setError('请完成您的签名。 / Please provide your signature.'); return }; setConfirm(true) }
  return <section className="t10043-form-section"><h2>{kind === 'green' ? '绿色签署：跨版本授权 / Continuing consent' : '蓝色签署：仅当前版本 / Current publication only'}</h2><p>版本 / Version: <strong>{publication.version}</strong></p>
    <form onSubmit={review}><fieldset disabled={busy}><div className="t10043-grid">
      <label>您的年级 / Cohort<select aria-label="您的年级 / Cohort" required value={cohort} onChange={event => { setCohort(event.target.value as Cohort); if (event.target.value === 'parent') { setId(''); setName('') } }}><option value="">请选择 / Select</option>{COHORTS.map(value => <option key={value} value={value}>{cohortLabel(value)}</option>)}</select></label>
      <label>您／您孩子的所属学院 / School<select aria-label="您／您孩子的所属学院 / School" required value={schoolId} onChange={event => { setSchool(event.target.value); setMajor('') }}><option value="">请选择 / Select</option>{CATALOG.map(school => <option key={school.id} value={school.id}>{school.en} — {school.zh}</option>)}</select></label>
      <label>您／您孩子的专业 / Programme<select aria-label="您／您孩子的专业 / Programme" required value={major} onChange={event => setMajor(event.target.value)} disabled={!school}><option value="">请选择 / Select</option>{school?.majors.map(major => <option key={major.code} value={major.code}>{major.code} — {major.zh}</option>)}</select></label>
      {cohort !== 'parent' && <><label>您的学号 / Student ID<input required maxLength={40} pattern="[A-Za-z0-9-]{3,40}" autoComplete="off" value={studentId} onChange={event => setId(event.target.value)} /></label><label>您的英文姓名（名在前姓在后） / Given name, then surname<input required maxLength={120} autoComplete="off" value={name} onChange={event => setName(event.target.value)} /></label></>}
    </div><SignatureInput onChange={(png, method) => { setSignature(png); setMethod(method) }} />
    <label className="t10043-consent"><input type="checkbox" required checked={privacy} onChange={event => setPrivacy(event.target.checked)} />我已阅读本版上书与声明，同意所填资料加密收集、admin查看以及签名以部分脱敏信息附于提交学校的PDF；我知道签名本身仍可能识别本人。 / I consent to collection, admin access and the described signed-PDF use.</label>
    {kind === 'green' && <label className="t10043-consent t10043-future"><input type="checkbox" required checked={future} onChange={event => setFuture(event.target.checked)} />我明确授权本次签名沿用到未来修改版本；可凭回执撤回，直至撤回、admin删除或临时功能清除前长期保留。 / I explicitly authorize reuse on future revisions until withdrawal or deletion.</label>}
    <p>重复资料只提示，不自动拦截或去重。 / Possible duplicates are flagged, not blocked.</p><div className="t10043-actions"><button type="button" onClick={onCancel}>取消 / Cancel</button><button className={kind === 'green' ? 't10043-green' : 't10043-blue'} type="submit">核对并确认 / Review & confirm</button></div>
    </fieldset></form>{error && <p role="alert">{error}</p>}
    {confirm && <Confirm busy={busy} onCancel={() => setConfirm(false)} onConfirm={() => void submit()}><p>{cohort && cohortLabel(cohort)} · {school?.en} · {major}</p>{cohort !== 'parent' && <p>{studentId} · {name}</p>}<p><strong>{kind === 'green' ? '此次授权包括未来修改版本。 / Includes future revisions.' : '此次签署仅限当前版本。 / Current publication only.'}</strong></p><p>身份资料将加密存储，但签名将原样进入admin生成的提交文件。 / Your original signature will appear in the admin-generated submission PDF.</p>{error && <p role="alert">{error}</p>}</Confirm>}
  </section>
}

function SuggestForm({ publication, onCancel, onComplete }: { publication: Publication; onCancel: () => void; onComplete: () => void }) {
  const [content, setContent] = useState(''), [consent, setConsent] = useState(false), [confirm, setConfirm] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const identity = useRef(submissionIdentity())
  async function submit() { setBusy(true); try { await api('suggest', { ...identity.current, publication: publication.id, content, confirmed: true, privacyConsent: consent, termsVersion: 1 }); onComplete() } catch (error) { setError(error instanceof Error ? error.message : '提交失败。') } finally { setBusy(false) } }
  return <section><h2>修改建议 / Suggested changes</h2><p>建议只供admin审核，不代表签名；请勿填写第三人的隐私资料。 / Private admin review; not a signature.</p><form onSubmit={event => { event.preventDefault(); setConfirm(true) }}><label>您认为需要修改的地方 / Your suggestions<textarea required maxLength={4000} value={content} onChange={event => setContent(event.target.value)} /></label><label className="t10043-consent"><input type="checkbox" required checked={consent} onChange={event => setConsent(event.target.checked)} />同意按声明加密存储并由admin审阅 / Consent to encrypted storage and admin review</label><div className="t10043-actions"><button type="button" onClick={onCancel}>取消 / Cancel</button><button className="t10043-red" disabled={busy || !content.trim()}>核对建议 / Review suggestion</button></div></form>{confirm && <Confirm busy={busy} onCancel={() => setConfirm(false)} onConfirm={() => void submit()}><p className="t10043-verbatim">{content}</p>{error && <p role="alert">{error}</p>}</Confirm>}</section>
}

function Participant() {
  const [status, setStatus] = useState<Status | null>(null), [error, setError] = useState(''), [accepted, setAccepted] = useState(false), [ready, setReady] = useState(false), [form, setForm] = useState<Support | 'red' | null>(null)
  const [done, setDone] = useState<{ receipt?: string; duplicate?: boolean } | null>(null)
  async function refresh() { try { const next = await api<Status>('status'); setStatus(next); setError('') } catch (error) { setError(error instanceof Error ? error.message : '读取失败。') } }
  useEffect(() => { void refresh() }, [])
  if (done) return <section className="t10043-thanks"><h2>感谢您的参与 / Thank you</h2><p>{done.receipt ? '您的签名已提交。 / Your signature has been submitted.' : '您的建议已提交，等待admin审核。 / Your suggestion awaits admin review.'}</p>{done.duplicate && <p role="status">检测到相同学号和姓名的可能重复记录；按您的确认保留本次提交，未自动拦截。 / A possible duplicate was detected; this submission was retained.</p>}{done.receipt && <><p>请保存私密回执，可用于撤回；遗失后可联系admin处理。不要公开回执。 / Keep this private withdrawal receipt.</p><textarea readOnly aria-label="提交回执 / Receipt" value={done.receipt} /><button onClick={() => download(done.receipt!, 'text/plain;charset=utf-8', 'petition-private-receipt.txt')}>保存回执 / Save receipt</button></>}<a href="/">返回首页 / Return home</a><Withdrawal /></section>
  return <>{!accepted ? <Terms onAccept={() => setAccepted(true)} /> : !status?.enabled || !status.publication ? <section><p>{status ? '当前尚无可签署的上书，或加密收集暂未启用。 / No active publication or collection is closed.' : '读取中… / Loading…'}</p><button onClick={() => void refresh()}>刷新状态 / Refresh</button><button onClick={() => setAccepted(false)}>返回声明 / Back</button></section> : <>
    <h2>当前上书 / Current petition · {status.publication.version}</h2><p className="t10043-hash">PDF SHA256: {status.publication.sha256}</p>
    <PdfReader key={status.publication.id} publication={status.publication} onReady={setReady} />
    {!form ? <><p>{ready ? '请完整阅读后选择。 / Read fully before choosing.' : 'PDF加载中，完成后才能签署。 / Loading PDF before signing.'}</p><div className="t10043-actions"><button className="t10043-green" disabled={!ready} onClick={() => setForm('green')}>同意并授权未来版本 / Green</button><button className="t10043-blue" disabled={!ready} onClick={() => setForm('blue')}>仅同意本版本 / Blue</button><button className="t10043-red" disabled={!ready} onClick={() => setForm('red')}>建议修改 / Red</button></div><button onClick={() => setAccepted(false)}>返回声明 / Back to notice</button></> : form === 'red' ? <SuggestForm publication={status.publication} onCancel={() => setForm(null)} onComplete={() => setDone({})} /> : <SignForm key={form + status.publication.id} publication={status.publication} kind={form} onCancel={() => setForm(null)} onComplete={(receipt, duplicate) => setDone({ receipt, duplicate })} />}
  </>}{error && <p role="alert">{error}</p>}<Withdrawal /></>
}

function Management() {
  const [status, setStatus] = useState<Status | null>(null), [locked, setLocked] = useState(false), [error, setError] = useState(''), [message, setMessage] = useState(''), [busy, setBusy] = useState(false)
  const [version, setVersion] = useState(''), [pdf, setPdf] = useState<string | undefined>(), [tab, setTab] = useState<'signatures' | 'suggestions'>('signatures'), [signatures, setSignatures] = useState<ListedSignature[]>([]), [suggestions, setSuggestions] = useState<ListedSuggestion[]>([]), [next, setNext] = useState<string | null>(null)
  const [manifest, setManifest] = useState<Manifest | null>(null), [volume, setVolume] = useState(0)
  const dirty = useRef(false), sequence = useRef(0)
  function failure(error: unknown) { if (error instanceof PetitionError && [401, 403].includes(error.status)) { setLocked(true); setSignatures([]); setSuggestions([]); setManifest(null); sequence.current++ }; setError(error instanceof Error ? error.message : '操作未确认，请重试。') }
  async function refresh() { const read = sequence.current; try { const value = await api<Status>('admin'); if (read !== sequence.current) return; setStatus(value); setLocked(false); if (!dirty.current) setVersion(value.publication?.version ?? '1.0') } catch (error) { failure(error) } }
  useEffect(() => { void refresh(); const timer = window.setInterval(() => void refresh(), 15000); const focus = () => void refresh(); window.addEventListener('focus', focus); return () => { sequence.current++; clearInterval(timer); window.removeEventListener('focus', focus) } }, []) // eslint-disable-line react-hooks/exhaustive-deps
  async function work(task: () => Promise<void>) { setBusy(true); setError(''); setMessage(''); try { await task() } catch (error) { failure(error) } finally { setBusy(false) } }
  async function load(reset = true, target = tab) {
    const read = sequence.current
    const value = await api<{ records: ListedSignature[] | ListedSuggestion[]; next: string | null }>(target === 'signatures' ? 'list-signatures' : 'list-suggestions', undefined, !reset && next ? { after: next } : {})
    if (read !== sequence.current) return
    if (target === 'signatures') setSignatures(previous => reset ? value.records as ListedSignature[] : [...previous, ...value.records as ListedSignature[]])
    else setSuggestions(previous => reset ? value.records as ListedSuggestion[] : [...previous, ...value.records as ListedSuggestion[]])
    setNext(value.next)
  }
  async function publish() {
    if (!status || !window.confirm('发布后所有旧蓝签过期，绿签按授权继续有效。确认发布此版本？\nPublish this revision? Previous blue signatures will expire.')) return
    const value = await api<Status>('publish', { revision: status.revision, version, ...(pdf ? { pdf } : {}) })
    dirty.current = false; setPdf(undefined); setStatus({ ...status, ...value }); setManifest(null); setSignatures([]); setSuggestions([]); setMessage('已发布。 / Published.'); await refresh()
  }
  async function cleanup() { for (let n = 0; n < 100; n++) { const value = await api<{ cleanup: boolean; busy?: boolean }>('cleanup', {}); if (!value.cleanup) { setMessage('蓝签、关联索引和PDF已清理；绿签保留。 / Cleanup finished; green signatures retained.'); await refresh(); return }; if (value.busy) { setMessage('仍有在途提交，已停止接收新签名。请稍后点击继续清理，不能视为已完成删除。'); await refresh(); return } }; setMessage('本批清理完成，请继续清理剩余记录。'); await refresh() }
  async function remove() { if (!status || !window.confirm('撤下PDF并永久删除所有蓝色签名及其个人信息？绿色保留；已下载的外部PDF无法召回。\nRemove PDF and erase all blue signatures?')) return; await api('remove-pdf', { revision: status.revision, confirmed: true }); setManifest(null); setSignatures([]); setSuggestions([]); await cleanup() }
  async function erase(key: string) { if (!window.confirm('确定永久删除此记录？\nPermanently delete this record?')) return; await api('delete', { key, confirmed: true }); setManifest(null); await load() }
  async function upload(file: File | undefined) { if (!file) return; if (file.size > 4 * 1024 * 1024 || file.type !== 'application/pdf') { setError('仅支持4MB以内PDF。'); return }; const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ''; for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192)); setPdf(btoa(binary)); dirty.current = true; setMessage('PDF已放入草稿，确认发布才会上传。 / PDF selected; not yet published.') }
  async function exportVolume() {
    if (!manifest?.publication) return
    const current = manifest.publication, offset = volume * 250, selected = manifest.keys.slice(offset, offset + 250), records: SignatureView[] = []
    const original = await pdfBytes(current)
    for (let start = 0; start < selected.length; start += 10) { const result = await api<{ records: SignatureView[] }>('export-records', { publication: current.id, keys: selected.slice(start, start + 10) }); records.push(...result.records); setMessage(`准备签名 / Preparing: ${records.length}/${selected.length}`) }
    const { createSignedPdf } = await import('./exportPdf')
    const bytes = await createSignedPdf(original, current, records, manifest.exportedAt, offset, manifest.keys.length)
    const latest = await api<Status>('admin'); if (latest.publication?.id !== current.id) throw new Error('生成期间上书已更新，未下载，请重新生成快照。')
    download(bytes, 'application/pdf', `petition-signed-part-${volume + 1}.pdf`); setMessage('签名版已在本机生成并下载；未公开上传。 / Generated locally; not publicly uploaded.')
  }
  if (locked) return <section><h2>需要平台admin登录 / Platform admin required</h2><p role="alert">{error}</p><a href="/">返回原站登录admin，再回到本页 / Sign in on the main site</a><button onClick={() => void refresh()}>重试 / Retry</button></section>
  return <section><h2>临时联名管理 / Petition administration</h2><p>完整个人信息仅在此管理页显示。导出的PDF只提供部分遮罩信息及原签名，不公开名单。</p>
    <fieldset disabled={busy || !status}><div className="t10043-grid"><label>上书版本号 / Version<input maxLength={60} value={version} onChange={event => { setVersion(event.target.value); dirty.current = true }} /></label><label>上传正文PDF / Upload PDF<input type="file" accept="application/pdf" onChange={event => void upload(event.target.files?.[0])} /></label></div><div className="t10043-actions"><button className="t10043-purple" onClick={() => void work(publish)} disabled={!!status?.cleanup}>确认发布 / Publish</button><button onClick={() => void work(refresh)}>刷新状态（保留草稿） / Refresh</button>{status?.publication && <button className="t10043-red" onClick={() => void work(remove)}>删除PDF与全部蓝签 / Remove PDF & blue</button>}{status?.cleanup && <button className="t10043-red" onClick={() => void work(cleanup)}>继续物理清理 / Continue cleanup</button>}</div></fieldset>
    {status?.publication && <details><summary>当前PDF / Current PDF · {status.publication.version}</summary><PdfReader publication={status.publication} onReady={() => {}} /></details>}
    <div className="t10043-actions"><button disabled={busy} onClick={() => { setTab('signatures'); setNext(null); void work(() => load(true, 'signatures')) }}>查看签名 / Signatures</button><button disabled={busy} onClick={() => { setTab('suggestions'); setNext(null); void work(() => load(true, 'suggestions')) }}>红色建议 / Suggestions</button></div>
    <div className="t10043-admin-records">{tab === 'signatures' ? signatures.map(record => <article key={record.key}><h3>{record.kind === 'green' ? '🟢 跨版本 / Continuing' : '🔵 仅本版 / Version only'} · {record.effective ? '当前有效 / Active' : '当前不生效 / Inactive'}</h3><p>{cohortLabel(record.cohort)} · {schoolFor(record.schoolId)?.en} · {record.major}</p><p>{record.studentId || '—'} · {record.name || '家长 / Parent'}</p><p>原签署版本 / Signed: {record.publication.version} · {record.submittedAt}</p><p className="t10043-hash">原PDF SHA256: {record.publication.sha256}</p><img className="t10043-admin-signature" src={record.signature} alt="本人提交的签名 / Submitted signature" /><button className="t10043-red" disabled={busy} onClick={() => void work(() => erase(record.key))}>删除此签名 / Delete signature</button></article>) : suggestions.map(record => <article key={record.key}><p>版本 / Version: {record.publication.version} · {record.submittedAt}</p><p className="t10043-verbatim">{record.content}</p><button className="t10043-red" disabled={busy} onClick={() => void work(() => erase(record.key))}>删除建议 / Delete suggestion</button></article>)}</div>
    {next && <button disabled={busy} onClick={() => void work(() => load(false))}>读取下一批10条 / Next 10</button>}
    <section className="t10043-export"><h3>生成签名版上书 / Export signed petition</h3><p>原正文后附A4签名页，每页8人，自动分页。仅当前有效签名纳入快照；每卷最多250人，避免大文件使浏览器失去响应。</p><button disabled={busy || !status?.publication} onClick={() => void work(async () => { const value = await api<Manifest>('export-manifest'); setManifest(value); setVolume(0); setMessage(`当前有效快照 / Active snapshot: ${value.keys.length}`) })}>生成有效签名快照 / Snapshot</button>{manifest && <><label>导出卷 / Volume<select value={volume} disabled={busy} onChange={event => setVolume(Number(event.target.value))}>{Array.from({ length: Math.max(1, Math.ceil(manifest.keys.length / 250)) }, (_, index) => <option key={index} value={index}>{index + 1}: {index * 250 + 1}–{Math.min(manifest.keys.length, (index + 1) * 250)}</option>)}</select></label><button disabled={busy || !manifest.keys.length} onClick={() => void work(exportVolume)}>下载本卷签名PDF / Download volume</button></>}</section>
    {busy && <p role="status">处理中，请勿关闭页面… / Working…</p>}{error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}
  </section>
}

export default function PetitionPage() {
  const management = new URLSearchParams(window.location.search).get('admin') === '1'
  useEffect(() => { document.title = '联名上书 · TEMP-10043'; document.documentElement.lang = 'zh-CN'; return () => {} }, [])
  return <main className="t10043"><header><div><p className="t10043-kicker">TEMPORARY · 10043</p><h1>联名上书 / Joint petition</h1></div><nav><a href="/">返回原站 / Main site</a><a href={management ? '/10043' : '/10043?admin=1'}>{management ? '参与页面 / Participate' : '平台admin管理 / Administration'}</a></nav></header><div className="t10043-panel">{management ? <Management /> : <Participant />}</div><footer>独立临时模块 · 无公开签名名单 · 不使用第三方PDF或签名处理服务<br />Temporary module · No public signer list · No external PDF/signature processing service</footer></main>
}
