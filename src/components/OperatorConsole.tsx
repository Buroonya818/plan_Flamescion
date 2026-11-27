import { useEffect, useState } from 'react'
import { PopupNotice } from './PopupNotice'
import { CloudError, cloudRequest } from '../lib/cloud'
import { parseBackup, updateProgress } from '../lib/domain'
import type { AppData, Progress, SortMode, StageKey } from '../types'
import { Localized, tr } from '../lib/i18n'
import { CustomizationContext } from './CustomizationContext'
import { ProgramTable } from './ProgramTable'
import { AdvancedAdmin } from './AdvancedAdmin'
import { ProgressEditor } from './ProgressEditor'
import { GlobalTasks, Overview } from './Dashboard'
import { tasksFor } from '../lib/domain'
import { FeedbackInbox } from './AccountFeedback'
import { WaitingPanel } from './WaitingPanel'
import { AnnouncementManager } from './Announcements'
import { AdminGuide } from './Information'
import { ExpenseSummary } from './ExpenseSummary'
import { RecommendationBoard } from './RecommendationBoard'
import { Modal } from './Modal'
import { NewsManager } from './LatestNews'
import { updateProgramTag } from '../lib/programConfiguration'

interface User { id: string; username: string; cleanupPending?: boolean; operatorNote?: string }
interface Invitation { id: string; expires: number; maxUses: number; used: number; revoked: boolean }
interface Snapshot { data: AppData; revision: string; editable: boolean; expires: number | null; serverNow: number }

// Maintenance UI only. No descriptions from this component are included in RELEASE_NOTES.
export function OperatorConsole() {
  const [users, setUsers] = useState<User[]>([])
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [revision, setRevision] = useState('')
  const [usersRevision, setUsersRevision] = useState('')
  const [query, setQuery] = useState('')
  const [noteEditor, setNoteEditor] = useState<{ user: User; note: string } | null>(null)
  const [selected, setSelected] = useState<User | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [newCode, setNewCode] = useState('')
  const [maxUses, setMaxUses] = useState(1)
  const [hours, setHours] = useState(24)
  const [guide, setGuide] = useState(false)
  async function reload() {
    const [result, codes] = await Promise.all([cloudRequest<{ users: User[]; revision: string }>('operator-users'), cloudRequest<{ invitations: Invitation[]; revision: string }>('operator-invites')])
    setUsers(result.users); setUsersRevision(result.revision); setInvitations(codes.invitations); setRevision(codes.revision)
  }
  useEffect(() => { void reload().catch(e => setError(e.message)) }, [])
  async function operation(work: () => Promise<void>) {
    setBusy(true); setError('')
    try { await work(); await reload() } catch (failure) { setError(failure instanceof Error ? failure.message : '操作失败，请重试。') }
    finally { setBusy(false) }
  }
  if (selected) return <SupportArchive user={selected} onBack={() => { setSelected(null); void reload().catch(e => setError(e.message)) }} />
  const needle = query.trim().toLocaleLowerCase(), visibleUsers = users.filter(user => `${user.username}\n${user.operatorNote ?? ''}`.toLocaleLowerCase().includes(needle))
  return <Localized><main className="app-shell account-console"><div className="section-heading"><h1>平台管理</h1><button className="button small" onClick={() => setGuide(true)}>管理员使用说明</button></div><p className="information-intro">默认只读查看；只有用户主动提供的临时验证码才能授予档案编辑。账号身份与安全凭据不可代改。</p>
    <AnnouncementManager />
    <NewsManager />
    {guide && <AdminGuide onClose={() => setGuide(false)} />}
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <section className="panel"><div className="section-heading"><h2>用户档案</h2><button className="button" disabled={busy} onClick={() => void operation(reload)}>刷新列表</button></div>
      <label className="account-user-search">搜索用户名或备注<input type="search" maxLength={200} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <div className="account-user-list">{visibleUsers.map(user => <div className="account-user-row" key={user.id}><strong data-verbatim>{user.username}</strong>{user.operatorNote && <p className="account-user-note" data-verbatim>{user.operatorNote}</p>}<div className="login-actions">{user.cleanupPending ? <span>已禁用，待清理</span> : <><button className="button small" disabled={busy} onClick={() => setSelected(user)}>查看档案</button><button className="button small" disabled={busy} onClick={() => { setNoteEditor({ user, note: user.operatorNote ?? '' }); setError('') }}>账号备注</button></>}<button className="button small danger-quiet" disabled={busy} onClick={() => {
        if (window.prompt(tr('删除该账号将永久移除档案。请先保留备份，并输入完整用户名确认：') + user.username) !== user.username || !window.confirm(tr('确定永久删除这个用户吗？此操作无法撤销。'))) return
        void operation(async () => { await cloudRequest('operator-delete', 'POST', { accountId: user.id, username: user.username, revision: usersRevision }) })
      }}>{user.cleanupPending ? '重试清理' : '删除用户'}</button></div></div>)}</div>
      {!visibleUsers.length && <p>没有匹配的账号。</p>}
    </section>
    {noteEditor && <Modal title="账号备注" closeOnBackdrop={false} onClose={() => { if (!busy) setNoteEditor(null) }}><p data-verbatim>{noteEditor.user.username}</p><p className="field-hint">仅平台管理员可见，不进入用户档案或只读分享。</p><label>备注<textarea aria-label="账号备注" maxLength={200} rows={3} disabled={busy} value={noteEditor.note} onChange={event => setNoteEditor({ ...noteEditor, note: event.target.value })} /></label><button className="button small" disabled={busy} onClick={() => void operation(reload)}>刷新列表</button><div className="modal-footer"><button className="button" disabled={busy} onClick={() => setNoteEditor(null)}>取消</button><button className="button primary" disabled={busy} onClick={() => void operation(async () => { await cloudRequest('operator-user-note', 'POST', { accountId: noteEditor.user.id, note: noteEditor.note, revision: usersRevision }); setNoteEditor(null) })}>保存</button></div></Modal>}
    <section className="panel"><h2>注册激活码</h2><div className="account-invite-form"><label>可用次数<input type="number" min={1} max={1000} value={maxUses} onChange={e => setMaxUses(Number(e.target.value))} /></label><label>有效小时<input type="number" min={1} max={8760} value={hours} onChange={e => setHours(Number(e.target.value))} /></label><button className="button primary" disabled={busy} onClick={() => void operation(async () => { const result = await cloudRequest<{ code: string }>('operator-invite', 'POST', { revision, maxUses, hours }); setNewCode(result.code) })}>生成激活码</button></div>
      {newCode && <div className="cloud-warning"><p>激活码明文仅显示本次，请妥善记录，不要发到公开渠道。</p><code data-verbatim className="activation-code">{newCode}</code><button className="button small" onClick={() => setNewCode('')}>隐藏</button></div>}
      {invitations.map(invite => <div className="account-user-row" key={invite.id}><span data-verbatim>{invite.id.slice(0, 8)} · {invite.used}/{invite.maxUses}</span><span>{invite.revoked ? '已撤销' : '已创建'}</span><button className="button small" disabled={busy || invite.revoked} onClick={() => void operation(async () => { await cloudRequest('operator-revoke', 'POST', { id: invite.id, revision }) })}>撤销激活码</button></div>)}
    </section>
    <FeedbackInbox />
  </main></Localized>
}

function SupportArchive({ user, onBack }: { user: User; onBack: () => void }) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [remaining, setRemaining] = useState(0)
  const [deadline, setDeadline] = useState(0)
  const [sort, setSort] = useState<SortMode>('serial')
  const [advanced, setAdvanced] = useState(false)
  const [editor, setEditor] = useState<{ id: string; stage: StageKey } | null>(null)
  async function reload() {
    const result = await cloudRequest<Snapshot>('operator-data', 'GET', undefined, { accountId: user.id })
    result.data = parseBackup(result.data)
    setSnapshot(result); setDeadline(result.editable && result.expires ? Date.now() + Math.max(0, result.expires - result.serverNow) : 0)
  }
  useEffect(() => { void reload().catch(e => setError(e.message)) }, [user.id])
  useEffect(() => {
    const tick = () => setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)))
    tick(); const timer = window.setInterval(tick, 250)
    return () => window.clearInterval(timer)
  }, [deadline])
  const editable = remaining > 0 && snapshot?.editable === true
  async function refreshStatus() {
    if (busy) return false
    setBusy(true); setError('')
    try { await reload(); return true }
    catch (failure) { setError(failure instanceof Error ? failure.message : '云端读取失败。'); return false }
    finally { setBusy(false) }
  }
  async function save(data: AppData): Promise<boolean> {
    if (!snapshot || !editable || busy) return false
    setBusy(true); setError('')
    try {
      const result = await cloudRequest<{ data: AppData; revision: string }>('operator-save', 'PUT', { accountId: user.id, data, revision: snapshot.revision })
      setSnapshot({ ...snapshot, data: parseBackup(result.data), revision: result.revision }); return true
    } catch (failure) { if (failure instanceof CloudError && failure.status === 403) setDeadline(0); setError(failure instanceof Error ? failure.message : '保存失败，请保留草稿。'); return false }
    finally { setBusy(false) }
  }
  async function authorize() {
    setBusy(true); setError('')
    try { await cloudRequest('operator-authorize', 'POST', { accountId: user.id, code }); setCode(''); await reload() }
    catch (failure) { setError(failure instanceof Error ? failure.message : '验证码无效。') }
    finally { setBusy(false) }
  }
  const data = snapshot?.data, target = data?.programs.find(p => p.id === editor?.id)
  return <Localized><main className="app-shell account-console"><div className="section-heading"><h1 data-verbatim>{user.username}</h1><button className="button" disabled={busy} onClick={onBack}>返回用户列表</button></div>
    {error && <PopupNotice text={error} onClose={() => setError('')} />}
    <form className="panel account-invite-form" onSubmit={e => { e.preventDefault(); void authorize() }}><label>用户动态验证码<input inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} required value={code} disabled={busy} onChange={e => setCode(e.target.value)} autoComplete="one-time-code" /></label><button className="button primary" disabled={busy}>验证临时授权</button><span role="status">{editable ? tr('临时编辑剩余秒数：') + remaining : '当前为只读档案'}</span></form>
    <button className="button" disabled={busy} onClick={() => { setEditor(null); setAdvanced(false); void reload().catch(e => setError(e.message)) }}>重新读取档案</button>
    {data && <CustomizationContext.Provider value={data.customization}>
      <Overview data={data} tasks={tasksFor(data.programs, data.customization)} readOnly={!editable} disabled={busy} onOpen={(id, stage) => setEditor({ id, stage })} onSave={save} />
       <WaitingPanel data={data} readOnly={!editable} disabled={busy} onSave={save} onRefresh={refreshStatus} />
      {editable && <button className="button" disabled={busy} onClick={() => setAdvanced(true)}>编辑院校与配置</button>}
       <ProgramTable programs={data.programs} schools={data.schools} pinnedIds={data.pinnedIds} sortMode={sort} readOnly={!editable} disabled={busy} filter={null} highlighted={null} onSort={async value => { setSort(value) }} onPins={async pinnedIds => { await save({ ...data, pinnedIds }) }} onClearFilter={() => {}} onEdit={(id, stage) => setEditor({ id, stage })} onTag={async (id, kind, tag) => editable && save(updateProgramTag(data, id, kind, tag))} />
       <div className="supporting-grid"><RecommendationBoard data={data} readOnly={!editable} disabled={busy} onSave={save} /><ExpenseSummary programs={data.programs} settlement={data.expenseSettlement} /></div>
      <GlobalTasks data={data} readOnly={!editable} onToggle={async (key, value) => { await save({ ...data, globals: { ...data.globals, [key]: value } }) }} />
      {advanced && <AdvancedAdmin data={data} disabled={!editable} onSave={save} onClose={() => setAdvanced(false)} />}
      {editor && target && <ProgressEditor key={`${editor.id}-${editor.stage}`} program={target} stage={editor.stage} readOnly={!editable} onClose={() => setEditor(null)} onSave={async (progress: Progress) => save(updateProgress(data, editor.id, editor.stage, progress))} />}
    </CustomizationContext.Provider>}
  </main></Localized>
}
