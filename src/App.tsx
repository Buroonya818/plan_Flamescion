import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentProps } from 'react'
import { useApplicationData } from './hooks/useApplicationData'
import { useCloudData } from './hooks/useCloudData'
import { clearApplicationProgress, formatUpdatedAt, localDate, parseBackup, tasksFor, updateProgress } from './lib/domain'
import { AUTH_KEY, DETAIL_ACCESS_KEY, VIEWER_KEY, detailPasswordRequired, grantLocalDetail, localDetailGranted, localHiddenFields, revokeLocalDetail } from './lib/auth'
import { withoutPrivateRankings } from './lib/rankingQueues'
import { FULL_DETAIL, restrictedDetail, SENSITIVE_FIELDS } from './lib/detailAccess'
import type { DetailVisibility } from './lib/detailAccess'
import type { AppData, Progress, SortMode, StageKey, StatusFilter, ViewMode } from './types'
import { CHANNEL_KEY, cloudRequest, initialCloudMode, isLoopback } from './lib/cloud'
import { Icon } from './components/Icon'
import { GlobalTasks, Overview, StageSummary, TaskCalendar } from './components/Dashboard'
import { ProgramTable } from './components/ProgramTable'
import { ProgressEditor } from './components/ProgressEditor'
import { ModeSelector } from './components/ModeSelector'
import { OfferView } from './components/OfferView'
import { CloudMigration, CloudPassword } from './components/CloudTools'
import { ViewerPassword } from './components/ViewerPassword'
import { CustomizationContext } from './components/CustomizationContext'
import { currentLocale, Localized, tr, useLocale } from './lib/i18n'
import { AdminGuide } from './components/Information'
import { AdminLogin } from './components/AdminLogin'
import { Modal } from './components/Modal'
import { AccountGateway, useAccount } from './components/AccountGateway'
import { UserCode } from './components/AccountTools'
import { PublicOffers } from './components/PublicOffers'
import { ShareModeSelector } from './components/ShareModeSelector'
import { WaitingPanel } from './components/WaitingPanel'
import { DetailUnlock } from './components/DetailUnlock'
import { DetailVisibilityContext } from './components/DetailVisibilityContext'
import { PopupNotice } from './components/PopupNotice'
import { detailConcealed, rememberConcealed } from './lib/detailPreference'
import { AnnouncementNotifications } from './components/Announcements'
import { ExpenseSummary } from './components/ExpenseSummary'
import { RecommendationBoard } from './components/RecommendationBoard'
import { updatePreparation } from './lib/preparation'
import { destinationFor } from './data/destinations'
import { useNewsUpdates } from './hooks/useNewsUpdates'
import { deferred } from './components/Deferred'
import { finalProgram } from './lib/finalDecision'
import { RevokeFinalProgram } from './components/FinalDecision'
import { Celebration } from './components/Celebration'
import { CAPACITY_ERROR, exceedsAccountCapacity } from './lib/accountCapacity'
import { updateProgramTag } from './lib/programConfiguration'
import type { ProgramTagKind } from './lib/programConfiguration'

const AdvancedAdmin = deferred<ComponentProps<typeof import('./components/AdvancedAdmin').AdvancedAdmin>>(() => import('./components/AdvancedAdmin').then(m => ({ default: m.AdvancedAdmin })), '管理院校、标签与档位')
const UniversityKnowledge = deferred<ComponentProps<typeof import('./components/UniversityKnowledge').UniversityKnowledge>>(() => import('./components/UniversityKnowledge').then(m => ({ default: m.UniversityKnowledge })), '院校知识库')
const loadSailingMap = () => import('./components/SailingMap')
const SailingMap = deferred<ComponentProps<typeof import('./components/SailingMap').SailingMap>>(() => loadSailingMap().then(m => ({ default: m.SailingMap })), '启航地图')
const LatestNews = deferred<ComponentProps<typeof import('./components/LatestNews').LatestNews>>(() => import('./components/LatestNews').then(m => ({ default: m.LatestNews })), '最新动向')

function download(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url; anchor.download = filename
  document.body.append(anchor); anchor.click(); anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function App() {
  useLocale()
  const [cloud, setCloud] = useState(initialCloudMode)
  const [mode, setMode] = useState<ViewMode | null>(null)
  const resetMode = useCallback(() => setMode(null), [])
  function channel(next: boolean) {
    if (!next && !isLoopback()) return
    try { localStorage.setItem(CHANNEL_KEY, next ? 'cloud' : 'local') } catch { /* Channel choice is optional; legacy data is never changed. */ }
    setMode(null); setCloud(next)
  }
  useEffect(() => {
    const onStorage = (event: StorageEvent) => { if (!cloud) setMode(current => event.key === null || current === 'admin' && event.key === AUTH_KEY || current === 'detail' && [VIEWER_KEY, DETAIL_ACCESS_KEY].includes(event.key ?? '') ? null : current) }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [cloud])
  const props = { mode: mode!, onExit: () => setMode(null), onCloud: () => channel(true), onMode: setMode }
  const share = new URLSearchParams(window.location.search).get('share')
  const sharedUser = new URLSearchParams(window.location.search).get('view')
  if (sharedUser !== null) return <><AnnouncementNotifications scope="public" /><SharedAccount key={sharedUser} username={sharedUser} /></>
  if (cloud && share) return <><AnnouncementNotifications scope="public" /><PublicOffers username={share} /></>
  const content = mode ? cloud ? <CloudWorkspace key={`cloud-${mode}`} {...props} /> : <LocalWorkspace key={`local-${mode}`} {...props} /> : <ModeSelector key={String(cloud)} cloud={cloud} onChannel={channel} onSelect={setMode} />
  return cloud ? <AccountGateway onReset={resetMode} onAdmin={() => setMode('admin')} onLocal={isLoopback() ? () => channel(false) : undefined}>{content}</AccountGateway> : content
}

function SharedAccount({ username }: { username: string }) {
  const [mode, setMode] = useState<'detail' | 'large' | null>(null)
  return mode ? <CloudWorkspace key={mode} mode={mode} sharedUser={username} onExit={() => setMode(null)} onCloud={() => {}} onMode={() => {}} /> : <ShareModeSelector username={username} onSelect={setMode} />
}

interface WorkspaceProps { mode: ViewMode; onExit: () => void; onCloud: () => void; onMode: (mode: ViewMode) => void; sharedUser?: string }
interface DataStore {
  data: AppData; error: string; raw: string | null; savedAt: Date | null
  commit: (next: AppData, replace?: boolean, businessChange?: boolean) => boolean | Promise<boolean>
  ready?: boolean; busy?: boolean; reload: () => boolean | Promise<boolean>; detailVisibility?: DetailVisibility
  hideSensitive?: () => Promise<void>; revealSensitive?: () => Promise<void>
}
function LocalWorkspace(props: WorkspaceProps) {
  const store = useApplicationData(props.mode === 'admin')
  const [, refresh] = useState(0)
  const [concealed, setConcealed] = useState(() => detailConcealed('local'))
  let detailVisibility = FULL_DETAIL, securityError = ''
  if (props.mode === 'detail') {
    try { if (concealed || detailPasswordRequired(localStorage) && !localDetailGranted()) detailVisibility = { restricted: true, hiddenFields: localHiddenFields(localStorage) } }
    catch { detailVisibility = { restricted: true, hiddenFields: [...SENSITIVE_FIELDS] }; securityError = '查看密码设置无效。' }
  }
  const data = detailVisibility.restricted ? restrictedDetail(store.data, detailVisibility.hiddenFields) : store.data
  return <CustomizationContext.Provider value={data.customization}><Workspace {...props} cloud={false} store={{ ...store, data, detailVisibility, error: store.error || securityError, hideSensitive: async () => { revokeLocalDetail(); rememberConcealed('local', true); setConcealed(true) }, revealSensitive: async () => { rememberConcealed('local', false); setConcealed(false); refresh(value => value + 1) } }} /></CustomizationContext.Provider>
}
function CloudWorkspace(props: WorkspaceProps) {
  const account = useAccount()
  const store = useCloudData(props.mode, props.sharedUser, props.sharedUser === undefined ? `account:${account?.id ?? 'legacy'}` : `share:${props.sharedUser.toLowerCase()}`)
  return <CustomizationContext.Provider value={store.data.customization}><Workspace {...props} cloud store={store} /></CustomizationContext.Provider>
}
function Workspace({ mode, onExit, onCloud, onMode, cloud, store, sharedUser }: WorkspaceProps & { cloud: boolean; store: DataStore }) {
  const shared = sharedUser !== undefined
  const editable = !shared && mode === 'admin'
  const account = useAccount()
  const locale = useLocale()
  const originScope = shared ? null : !cloud ? 'local' : account?.id ? `account:${account.id}` : account ? null : 'cloud:legacy'
  const { commit, error, raw, savedAt, busy = false, ready = true, reload, detailVisibility = FULL_DETAIL, hideSensitive, revealSensitive } = store
  const data = editable ? store.data : withoutPrivateRankings(store.data)
  const [tool, setTool] = useState<'migration' | 'password' | 'viewer' | 'advanced' | 'knowledge' | 'map' | 'news' | 'guide' | 'login' | 'logout' | 'code' | 'unlock' | 'conceal' | null>(null)
  const news = useNewsUpdates(cloud && mode !== 'large', locale)
  const [switching, setSwitching] = useState(false)
  const [switchError, setSwitchError] = useState('')
  const [viewSort, setViewSort] = useState<SortMode | null>(null)
  const preferredSort = editable ? data.sortMode : viewSort ?? data.sortMode
  const sortMode = detailVisibility.hiddenFields.includes('priority') && ['priority', 'custom'].includes(preferredSort) || detailVisibility.hiddenFields.includes('difficulty') && preferredSort === 'difficulty' ? 'serial' : preferredSort
  const [filter, setFilter] = useState<StatusFilter | null>(null)
  const [editor, setEditor] = useState<{ id: string; stage: StageKey } | null>(null)
  const [highlighted, setHighlighted] = useState<string | null>(null)
  const [filterResetToken, setFilterResetToken] = useState(0)
  const [notice, setNotice] = useState<{ id: number; text: string; error: boolean } | null>(null)
  const noticeId = useRef(0)
  const [storageNoticeId, setStorageNoticeId] = useState(0)
  const [importing, setImporting] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const tasks = useMemo(() => tasksFor(data.programs, data.customization), [data.programs, data.customization])
  const target = editor ? data.programs.find(p => p.id === editor.id) : null

  const notify = useCallback((text: string, isError = false) => { setNotice({ id: ++noticeId.current, text, error: isError }) }, [])
  // Keep table handlers stable for unrelated tool/editor/notice state. A new data
  // object or permission mode creates fresh closures; no stale archive is cached.
  const tableActions = useMemo(() => ({
    onPins: async (pinnedIds: string[]) => { if (await commit({ ...data, pinnedIds })) notify('自定义置顶顺序已保存。') },
    onSort: async (sortMode: SortMode) => { if (editable) await commit({ ...data, sortMode }, false, false); else setViewSort(sortMode) },
    onClearFilter: () => setFilter(null),
    onEdit: (id: string, stage: StageKey) => setEditor({ id, stage }),
    onTag: async (id: string, kind: ProgramTagKind, tagId: string) => {
      if (!editable || !await commit(updateProgramTag(data, id, kind, tagId))) return false
      notify('专业标签已更新。')
      return true
    },
  }), [data, commit, editable, notify])

  async function exit(toDetail = false) {
    if (busy || switching) return
    setSwitching(true); setSwitchError('')
    try { if (cloud && mode !== 'large') await cloudRequest(shared ? 'share-logout' : toDetail ? 'switch-to-detail' : editable ? 'logout' : 'detail-logout', 'POST', {}, shared ? { publicUser: sharedUser! } : {}); if (!cloud) { if (toDetail) grantLocalDetail(); else revokeLocalDetail() } if (toDetail && !shared) onMode('detail'); else onExit() }
    catch (failure) { const message = failure instanceof Error ? failure.message : '登出失败，请重试。'; setSwitchError(message); notify(message, true) }
    finally { setSwitching(false) }
  }

  async function importFile(file: File) {
    if (!editable) return
    setImporting(true)
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('备份文件不能超过 5 MB。')
      let parsed: unknown
      try { parsed = JSON.parse((await file.text()).replace(/^\uFEFF/, '')) }
      catch { throw new Error('不是有效的 JSON 文件，原有数据未改变。') }
      const next = parseBackup(parsed)
      if (cloud && exceedsAccountCapacity(next, account?.plan)) throw new Error(CAPACITY_ERROR)
      if (!window.confirm(tr(`备份已校验：${next.programs.length} 个专业。导入将完整覆盖当前专业、标签配置、进度、全局任务和排序偏好，确定继续？建议先导出当前进度。`))) return
      if (await commit(next, true)) { setFilter(null); setEditor(null); setHighlighted(null); notify(`备份已完整恢复，${next.programs.length} 个专业的数据已更新。`) }
    } catch (failure) { notify(failure instanceof Error ? failure.message : '导入失败，原有数据未改变。', true) }
    finally { setImporting(false); if (fileInput.current) fileInput.current.value = '' }
  }

  function openTask(id: string, stage: StageKey) {
    setFilterResetToken(value => value + 1)
    if (filter) { setFilter(null); notify('已清除表格筛选，定位到所选任务。') }
    setHighlighted(id)
    setEditor({ id, stage })
    requestAnimationFrame(() => document.getElementById(`cell-${id}-${stage}`)?.scrollIntoView({ block: 'nearest', inline: 'center' }))
  }

  async function saveProgress(progress: Progress) {
    if (!editable || !editor) return false
    if (!await commit(updateProgress(data, editor.id, editor.stage, progress))) return false
    notify(`已保存，${tr(cloud ? '云端共享存档' : '本地存档')}、日历与汇总已同步更新。`)
    return true
  }

  function openMap() {
    void loadSailingMap().then(module => module.prepareSailingOrigin(originScope)).catch(() => { /* The deferred map exposes loading failures. */ })
    setTool('map')
  }

  if (!ready) return <Localized><main className="mode-page"><section className="panel loading-panel"><h1>{error ? '云端数据尚不可用' : '正在读取云端存档…'}</h1>{error && <p className="form-error" role="alert">{error}</p>}<div className="login-actions"><button className="button" onClick={() => void exit()}>返回模式选择</button><button className="button primary" onClick={() => void reload?.()}>重新读取云端</button></div></section></main></Localized>
  if (mode === 'large') return <OfferView data={data} onExit={() => void exit()} error={error} cloud={cloud} />

  return <DetailVisibilityContext.Provider value={detailVisibility}><Localized><div className={`app-shell${finalProgram(data) ? ' has-final-program' : ''}`}>
    {finalProgram(data) && <Celebration key={data.finalDecision!.selectedId} automatic />}
    <header className="app-header"><div className="brand"><div className="brand-mark"><Icon name="plane" size={25} /></div><div><div className="brand-eyebrow">FLAMESCION <span>· 申请工作台</span></div><h1>留学申请规划</h1></div></div>
      <div className="header-actions"><span className={`local-status ${error ? 'has-error' : ''}`}><Icon name="shield" size={15} />{editable ? '管理员模式' : '详细模式 · 只读'} · {busy ? '正在保存到云端…' : error ? '保存需要处理' : savedAt ? `已保存于 ${savedAt.toLocaleTimeString(currentLocale(), { hour12: false })}` : cloud ? '云端共享存档' : '本地存档'}</span><div className="backup-actions">
        {error && <button className="button small danger-quiet" onClick={() => setStorageNoticeId(value => value + 1)}>保存需要处理</button>}
        {!detailVisibility.restricted && <button className="button small" onClick={() => { download(JSON.stringify(data, null, 2), `Flamescion-申请备份-${localDate()}.json`); notify('备份已导出，请妥善保存 JSON 文件。') }}><Icon name="download" size={15} />导出备份</button>}
        {!editable && detailVisibility.restricted && <button className="button small primary" onClick={() => setTool('unlock')}>查看敏感信息</button>}
        {!editable && !detailVisibility.restricted && <button className="button small" disabled={switching} onClick={() => { setSwitchError(''); setTool('conceal') }}>关闭敏感信息</button>}
        {editable ? <><button className="button small" disabled={importing || busy} onClick={() => fileInput.current?.click()}><Icon name="upload" size={15} />{importing ? '正在校验…' : '导入备份'}</button><button className="button small danger-quiet" disabled={busy} onClick={async () => { if (window.confirm(tr(`确定清空${cloud ? '云端共享' : '全部'}申请进度和 6 个全局任务吗？此操作无法撤销，建议先导出备份。${data.programs.length} 个专业、原始指标和自定义置顶将保留。`)) && await commit(clearApplicationProgress(data), true)) { setFilter(null); setHighlighted(null); setEditor(null); notify(`全部进度已清空，${data.programs.length} 个专业及其基础指标已保留。`) } }}><Icon name="trash" size={15} />清空进度</button>{!account && <button className="button small" disabled={busy} onClick={() => setTool(cloud ? 'password' : 'migration')}>{cloud ? '修改云端密码' : '迁移到云端'}</button>}{!account?.experience && <button className="button small" disabled={busy} onClick={() => setTool('viewer')}>设置查看密码</button>}</> : !shared && <button className="button small" disabled={switching} onClick={() => setTool('login')}>进入管理员模式</button>}
        <button className="button small" disabled={busy || switching} onClick={() => { if (editable) { setSwitchError(''); setTool('logout') } else void exit() }}>{editable ? '管理员登出' : '返回模式选择'}</button>
      </div></div>
      {editable && <input ref={fileInput} type="file" accept=".json,application/json" hidden aria-label="选择备份 JSON 文件" onChange={event => { const file = event.target.files?.[0]; if (file) void importFile(file) }} />}
    </header>
    <div className="advanced-toolbar">{editable && <><button className="button small" disabled={busy} onClick={() => setTool('guide')}>管理员使用说明</button><button className="button small primary" disabled={busy} onClick={() => setTool('advanced')}>管理院校、标签与档位</button></>}<button className="button small" disabled={busy} onClick={() => setTool('knowledge')}>院校知识库</button><button className="button small" disabled={busy} onClick={openMap}>启航地图</button><button className="button small news-button" disabled={busy} onClick={() => setTool('news')}>最新动向{news.unread && <span className="news-dot" role="img" aria-label="有新动向" />}</button>{editable && cloud && account?.role === 'user' && <>{!account.experience && <button className="button small" disabled={busy} onClick={() => setTool('code')}>动态验证码</button>}{!data.programs.length && <button className="button small primary" disabled={busy} onClick={() => setTool('advanced')}>添加第一个院校 / 专业</button>}</>}</div>
    <main>
      {!editable && detailVisibility.restricted && <p className="readonly-caption">当前为公开只读内容，部分信息由管理员隐藏。输入查看密码可显示完整内容。</p>}
      <div className="page-intro"><p>把复杂的申请，变成清晰的下一步。</p><span><i className="live-dot" />{data.programs.length} 个目标专业 · {cloud ? '云端共享管理' : '全程本地管理'}</span></div>
      <p className="latest-update">信息最新修改时间：<time dateTime={data.updatedAt ?? undefined}>{formatUpdatedAt(data.updatedAt, currentLocale())}</time></p>
      {error && <PopupNotice key={`${error}-${storageNoticeId}`} className="storage-error" text={error}>{raw !== null && editable && <button className="button" onClick={() => download(raw, `Flamescion-原始存档-${localDate()}.json`)}>导出原始存档</button>}{cloud && reload && <button className="button" disabled={busy} onClick={async () => { if (window.confirm(tr('载入云端最新数据会关闭当前编辑并丢弃未保存草稿，确定继续？请先复制需要保留的内容。'))) { setEditor(null); setFilter(null); await reload() } }}>载入云端最新数据</button>}</PopupNotice>}
       <div className="top-grid"><Overview key={JSON.stringify(detailVisibility)} data={data} tasks={tasks} readOnly={!editable} disabled={busy} onOpen={openTask} onSave={next => editable && commit(next)} /><TaskCalendar tasks={tasks} programs={data.programs} schools={data.schools} onOpen={openTask} readOnly={!editable} /></div>
       <WaitingPanel data={data} readOnly={!editable} disabled={busy} onRefresh={reload} onSave={(next, businessChange = true) => commit(next, false, businessChange)} />
      <StageSummary data={data} filter={filter} readOnly={!editable} disabled={busy} onPreparation={async preparation => { if (!editable) return false; return await commit(updatePreparation(data, preparation)) }} onFilter={value => { setFilter(value); setFilterResetToken(v => v + 1); document.getElementById('programs')?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }} />
       <ProgramTable key={JSON.stringify(detailVisibility)} schools={data.schools} filterResetToken={filterResetToken} programs={data.programs} sortMode={sortMode} pinnedIds={data.pinnedIds} readOnly={!editable} disabled={busy} filter={filter} highlighted={highlighted} {...tableActions} />
       <div className="supporting-grid" key={`summaries-${JSON.stringify(detailVisibility)}`}><RecommendationBoard data={data} readOnly={!editable} disabled={busy} onSave={next => commit(next)} /><ExpenseSummary programs={data.programs} settlement={data.expenseSettlement} /></div>
      <GlobalTasks data={data} readOnly={!editable} onToggle={async (key, value) => { if (await commit({ ...data, globals: { ...data.globals, [key]: value } })) notify('入学准备清单已更新。') }} />
    </main>
    <footer className="app-footer"><span><Icon name="shield" size={15} />{cloud ? '只有管理员可修改数据或访问设置。' : '你的进度、备注和金额只保存在此浏览器，不上传服务器。'}</span><span>{cloud ? '约每 30 秒检查更新；离线不会自动保存。' : '记得定期导出备份，为每一步留一份底。'}</span></footer>
    {editable && <RevokeFinalProgram data={data} disabled={busy} onSave={next => commit(next)} />}
    {notice && <PopupNotice key={notice.id} text={notice.text} error={notice.error} onClose={() => setNotice(null)} />}
    {editor && target && <ProgressEditor key={`${editor.id}-${editor.stage}-${editable ? '' : JSON.stringify(target.stages[editor.stage])}`} program={target} stage={editor.stage} plannedCurrency={destinationFor(data.schools?.find(s => s.name === target.school)?.country)?.currency} readOnly={!editable} onClose={() => setEditor(null)} onSave={saveProgress} />}
    {tool === 'migration' && !cloud && <CloudMigration onClose={() => setTool(null)} onComplete={onCloud} />}
    {tool === 'password' && cloud && <CloudPassword onClose={() => setTool(null)} onChanged={() => { setTool(null); void reload?.(); notify('云端管理员密码已修改，其他设备的旧会话已失效。') }} />}
    {tool === 'viewer' && editable && <ViewerPassword cloud={cloud} onClose={() => setTool(null)} onChanged={async () => { await reload?.(); window.dispatchEvent(new Event('flamescion-security-changed')); setTool(null); notify('查看密码或访问设置已保存，管理员密码与申请数据不变。') }} />}
     {tool === 'advanced' && editable && <AdvancedAdmin data={data} disabled={busy} onClose={() => setTool(null)} onSave={async (next, businessChange = true) => { const ok = await commit(next, false, businessChange); if (ok) { setFilter(null); setEditor(null); setHighlighted(null); notify('院校、标签与档位配置已保存。') } return ok }} />}
    {tool === 'knowledge' && <UniversityKnowledge cloud={cloud} onClose={() => setTool(null)} />}
    {tool === 'map' && <SailingMap key={originScope ?? 'unremembered'} data={data} originScope={originScope} onClose={() => setTool(null)} />}
    {tool === 'news' && <LatestNews cloud={cloud} canSubmit={!shared && account?.role === 'user' && !account.experience} onClose={() => setTool(null)} onRead={news.markSeen} />}
    {tool === 'guide' && editable && <AdminGuide onClose={() => setTool(null)} />}
    {tool === 'code' && editable && cloud && account?.role === 'user' && <UserCode onClose={() => setTool(null)} />}
    {tool === 'login' && !editable && !shared && <AdminLogin cloud={cloud} onClose={() => setTool(null)} onSuccess={() => onMode('admin')} />}
    {tool === 'unlock' && !editable && <DetailUnlock cloud={cloud} sharedUser={sharedUser} onClose={() => setTool(null)} onUnlocked={async () => { setEditor(null); await revealSensitive?.(); setTool(null); setViewSort(null) }} />}
    {tool === 'conceal' && !editable && <Modal title="关闭敏感信息" onClose={() => { if (!switching) setTool(null) }}><p>确认关闭敏感信息？将隐藏管理员勾选的院校、专业、难度、优先度、费用金额、备注及前期材料与考试，保留未勾选的只读内容；不修改原文或保护设置，已下载的副本无法收回。</p>{switchError && <p className="form-error" role="alert">{switchError}</p>}<div className="login-actions"><button className="button" disabled={switching} onClick={() => setTool(null)}>取消</button><button className="button primary" disabled={switching} onClick={async () => { setSwitching(true); setEditor(null); setViewSort(null); setFilter(null); setHighlighted(null); setNotice(null); try { await hideSensitive?.(); setTool(null) } catch (failure) { setSwitchError(failure instanceof Error ? failure.message : '云端读取失败。') } finally { setSwitching(false) } }}>确认关闭</button></div></Modal>}
    {tool === 'logout' && editable && <Modal title="管理员登出" onClose={() => { if (!switching) setTool(null) }}><p className="information-intro">退出管理权限后，可返回主页或免密进入详细模式。</p>{switchError && <p className="form-error" role="alert">{switchError}</p>}<div className="login-actions"><button className="button" disabled={switching} onClick={() => setTool(null)}>取消</button><button className="button" disabled={switching} onClick={() => void exit()}>返回主页</button><button className="button primary" disabled={switching} onClick={() => void exit(true)}>进入详细模式</button></div></Modal>}
  </div></Localized></DetailVisibilityContext.Provider>
}
