import { informationMessages } from './information'
import { accessMessages } from './access'
import { accountMessages } from './accounts'
import { phase15Messages } from './phase15'
import { materialMessages } from './materials'
import { manualMessages } from './manual'
import { phase19Messages } from './phase19'
import { phase20Messages } from './phase20'
import { phase21Messages } from './phase21'
import { phase22Messages } from './phase22'
import { phase23Messages } from './phase23'
import { phase24Messages } from './phase24'
import { phase25Messages } from './phase25'
import { phase26Messages } from './phase26'
import { phase27Messages } from './phase27'
import { phase28Messages } from './phase28'
import { phase29Messages } from './phase29'
import { phase30Messages } from './phase30'
import { phase31Messages } from './phase31'
import { phase32Messages } from './phase32'
import { phase33Messages } from './phase33'
import { phase36Messages } from './phase36'
import { phase37Messages } from './phase37'
import { phase38Messages } from './phase38'
import { phase39Messages } from './phase39'
import { phase40Messages } from './phase40'
import { phase43Messages } from './phase43'
import { phase42Messages } from './phase42'
import { phase41Messages } from './phase41'
import { historicalStageMessages } from './historicalStage'

// UI-only catalog. Stable data values and user text are never translated on save.
// Columns: Simplified Chinese (aliases separated by ~), English, Japanese, German.
const rows = `
留学申请规划|Study Application Planner|留学出願プランナー|Studienbewerbungsplaner
· 申请工作台|· Application workspace|· 出願ワークスペース|· Bewerbungsübersicht
一段新的旅程，从这里开始|Your next journey starts here|新しい旅はここから|Hier beginnt deine nächste Reise
选择查看模式|Choose a mode|表示モードを選択|Modus auswählen
按你需要的方式，查看每一份申请的进展。|Track every application, your way.|自分に合った方法で出願状況を確認。|Verfolge jede Bewerbung auf deine Weise.
详细模式|Detailed view|詳細モード|Detailansicht
录取模式|Admission view|合格モード|Zulassungsansicht
管理员模式|Administrator mode|管理者モード|Administratormodus
详细模式 · 只读|Detailed view · Read only|詳細モード · 読み取り専用|Detailansicht · Nur lesen
独立查看密码 · 完整只读工作台~独立查看密码 · 完整只读进度|Separate viewer password · Full read-only access|専用閲覧パスワード · 全情報の閲覧|Eigenes Lesepasswort · Vollständige Leseansicht
仅 Offer 院校、专业及修改时间~公开只读 · Offer 名称与时间|Offers, programs and dates only|合格した大学・専攻・日付のみ|Nur Zusagen, Studiengänge und Daten
仅需密码 · 可编辑全部进度|Password only · Edit all progress|パスワードのみ · 全進捗を編集|Nur Passwort · Alle Fortschritte bearbeiten
仅需密码 · 云端编辑与同步|Password only · Cloud editing and sync|パスワードのみ · クラウド編集・同期|Nur Passwort · Cloud bearbeiten und synchronisieren
返回模式选择|Back to mode selection|モード選択に戻る|Zur Modusauswahl
管理员登录|Administrator sign-in|管理者ログイン|Administrator anmelden
云端管理员登录|Cloud administrator sign-in|クラウド管理者ログイン|Cloud-Administrator anmelden
详细模式登录|Viewer sign-in|閲覧者ログイン|Lesezugang anmelden
首次使用 · 设置管理员密码|First use · Set administrator password|初回利用 · 管理者パスワード設定|Erststart · Administratorpasswort festlegen
管理员密码|Administrator password|管理者パスワード|Administratorpasswort
查看密码|Viewer password|閲覧パスワード|Lesepasswort
确认密码|Confirm password|パスワード確認|Passwort bestätigen
新密码|New password|新しいパスワード|Neues Passwort
原密码|Current password|現在のパスワード|Aktuelles Passwort
确认新密码|Confirm new password|新しいパスワード確認|Neues Passwort bestätigen
新查看密码|New viewer password|新しい閲覧パスワード|Neues Lesepasswort
确认查看密码|Confirm viewer password|閲覧パスワード確認|Lesepasswort bestätigen
请自行设置密码，无需用户名。密码仅用于此浏览器的本地编辑锁。|Choose a password; no username is required. This is a local editing lock, not server authentication.|ユーザー名は不要です。パスワードはこのブラウザーの編集ロック専用です。|Wähle ein Passwort ohne Benutzernamen. Es schützt nur die lokale Bearbeitung, nicht den Serverzugang.
输入管理员密码即可编辑，无需用户名。|Enter the administrator password to edit. No username needed.|編集には管理者パスワードを入力してください。ユーザー名は不要です。|Zum Bearbeiten das Administratorpasswort eingeben. Kein Benutzername nötig.
请输入管理员设置的独立查看密码，只能查看，不能编辑。~使用独立查看密码，只能读取详细信息，不授予编辑权限。|Enter the separate viewer password set by the administrator. Read-only access.|管理者が設定した閲覧専用パスワードを入力してください。編集はできません。|Gib das separate Lesepasswort des Administrators ein. Nur Lesezugriff.
设置并进入|Set password and enter|設定して開始|Festlegen und öffnen
登录|Sign in|ログイン|Anmelden
正在验证…|Verifying…|確認中…|Wird geprüft…
正在连接云端…|Connecting to cloud…|クラウド接続中…|Cloud-Verbindung wird hergestellt…
所有设备，共享同一份进展|One shared plan across your devices|すべての端末で同じ進捗を共有|Ein gemeinsamer Plan auf allen Geräten
云端共享存档 · 管理员密码由服务器验证|Shared cloud data · Server-verified administrator password|クラウド共有データ · 管理者パスワードはサーバーで検証|Gemeinsame Cloud-Daten · Serverseitige Passwortprüfung
当前：离线本地存档（原数据保留）|Current: offline local copy (original data retained)|現在：オフラインのローカルデータ（元データ保持）|Aktuell: lokale Offline-Kopie (Originaldaten bleiben erhalten)
当前：云端共享存档|Current: shared cloud data|現在：クラウド共有データ|Aktuell: gemeinsame Cloud-Daten
使用云端共享存档|Use shared cloud data|クラウド共有データを使用|Cloud-Daten verwenden
返回离线本地存档|Return to offline local copy|ローカルデータに戻る|Zur lokalen Offline-Kopie
重新连接|Reconnect|再接続|Erneut verbinden
首次迁移请先进入本地管理员，点击「迁移到云端」，可保留原进度和密码。|For the first migration, sign in locally and choose “Migrate to cloud” to retain your progress and password.|初回移行はローカル管理者として「クラウドに移行」を選ぶと進捗とパスワードを保持できます。|Zur ersten Migration lokal anmelden und „In die Cloud migrieren“ wählen. Fortschritte und Passwort bleiben erhalten.
数据只保存在当前浏览器，三个模式共用一份存档；本地密码非服务器安全认证。|Data stays in this browser. All modes share one copy; the local password is not server authentication.|データはこのブラウザーに保存されます。全モードで共用し、ローカルパスワードはサーバー認証ではありません。|Daten bleiben in diesem Browser. Alle Modi nutzen dieselbe Kopie; das lokale Passwort ist keine Serverauthentifizierung.
详细模式由独立密码保护，录取模式仅公开 Offer 名称、录取日期和修改时间。只有管理员可修改数据或设置查看密码。~详细数据由查看密码保护，只有管理员可修改；录取模式公开 Offer 名称与录取日期。|Details require a viewer password. The public admission view shows only Offer names and dates. Only administrators may edit.|詳細は閲覧パスワードで保護。公開合格モードは合格名・日付のみ表示し、編集は管理者限定です。|Details sind passwortgeschützt. Die öffentliche Zulassungsansicht zeigt nur Zusagen und Daten. Nur Administratoren dürfen bearbeiten.
站点所有者 · 首次云端初始化|Site owner · First cloud setup|サイト所有者 · 初回クラウド設定|Website-Eigentümer · Cloud-Ersteinrichtung
站点初始化令牌|Site setup token|サイト初期設定トークン|Einrichtungstoken der Website
初始化空白云端|Initialize an empty cloud store|空のクラウドを初期化|Leeren Cloud-Speicher einrichten
需要所有者初始化令牌；已有本地存档建议从本机迁移。详细查看密码由管理员另外设置。|An owner setup token is required. Migrate existing local data instead; set a separate viewer password later.|所有者トークンが必要です。既存ローカルデータは移行し、閲覧パスワードは別途設定してください。|Ein Eigentümer-Token ist erforderlich. Vorhandene lokale Daten migrieren; Lesepasswort separat festlegen.
使用云端管理员密码，无需用户名。清空浏览器存储不能重置此密码。|Use the cloud administrator password, without a username. Clearing browser storage will not reset it.|ユーザー名は不要です。ブラウザーデータを消してもクラウド管理者パスワードはリセットされません。|Cloud-Administratorpasswort verwenden. Das Löschen des Browserspeichers setzt es nicht zurück.
云端尚未初始化。有本机旧进度？请先从原地址的本地管理员「迁移到云端」，可保留原密码与数据。仅空白新站点才在此初始化。|Cloud not initialized. Migrate existing data from the original local administrator view. Initialize here only for an empty new site.|クラウドは未初期化です。既存データは元のローカル管理者画面から移行してください。ここでの初期化は新規サイト専用です。|Cloud noch nicht eingerichtet. Bestehende Daten aus der ursprünglichen lokalen Adminansicht migrieren. Hier nur neue leere Websites einrichten.
我确认数据上云，录取模式会公开 Offer 名称与录取日期；详细信息需要独立查看密码。|I agree to cloud storage and public Offer names and dates; details require a separate viewer password.|クラウド保存と合格名・日付の公開に同意します。詳細には専用閲覧パスワードが必要です。|Ich stimme Cloud-Speicherung und öffentlichen Zusagenamen und Daten zu; Details benötigen ein Lesepasswort.
首次迁移到云端|First cloud migration|初回クラウド移行|Erste Cloud-Migration
迁移到云端|Migrate to cloud|クラウドに移行|In die Cloud migrieren
目标：|Destination: |移行先：|Ziel: 
上传全部专业进度、备注、金额、全局任务、排序、置顶、修改时间及当前密码派生值；原管理员密码不变。不会删除本地原存档。|Upload all application data, settings and password hashes. Your password and original local copy are retained.|全出願データ・設定・パスワードの派生値を送信します。元のパスワードとローカルデータは保持されます。|Alle Bewerbungsdaten, Einstellungen und Passwort-Hashes hochladen. Passwort und lokale Originalkopie bleiben erhalten.
仅用于云端首次初始化。云端已有数据时会拒绝；此时请登录云端管理员，导入本地导出的申请 JSON，不能用初始化覆盖。|First setup only. An existing cloud store cannot be overwritten; sign in and explicitly import a JSON backup instead.|初回設定専用です。既存クラウドは上書きできません。管理者ログイン後にJSONを明示的にインポートしてください。|Nur für die Ersteinrichtung. Bestehende Cloud-Daten nicht überschreiben; stattdessen anmelden und JSON-Backup importieren.
我同意上传数据；录取模式会公开 Offer 名称及录取日期，详细信息由独立查看密码保护。已设置的本地查看密码会一同迁移。|I agree to upload data and publish Offer names and dates. Details remain protected; an existing viewer password will migrate too.|データ送信と合格名・日付の公開に同意します。詳細は保護され、既存の閲覧パスワードも移行されます。|Ich stimme dem Upload und öffentlichen Zusagenamen und Daten zu. Details bleiben geschützt; das Lesepasswort wird mitgenommen.
上传现有数据和密码|Upload existing data and password|既存データとパスワードを送信|Vorhandene Daten und Passwort hochladen
正在迁移…|Migrating…|移行中…|Migration läuft…
修改云端密码~修改云端管理员密码|Change cloud administrator password|クラウド管理者パスワード変更|Cloud-Administratorpasswort ändern
本机云端模式与公网共用此密码。成功后，其他设备的旧会话立即失效；离线副本的本地锁不受影响。|This password is shared by all cloud clients. Other administrator sessions will expire; the offline lock is unchanged.|全クラウド端末で共用するパスワードです。変更後、他の管理者セッションは失効し、ローカルロックは変わりません。|Dieses Passwort gilt für alle Cloud-Geräte. Andere Adminsitzungen enden; die Offline-Sperre bleibt unverändert.
确认修改密码|Confirm password change|パスワード変更を確定|Passwortänderung bestätigen
正在修改…|Changing…|変更中…|Wird geändert…
设置查看密码~设置详细模式查看密码|Set viewer password|閲覧パスワード設定|Lesepasswort festlegen
查看密码独立于管理员密码，只授权只读查看。设置或修改后，旧查看密码及其会话失效；申请数据和管理员密码不变。|The viewer password grants read-only access. Changing it expires old viewer sessions, without changing application data or the administrator password.|閲覧パスワードは読み取り専用です。変更すると旧閲覧セッションは失効しますが、データと管理者パスワードは変わりません。|Das Lesepasswort erlaubt nur Lesen. Änderungen beenden alte Lesesitzungen; Bewerbungsdaten und Adminpasswort bleiben unverändert.
保存查看密码|Save viewer password|閲覧パスワードを保存|Lesepasswort speichern
云端共享存档|Shared cloud data|クラウド共有データ|Gemeinsame Cloud-Daten
本地存档|Local data|ローカルデータ|Lokale Daten
正在读取云端存档…|Loading cloud data…|クラウドデータ読込中…|Cloud-Daten werden geladen…
重新读取云端|Reload cloud data|クラウドデータを再読込|Cloud-Daten erneut laden
云端共享~· 云端共享|· Shared cloud|· クラウド共有|· Cloud geteilt
全部|all |すべての|alle 
正在保存到云端…~正在保存…|Saving…|保存中…|Wird gespeichert…
保存需要处理|Storage needs attention|保存に対応が必要です|Speicherproblem beheben
已保存于 {0}|Saved at {0}|{0} に保存|Gespeichert um {0}
导出备份|Export backup|バックアップ出力|Backup exportieren
导入备份|Import backup|バックアップ読込|Backup importieren
正在校验…|Validating…|検証中…|Wird validiert…
清空进度|Clear progress|進捗をすべて消去|Fortschritte löschen
管理员登出|Sign out administrator|管理者ログアウト|Administrator abmelden
选择备份 JSON 文件|Choose a JSON backup|JSONバックアップを選択|JSON-Backup auswählen
把复杂的申请，变成清晰的下一步。|Turn complex applications into clear next steps.|複雑な出願を、明確な次の一歩に。|Komplexe Bewerbungen, klare nächste Schritte.
个目标专业 ·|target programs ·|件の志望専攻 ·|Zielstudiengänge ·
云端共享管理|Shared cloud workspace|クラウド共有管理|Gemeinsame Cloud-Verwaltung
全程本地管理|Managed locally|ローカル管理|Lokale Verwaltung
信息最新修改时间：|Last updated: |最終更新：|Zuletzt geändert: 
专业最新修改：|Program updated: |専攻の最終更新：|Studiengang aktualisiert: 
尚无修改记录|No modification recorded|更新記録なし|Noch keine Änderung erfasst
请先处理|Please resolve |次の問題を解決：|Bitte beheben: 
云端同步|cloud sync|クラウド同期|Cloud-Synchronisierung
本地存储|local storage|ローカル保存|Lokaler Speicher
问题| issue|の問題| – Problem
导出原始存档|Export original raw data|元データを出力|Original-Rohdaten exportieren
载入云端最新数据|Load latest cloud data|最新クラウドデータを読込|Neueste Cloud-Daten laden
你的进度、备注和金额只保存在此浏览器，不上传服务器。|Progress, notes and amounts stay in this browser, not on a server.|進捗・メモ・金額はこのブラウザー内のみに保存されます。|Fortschritte, Notizen und Beträge bleiben in diesem Browser, nicht auf einem Server.
约每 30 秒检查更新；离线不会自动保存。|Updates checked about every 30 seconds. No automatic offline saving.|約30秒ごとに更新を確認。オフラインでは自動保存されません。|Aktualisierung etwa alle 30 Sekunden. Kein automatisches Offline-Speichern.
记得定期导出备份，为每一步留一份底。|Export backups regularly to keep your progress safe.|定期的にバックアップを出力しましょう。|Regelmäßig Backups exportieren, um Fortschritte zu sichern.
关闭提示|Dismiss message|通知を閉じる|Meldung schließen
关闭弹窗|Close dialog|ダイアログを閉じる|Dialog schließen
取消|Cancel|キャンセル|Abbrechen
关闭|Close|閉じる|Schließen
保存|Save|保存|Speichern
清除|Clear|消去|Leeren
查看|View|表示|Ansehen
事件|Edit|編集|Bearbeiten
未设置|Not set|未設定|Nicht festgelegt
点击设置|Click to set|クリックして設定|Zum Festlegen klicken
未设置日期|No date set|日付未設定|Kein Datum festgelegt
计划日期~计划日期：|Planned date: |予定日：|Geplantes Datum: 
录取日期~录取日期：|Offer date: |合格日：|Zusagedatum: 
录取日期未设置|Offer date not set|合格日未設定|Zusagedatum nicht festgelegt
选填|Optional|任意|Optional
备注|Notes|メモ|Notizen
记录材料要求、提醒事项或下一步…|Requirements, reminders or next steps…|書類要件、注意事項、次の手順…|Anforderungen, Erinnerungen oder nächste Schritte…
进度档位|Progress level|進捗段階|Fortschrittsstufe
当前：未设置|Current: not set|現在：未設定|Aktuell: nicht festgelegt
暂不设置状态|Leave status unset|状態を未設定にする|Status offen lassen
部分提交缺少|Missing recommendations|未提出の推薦状|Fehlende Empfehlungen
实习|Internship|インターン|Praktikum
校内|University|学内|Hochschule
只修改当前专业的此环节，不会自动填写其他进度。|Changes affect only this stage of this program; other stages are never filled automatically.|この専攻のこの段階だけを変更します。他の進捗は自動入力されません。|Nur diese Phase dieses Studiengangs wird geändert. Andere Phasen werden nicht automatisch ergänzt.
设置日期后，未结束的任务会计入任务日历。|Unfinished tasks with a date appear in the calendar.|日付を設定した未完了タスクはカレンダーに表示されます。|Unabgeschlossene Aufgaben mit Datum erscheinen im Kalender.
Offer 实际录取日期，将显示在录取模式；不替代任务计划日期。|The actual Offer date appears in admission view. It is separate from the planned task date.|実際の合格日を合格モードに表示します。タスク予定日とは別です。|Das tatsächliche Zusagedatum erscheint in der Zulassungsansicht und ist vom Aufgabentermin getrennt.
详细模式 · 只读，修改请返回并选择管理员模式。|Read only. Return and choose administrator mode to edit.|読み取り専用。編集するには管理者モードに戻ってください。|Nur Lesen. Zum Bearbeiten in den Administratormodus wechseln.
金额记录|Amounts|金額記録|Beträge
计划金额|Planned amount|予定金額|Geplanter Betrag
实际金额|Actual amount|実際の金額|Tatsächlicher Betrag
未填写|Not entered|未入力|Nicht eingetragen
币种| currency|通貨| Währung
{0}币种|{0} currency|{0}の通貨|{0} Währung
当日实际人民币时价|Actual CNY exchange rate for the day|当日の実際の人民元レート|Tatsächlicher CNY-Tageswechselkurs
手动填写|Enter manually|手入力|Manuell eingeben
填写每 1|Enter CNY per 1|1単位当たりの|CNY je 1
对应的人民币金额，不获取在线汇率。|. No online exchange rates are fetched.|に対応する人民元額を入力。オンラインレートは取得しません。| eingeben. Keine Online-Wechselkurse.
实际人民币参考金额|Actual CNY reference amount|実際の人民元参考額|Tatsächlicher CNY-Referenzbetrag
实际付款后再记录实际金额；计划和实际的币种相互独立。|Enter the actual amount after payment. Planned and actual currencies are independent.|支払い後に実際の金額を入力してください。予定と実際の通貨は独立しています。|Tatsächlichen Betrag nach der Zahlung erfassen. Geplante und tatsächliche Währungen sind unabhängig.
未填写汇率，暂不计算人民币参考金额。|No exchange rate entered; CNY reference not calculated.|レート未入力のため人民元参考額は計算しません。|Ohne Wechselkurs wird kein CNY-Referenzbetrag berechnet.
CNY 人民币|CNY Chinese yuan|CNY 人民元|CNY Chinesischer Yuan
HKD 港币|HKD Hong Kong dollar|HKD 香港ドル|HKD Hongkong-Dollar
SGD 新加坡元|SGD Singapore dollar|SGD シンガポールドル|SGD Singapur-Dollar
GBP 英镑|GBP Pound sterling|GBP 英ポンド|GBP Pfund Sterling
USD 美元|USD US dollar|USD 米ドル|USD US-Dollar
申请总览|Application overview|出願概要|Bewerbungsübersicht
你的目标，一目了然|Your goals at a glance|目標をひと目で|Deine Ziele auf einen Blick
目标申请专业|Target programs|志望専攻|Zielstudiengänge
个| programs|件| Studiengänge
跨越|Across |対象|An 
所院校，奔赴下一段旅程| universities, ready for your next journey|校の大学、新しい旅へ| Hochschulen, bereit für die nächste Reise
PS 已完成|PS completed|PS完了|PS abgeschlossen
份文书| statements|件の志望理由書| Motivationsschreiben
网申已递交|Applications submitted|出願提出済み|Bewerbungen eingereicht
个申请| applications|件の出願| Bewerbungen
已获得 Offer|Offers received|合格獲得|Zusagen erhalten
个好消息| offers|件の合格| Zusagen
待办任务|Pending tasks|未完了タスク|Offene Aufgaben
项已安排| scheduled|件の予定| geplant
网申递交情况|Application submissions|オンライン出願の提出状況|Eingereichte Bewerbungen
不必一步到位，每一次推进都值得记录。|Every step forward is worth recording.|一歩ずつ、進歩を記録しましょう。|Jeder Fortschritt zählt.
任务日历|Task calendar|タスクカレンダー|Aufgabenkalender
点击日期查看待办|Choose a date to see pending tasks|日付を選んでタスクを確認|Datum für offene Aufgaben auswählen
上个月|Previous month|前月|Vorheriger Monat
下个月|Next month|翌月|Nächster Monat
回到今天|Today|今日|Heute
一|Mon|月|Mo
二|Tue|火|Di
三|Wed|水|Mi
四|Thu|木|Do
五|Fri|金|Fr
六|Sat|土|Sa
日|Sun|日|So
{0}，{1} 个待办任务|{0}, {1} pending tasks|{0}、未完了タスク{1}件|{0}, {1} offene Aufgaben
数字 = 当天未完成任务数|Number = unfinished tasks on that day|数字＝その日の未完了タスク数|Zahl = offene Aufgaben an diesem Tag
已安排 {0} 项待办|{0} scheduled tasks|予定タスク{0}件|{0} geplante Aufgaben
设置计划日期，待办会出现在这里|Set a planned date to see tasks here|予定日を設定するとここに表示されます|Geplantes Datum festlegen, um Aufgaben anzuzeigen
{0} · 待办任务|{0} · Pending tasks|{0} · 未完了タスク|{0} · Offene Aufgaben
共 {0} 项未完成任务，点击可{1}对应进度。|{0} unfinished tasks. Click to {1} their progress.|未完了タスク{0}件。クリックして進捗を{1}。|{0} offene Aufgaben. Zum {1} des Fortschritts anklicken.
这一天没有已安排的未完成任务。|No scheduled unfinished tasks on this day.|この日の予定済み未完了タスクはありません。|Keine geplanten offenen Aufgaben an diesem Tag.
申请前|Before applying|出願前|Vor der Bewerbung
材料筹备|Document preparation|書類準備|Unterlagen vorbereiten
申请中|During application|出願中|Während der Bewerbung
申请与录取跟进|Applications and admission follow-up|出願・合否の確認|Bewerbungen und Zulassung verfolgen
申请后|After applying|出願後|Nach der Bewerbung
入学后置|Enrollment preparation|入学準備|Einschreibung vorbereiten
阶段汇总|Stage summary|段階別集計|Phasenübersicht
申请阶段|Application stages|出願段階|Bewerbungsphasen
入学准备，统一管理|Enrollment preparations in one place|入学準備をまとめて管理|Einschreibung zentral vorbereiten
6 个全局任务，不按专业重复填写，也不受 Offer 状态限制。|Six global tasks, independent of programs and Offers.|6つの共通タスク。専攻や合格状況に関係なく管理できます。|Sechs globale Aufgaben, unabhängig von Studiengängen und Zusagen.
查看全局任务|View global tasks|共通タスクを表示|Globale Aufgaben anzeigen
/ 6 已完成|/ 6 complete|/ 6 完了|/ 6 abgeschlossen
共|Total |合計|Gesamt 
筛选{0}：{1}，{2} 个专业|Filter {0}: {1}, {2} programs|{0}で絞り込み：{1}、{2}専攻|{0} filtern: {1}, {2} Studiengänge
开启下一段旅程|Start your next journey|次の旅を始めよう|Starte deine nächste Reise
申请后 · 入学准备|After applying · Enrollment preparation|出願後 · 入学準備|Nach der Bewerbung · Einschreibung
已完成|Complete|完了|Abgeschlossen
未完成|Incomplete|未完了|Nicht abgeschlossen
{0}进度档位|{0} progress level|{0}の進捗段階|{0} – Fortschrittsstufe
宿舍进度|Housing|宿泊先|Unterkunft
给新的生活找一个落脚点|Find a home for your new chapter|新生活の住まいを探す|Ein Zuhause für den neuen Lebensabschnitt
机票进度|Flights|航空券|Flüge
下一站，即将出发|Your next destination awaits|次の目的地へ出発|Das nächste Ziel wartet
存款进度|Proof of funds|残高証明|Finanzierungsnachweis
准备好你的资金证明|Prepare your proof of funds|資金証明を準備|Finanzierungsnachweis vorbereiten
体检进度|Medical check|健康診断|Gesundheitsuntersuchung
健康开启新的旅程|Start your journey in good health|健康に新しい旅を始める|Gesund in die neue Reise starten
确认最终入学资格|Confirm final enrollment eligibility|最終入学資格を確認|Endgültige Zulassung bestätigen
签证进度|Visa|ビザ|Visum
为远行准备最后一张通行证|Prepare your final travel document|渡航の最後の書類を準備|Das letzte Reisedokument vorbereiten
FLAMESCION · 录取模式|FLAMESCION · Admission view|FLAMESCION · 合格モード|FLAMESCION · Zulassungsansicht
我的 Offer|My Offers|獲得した合格|Meine Zusagen
静待佳音...|Awaiting good news...|うれしい知らせを待っています...|Wir warten auf gute Nachrichten...
每一步，都离目标更近|Every step brings you closer|一歩ずつ目標へ|Mit jedem Schritt näher am Ziel
阶段任务规划|Program task planner|専攻別タスク計画|Aufgabenplanung je Studiengang
查看顺序|Display order|表示順|Anzeigereihenfolge
只读模式 · 点击进度查看完整信息|Read only · Click progress for full details|閲覧専用 · 進捗を選んで詳細表示|Nur Lesen · Fortschritt für Details anklicken
点击任意进度，安排你的下一步|Click a progress cell to plan your next step|進捗を選んで次の一歩を計画|Fortschritt anklicken und nächsten Schritt planen
序号和专业固定 · 表格可横向滚动|Number and program stay fixed · Scroll horizontally|番号と専攻は固定 · 横スクロール可能|Nummer und Studiengang fixiert · Horizontal scrollbar
自定义置顶|Custom pins|固定表示の設定|Eigene Anheftungen
管理员设置的置顶顺序；当前为只读。|Administrator-defined pins; read only.|管理者が設定した固定順（閲覧専用）。|Vom Administrator festgelegte Anheftungen; nur lesen.
在专业名称下点击「置顶」，用上移／下移排列。筛选不会隐藏此完整置顶列表。|Pin a program below its name, then move it up or down. Filters do not hide the full pin list.|専攻名の下で固定し、上下に移動して並べ替え。絞り込みでも全固定リストは保持されます。|Unter dem Studiengang anheften, dann nach oben oder unten verschieben. Filter verbergen die vollständige Liste nicht.
其余专业按优先度 A–E 排列。|Other programs follow priority order.|他の専攻は優先度順に表示。|Weitere Studiengänge folgen nach Priorität.
上移置顶 {0}|Move pinned program {0} up|固定した専攻{0}を上へ|Angehefteten Studiengang {0} nach oben
下移置顶 {0}|Move pinned program {0} down|固定した専攻{0}を下へ|Angehefteten Studiengang {0} nach unten
取消置顶 {0}|Unpin program {0}|専攻{0}の固定解除|Studiengang {0} lösen
上移|Move up|上へ|Nach oben
下移|Move down|下へ|Nach unten
取消置顶|Unpin|固定解除|Lösen
置顶|Pin|固定|Anheften
{0}专业 {1}|{0} program {1}|専攻{1}：{0}|Studiengang {1}: {0}
优先度 {0}|Priority {0}|優先度 {0}|Priorität {0}
尚未置顶专业。|No pinned programs.|固定した専攻はありません。|Keine angehefteten Studiengänge.
正在筛选：|Filtering: |絞り込み中：|Filter: 
清除筛选|Clear filter|絞り込み解除|Filter entfernen
专业阶段任务表，可横向滚动|Program progress table, horizontally scrollable|専攻別進捗表（横スクロール可能）|Horizontal scrollbare Fortschrittstabelle
序号|No.|番号|Nr.
院校 / 专业|University / Program|大学 / 専攻|Hochschule / Studiengang
难度|Difficulty|難易度|Schwierigkeit
优先度|Priority|優先度|Priorität
查看专业详情：{0} {1}|Program details: {0} {1}|専攻詳細：{0} {1}|Studiengangdetails: {0} {1}
置顶 #|Pinned #|固定 #|Angeheftet #
已置顶 #{0} · 取消|Pinned #{0} · Unpin|固定 #{0} · 解除|Angeheftet #{0} · Lösen
↑ 置顶|↑ Pin|↑ 固定|↑ Anheften
录取|Offer |合格 |Zusage 
缺：|Missing: |不足：|Fehlt: 
计划|Planned |予定 |Geplant 
实际|Actual |実際 |Tatsächlich 
暂时没有符合条件的专业|No matching programs|該当する専攻はありません|Keine passenden Studiengänge
显示全部专业|Show all programs|全専攻を表示|Alle Studiengänge anzeigen
难度与优先度沿用 Excel 配色；两者是选校指标，不代表申请进度。|Default indicator colors follow Excel. Difficulty and priority are selection criteria, not application progress.|既定の色はExcel準拠。難易度と優先度は選校指標であり、出願進捗ではありません。|Standardfarben entsprechen Excel. Schwierigkeit und Priorität sind Auswahlkriterien, kein Bewerbungsfortschritt.
当前按最远阶段排序；先比较该阶段档位，再向前比较，同值按序号。已放弃置底，拒信在其后。|Sorted by furthest stage and status, then earlier stages and number. Withdrawals and rejections come last.|最も進んだ段階と状態、以前の段階、番号順で比較。辞退と不合格は末尾に表示。|Nach weitester Phase und Status, früheren Phasen und Nummer sortiert. Verzicht und Ablehnung stehen am Ende.
专业详情|Program details|専攻詳細|Studiengangdetails
默认专业来自 Excel；自定义信息由管理员维护，官网链接未在线核验。|Default programs come from Excel. Custom information is administrator-maintained; links are not verified online.|既定専攻はExcel由来。カスタム情報は管理者が管理し、リンクのオンライン確認は行っていません。|Standardstudiengänge stammen aus Excel. Eigene Angaben werden administrativ gepflegt; Links sind nicht online geprüft.
访问项目官网|Visit official program website|専攻公式サイトを開く|Offizielle Studiengangseite öffnen
按序号|By number|番号順|Nach Nummer
按优先度 A–E|By priority|優先度順|Nach Priorität
按难度|By difficulty|難易度順|Nach Schwierigkeit
按申请进度|By application progress|出願進捗順|Nach Bewerbungsfortschritt
自定义|Custom|カスタム|Benutzerdefiniert
PS进度|Personal statement|志望理由書|Motivationsschreiben
网申进度|Online application|オンライン出願|Onlinebewerbung
报名进度|Application fee|出願料|Bewerbungsgebühr
网推进度|Recommendations|推薦状|Empfehlungen
录取状态|Admission status|合否状況|Zulassungsstatus
Offer决断|Offer decision|合格後の意思決定|Entscheidung zur Zusage
押金进度|Deposit|保証金|Anzahlung
PS未完成|PS incomplete|PS未完了|PS nicht fertig
PS待修改|PS needs revision|PS修正待ち|PS überarbeiten
PS完成|PS complete|PS完了|PS fertig
未开始|Not started|未着手|Nicht begonnen
计划递交|Submission planned|提出予定|Einreichung geplant
已递交|Submitted|提出済み|Eingereicht
已缴费|Fee paid|支払い済み|Gebühr bezahlt
待缴费|Payment pending|支払い待ち|Zahlung offen
不需要·需二次确认|Not required · Confirm again|不要 · 再確認が必要|Nicht erforderlich · Bestätigung nötig
全部提交|All submitted|すべて提出済み|Alles eingereicht
部分提交|Partially submitted|一部提出済み|Teilweise eingereicht
等待中|Waiting|結果待ち|Wartend
补充材料|Additional documents|追加書類|Zusätzliche Unterlagen
笔试|Written test|筆記試験|Schriftlicher Test
面试|Interview|面接|Vorstellungsgespräch
拒信|Rejected|不合格|Abgelehnt
计划决断|Decision planned|判断予定|Entscheidung geplant
已接受|Accepted|受諾済み|Angenommen
已放弃|Declined|辞退済み|Verzichtet
未缴纳|Not paid|未払い|Nicht bezahlt
计划缴纳|Payment planned|支払い予定|Zahlung geplant
已缴纳|Paid|支払い済み|Bezahlt
高级管理员模式|Advanced administrator mode|高度な管理者モード|Erweiterter Administratormodus
退出高级管理员模式|Exit advanced administrator mode|高度な管理者モードを終了|Erweiterten Administratormodus verlassen
高级管理员配置|Advanced administrator settings|高度な管理者設定|Erweiterte Administratoreinstellungen
管理院校、标签与档位|Manage programs, tags and levels|大学・タグ・段階を管理|Studiengänge, Tags und Stufen verwalten
难度 / 优先度标签|Difficulty / Priority tags|難易度 / 優先度タグ|Schwierigkeits- / Prioritätstags
进度档位与颜色|Progress levels and colors|進捗段階と色|Fortschrittsstufen und Farben
新增院校 / 专业|Add university / program|大学 / 専攻を追加|Hochschule / Studiengang hinzufügen
院校名称|University name|大学名|Hochschulname
院校简称|University abbreviation|大学略称|Hochschulkürzel
专业名称|Program name|専攻名|Studiengangname
英文专业名称|English program name|専攻の英語名|Englischer Studiengangname
官网链接（选填）|Official URL (optional)|公式URL（任意）|Offizielle URL (optional)
原始序号|Original number|元の番号|Ursprüngliche Nummer
取消专业编辑|Cancel program editing|専攻編集をキャンセル|Studiengangbearbeitung abbrechen
保留到配置草稿|Keep in settings draft|設定の下書きに反映|In Einstellungsentwurf übernehmen
删除院校|Delete university|大学を削除|Hochschule löschen
删除专业|Delete program|専攻を削除|Studiengang löschen
编辑|Edit|編集|Bearbeiten
编辑专业 {0}|Edit program {0}|専攻{0}を編集|Studiengang {0} bearbeiten
删除专业 {0}|Delete program {0}|専攻{0}を削除|Studiengang {0} löschen
暂无专业，请添加院校与专业后使用。|No programs yet. Add a university and program to begin.|大学と専攻を追加して始めてください。|Noch keine Studiengänge. Zum Start Hochschule und Studiengang hinzufügen.
优先度标签|Priority tags|優先度タグ|Prioritätstags
难度标签|Difficulty tags|難易度タグ|Schwierigkeitstags
标签名称|Tag name|タグ名|Tag-Name
{0}标签名称 {1}|{0} tag name {1}|{0}タグ名 {1}|{0} Tag-Name {1}
{0}标签颜色 {1}|{0} tag color {1}|{0}タグ色 {1}|{0} Tag-Farbe {1}
颜色|Color|色|Farbe
新增标签|Add tag|タグを追加|Tag hinzufügen
新标签|New tag|新しいタグ|Neues Tag
新档位|New level|新しい段階|Neue Stufe
选择进度环节|Choose progress stage|進捗項目を選択|Fortschrittsphase auswählen
档位名称|Level name|段階名|Stufenname
档位名称 {0}|Level name {0}|段階名 {0}|Stufenname {0}
档位颜色 {0}|Level color {0}|段階の色 {0}|Stufenfarbe {0}
视为完成|Counts as complete|完了として扱う|Gilt als abgeschlossen
推进阶段|Advances stage|段階を進める|Phase wird vorangetrieben
新增进度档位|Add progress level|進捗段階を追加|Fortschrittsstufe hinzufügen
保存配置|Save settings|設定を保存|Einstellungen speichern
当前为配置草稿，点击保存配置后统一生效；取消不会改变存档。建议先导出备份。|Draft settings only. Save to apply all changes; cancel leaves your data unchanged. Export a backup first.|設定は下書きです。保存で一括反映し、キャンセルではデータは変わりません。先にバックアップを推奨します。|Nur Einstellungsentwurf. Speichern übernimmt alle Änderungen; Abbrechen lässt Daten unverändert. Zuerst Backup exportieren.
内置档位含义保持不变；新增档位默认未完成、不推进阶段，可自行调整。|Built-in meanings stay unchanged. New levels default to incomplete without stage advancement; you can change both.|既定の意味は保持します。新しい段階は未完了・進行なしが既定で、変更できます。|Integrierte Bedeutungen bleiben erhalten. Neue Stufen sind zunächst nicht abgeschlossen und treiben keine Phase voran.
进入高级管理员模式？可增删院校／专业、修改标签和进度档位。请先备份；删除数据无法撤销。|Enter advanced administrator mode? You can add or delete universities and programs and customize tags and levels. Back up first; deletion cannot be undone.|高度な管理者モードに入りますか？大学・専攻の追加削除とタグ・段階の設定が可能です。先にバックアップしてください。削除は元に戻せません。|Erweiterten Administratormodus öffnen? Hochschulen und Studiengänge können hinzugefügt oder gelöscht sowie Tags und Stufen angepasst werden. Zuerst sichern; Löschungen sind endgültig.
确定删除「{0}」及其 {1} 个专业的所有进度吗？保存配置后生效，无法撤销，请先导出备份。|Delete “{0}” and all progress for {1} program(s)? Applies when settings are saved and cannot be undone. Export a backup first.|「{0}」と{1}専攻の全進捗を削除しますか？設定保存時に反映され、元に戻せません。先にバックアップしてください。|„{0}“ und alle Fortschritte für {1} Studiengänge löschen? Wird beim Speichern wirksam und ist endgültig. Zuerst Backup exportieren.
备份已校验：{0} 个专业。导入将完整覆盖当前专业、标签配置、进度、全局任务和排序偏好，确定继续？建议先导出当前进度。|Backup validated: {0} programs. Replace all current programs, tags, progress, global tasks and sorting settings? Export a backup first.|{0}専攻のバックアップを検証しました。現在の専攻・タグ・進捗・共通タスク・並び順を置換しますか？先にバックアップしてください。|Backup geprüft: {0} Studiengänge. Alle aktuellen Studiengänge, Tags, Fortschritte, globalen Aufgaben und Sortiereinstellungen ersetzen? Zuerst sichern.
确定清空{0}申请进度和 6 个全局任务吗？此操作无法撤销，建议先导出备份。{1} 个专业、原始指标和自定义置顶将保留。|Clear {0}application progress and six global tasks? This cannot be undone. Back up first. All {1} programs, indicators and pins are retained.|{0}出願進捗と6つの共通タスクを消去しますか？元に戻せません。先にバックアップしてください。{1}専攻・指標・固定表示は保持されます。|{0}Bewerbungsfortschritte und sechs globale Aufgaben löschen? Nicht rückgängig zu machen. Zuerst sichern. Alle {1} Studiengänge, Kriterien und Anheftungen bleiben erhalten.
清除「{0}」的{1}？将一并清除该环节日期、备注、缺少项目和金额，其他环节不受影响。|Clear {1} for “{0}”, including its dates, notes, missing items and amounts? Other stages are unaffected.|「{0}」の{1}を日付・メモ・不足項目・金額とともに消去しますか？他の段階には影響しません。|{1} für „{0}“ samt Daten, Notizen, fehlenden Elementen und Beträgen leeren? Andere Phasen bleiben unverändert.
载入云端最新数据会关闭当前编辑并丢弃未保存草稿，确定继续？请先复制需要保留的内容。|Load the latest cloud data? This closes the editor and discards unsaved drafts. Copy anything you need first.|最新クラウドデータを読み込みますか？編集画面が閉じ、未保存の下書きは破棄されます。必要な内容を先にコピーしてください。|Neueste Cloud-Daten laden? Der Editor wird geschlossen und ungespeicherte Entwürfe verworfen. Benötigte Inhalte zuerst kopieren.
备份已导出，请妥善保存 JSON 文件。|Backup exported. Keep the JSON file safe.|バックアップを出力しました。JSONを安全に保管してください。|Backup exportiert. JSON-Datei sicher aufbewahren.
备份已完整恢复，{0} 个专业的数据已更新。|Backup restored: {0} programs updated.|バックアップ復元：{0}専攻を更新しました。|Backup wiederhergestellt: {0} Studiengänge aktualisiert.
已保存，{0}、日历与汇总已同步更新。|Saved. {0}, calendar and summaries are updated.|保存しました。{0}・カレンダー・集計を更新しました。|Gespeichert. {0}, Kalender und Übersichten aktualisiert.
已清除表格筛选，定位到所选任务。|Filter cleared; selected task located.|絞り込みを解除し、選択したタスクを表示しました。|Filter entfernt; ausgewählte Aufgabe gefunden.
全部进度已清空，{0} 个专业及其基础指标已保留。|Progress cleared. {0} programs and their indicators retained.|進捗を消去しました。{0}専攻と指標は保持されています。|Fortschritte gelöscht. {0} Studiengänge und ihre Kriterien bleiben erhalten.
自定义置顶顺序已保存。|Pin order saved.|固定順を保存しました。|Anheftungsreihenfolge gespeichert.
入学准备清单已更新。|Preparation checklist updated.|入学準備リストを更新しました。|Vorbereitungsliste aktualisiert.
高级配置已保存。|Advanced settings saved.|高度な設定を保存しました。|Erweiterte Einstellungen gespeichert.
云端管理员密码已修改，其他设备的旧会话已失效。|Cloud administrator password changed. Other old sessions expired.|クラウド管理者パスワードを変更し、他端末の旧セッションを無効にしました。|Cloud-Administratorpasswort geändert. Alte Sitzungen anderer Geräte sind abgelaufen.
查看密码已保存，旧查看会话已失效；管理员密码不变。|Viewer password saved; old viewer sessions expired. Administrator password unchanged.|閲覧パスワードを保存し、旧閲覧セッションを失効させました。管理者パスワードは変更していません。|Lesepasswort gespeichert; alte Lesesitzungen sind beendet. Adminpasswort unverändert.
`

export const messages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').flatMap(line => {
  const [keys, en, ja, de] = line.split('|')
  return keys.split('~').map(key => [key, [en, ja, de]])
}))
Object.assign(messages, informationMessages)
Object.assign(messages, accessMessages)
Object.assign(messages, accountMessages)
Object.assign(messages, phase15Messages)
Object.assign(messages, materialMessages)
Object.assign(messages, manualMessages)
Object.assign(messages, phase19Messages)
Object.assign(messages, phase20Messages)
Object.assign(messages, phase21Messages)
Object.assign(messages, phase22Messages)
Object.assign(messages, phase23Messages)
Object.assign(messages, phase24Messages)
Object.assign(messages, phase25Messages)
Object.assign(messages, phase26Messages)
Object.assign(messages, phase27Messages)
Object.assign(messages, phase28Messages)
Object.assign(messages, phase29Messages)
Object.assign(messages, phase30Messages)
Object.assign(messages, phase31Messages)
Object.assign(messages, phase32Messages)
Object.assign(messages, phase33Messages)
Object.assign(messages, historicalStageMessages)
Object.assign(messages, phase36Messages)
Object.assign(messages, phase37Messages)
Object.assign(messages, phase38Messages)
Object.assign(messages, phase39Messages, phase40Messages, phase41Messages, phase42Messages, phase43Messages)

// Equivalent failure cases share concise, actionable messages. No original data is changed.
const errors: [string[], string, string, string][] = [
  [['登出失败，请重试。'], 'Sign-out failed. Try again.', 'ログアウトに失敗しました。再試行してください。', 'Abmeldung fehlgeschlagen. Erneut versuchen.'],
  [['备份文件不能超过 5 MB。', '请求不能超过 5 MB。'], 'File/request must not exceed 5 MB.', 'ファイル／リクエストは5 MB以下にしてください。', 'Datei/Anfrage darf 5 MB nicht überschreiten.'],
  [['两次输入的密码不一致。', '两次输入的新密码不一致。', '两次输入的查看密码不一致。'], 'The passwords do not match.', 'パスワードが一致しません。', 'Die Passwörter stimmen nicht überein.'],
  [['密码不正确，请重试。', '查看密码不正确，请重试。', '管理员密码不正确。', '原密码不正确。'], 'Incorrect password. Try again.', 'パスワードが正しくありません。', 'Falsches Passwort. Erneut versuchen.'],
  [['查看密码不能与管理员密码相同。', '管理员密码不能与查看密码相同。', '查看密码必须独立于管理员密码。'], 'Administrator and viewer passwords must be different.', '管理者と閲覧のパスワードは別にしてください。', 'Admin- und Lesepasswort müssen verschieden sein.'],
  [['尚未设置查看密码，请先登录管理员并点击「设置查看密码」。', '尚未设置查看密码，请联系管理员。', '尚未设置查看密码，请联系管理员在管理员模式中设置。', '尚未设置详细模式查看密码，请联系管理员在管理员模式中设置。'], 'No viewer password set. Ask the administrator to set one.', '閲覧パスワードは未設定です。管理者に設定を依頼してください。', 'Kein Lesepasswort festgelegt. Administrator um Einrichtung bitten.'],
  [['密码需为 6–256 位，且不能全部为空格。', '密码需为 6–256 位，建议使用至少 12 位的独立强密码。'], 'Use a 6–256 character password, not just spaces; 12 or more is recommended.', '6～256文字の空白のみでないパスワードを使用してください。12文字以上を推奨します。', 'Passwort mit 6–256 Zeichen, nicht nur Leerzeichen. Mindestens 12 empfohlen.'],
  [['密码设置已被其他页面修改，请返回后重试。', '密码记录已被其他页面修改，请重试。', '密码记录已变化，请重新进入管理员模式。', '密码设置已被其他页面修改，请重试。', '本地密码记录已变化，请重新登录。', '查看密码已变化，请重新登录。'], 'Password settings changed in another page. Sign in again.', '別のページでパスワード設定が変更されました。再ログインしてください。', 'Passworteinstellungen wurden auf einer anderen Seite geändert. Erneut anmelden.'],
  [['无法读取密码记录，请允许浏览器本地存储。', '无法读取查看密码。', '无法设置或验证密码，请检查浏览器存储权限。', '查看密码未能保存，请重试。'], 'Cannot access password storage. Check browser storage permissions and try again.', 'パスワード保存領域にアクセスできません。ブラウザーの保存権限を確認してください。', 'Passwortspeicher nicht verfügbar. Browserspeicherrechte prüfen und erneut versuchen.'],
  [['管理员会话已失效，请返回模式选择重新登录。', '管理员会话已失效，请登出并重新登录。', '请使用独立查看密码登录详细模式，或登录管理员。'], 'Session unavailable or expired. Return to mode selection and sign in.', 'セッションが無効または期限切れです。モード選択から再ログインしてください。', 'Sitzung fehlt oder ist abgelaufen. Zur Modusauswahl zurückkehren und anmelden.'],
  [['未能保存，请查看页面顶部的存储提示。编辑内容已保留。', '配置未保存，草稿已保留。请检查页面存储提示。', '云端保存失败，请保留草稿。'], 'Not saved. Your draft is retained; check the storage warning at the top.', '未保存です。下書きは保持しています。画面上部の保存エラーを確認してください。', 'Nicht gespeichert. Entwurf bleibt erhalten; Speicherwarnung oben prüfen.'],
  [['请先保留或取消当前专业编辑。'], 'Keep or cancel the current program edit first.', '現在の専攻編集を反映またはキャンセルしてください。', 'Aktuelle Studiengangbearbeitung zuerst übernehmen oder abbrechen.'],
  [['请选择有效的计划日期。', '请选择有效的录取日期。', '请填写有效的日期或非负数字。', '请检查输入：日期必须有效，金额必须是非负数字。'], 'Enter a valid date and non-negative amounts.', '有効な日付と0以上の金額を入力してください。', 'Gültiges Datum und nichtnegative Beträge eingeben.'],
  [['备注最多 10000 字。'], 'Notes must not exceed 10,000 characters.', 'メモは10,000文字以内です。', 'Notizen dürfen 10.000 Zeichen nicht überschreiten.'],
  [['金额必须是非负的有限数字，未填写请留空。', '请选择有效币种。', '人民币汇率必须大于 0。', '人民币参考金额超出可计算范围。'], 'Check the amount, currency and exchange rate. Amounts must be non-negative and exchange rates positive.', '金額・通貨・為替レートを確認してください。金額は0以上、レートは正数です。', 'Betrag, Währung und Wechselkurs prüfen. Beträge müssen nichtnegativ und Wechselkurse positiv sein.'],
  [['已付款状态必须填写实际金额及币种。'], 'A paid status requires the actual amount and currency.', '支払い済みには実際の金額と通貨が必要です。', 'Bezahlt-Status erfordert tatsächlichen Betrag und Währung.'],
  [['专业基础信息无效。', '专业记录格式无效。', '专业序号重复。'], 'Invalid program information or duplicate program number. Check the fields.', '専攻情報が無効、または番号が重複しています。入力を確認してください。', 'Ungültige Studiengangdaten oder doppelte Nummer. Felder prüfen.'],
  [['专业列表无效或超过 1000 项。', '未找到目标专业，操作已停止。'], 'Invalid program list or missing target. Maximum 1,000 programs. No changes saved.', '専攻一覧が無効、または対象がありません。上限は1,000件です。保存していません。', 'Ungültige Studiengangliste oder Ziel fehlt. Höchstens 1.000 Studiengänge. Nichts gespeichert.'],
  [['密码派生记录格式无效。'], 'Invalid password credential record.', 'パスワード認証情報が無効です。', 'Ungültiger Passwortdatensatz.'],
  [['请使用 JSON 请求。', '请求缺少 JSON 数据。', '不是有效的 JSON 对象。', '申请数据无效。'], 'Invalid request data. Nothing was saved.', 'リクエストが無効です。保存していません。', 'Ungültige Anfragedaten. Nichts gespeichert.'],
  [['无法创建登录会话，请重试。'], 'Cannot create a session. Please try signing in again.', 'セッションを作成できません。再ログインしてください。', 'Sitzung kann nicht erstellt werden. Erneut anmelden.'],
  [['接口不存在。', '请求方法不受支持。', '请求来源无效，请从正式网站操作。'], 'Request not allowed. Use the official website.', 'リクエストが許可されていません。正式サイトから操作してください。', 'Anfrage nicht erlaubt. Offizielle Website verwenden.'],
  [['请确认数据上云，以及录取模式会公开 Offer 名称与录取日期。', '请确认数据上云，以及大字模式会公开 Offer 名称与录取日期。'], 'Please confirm cloud storage and public Offer names and dates.', 'クラウド保存と合格名・日付の公開を確認してください。', 'Cloud-Speicherung und öffentliche Zusagenamen und Daten bestätigen.'],
  [['官网链接必须是 HTTP 或 HTTPS 地址，或留空。'], 'The official URL must use HTTP or HTTPS, or be blank.', '公式URLはHTTP／HTTPSを使用するか、空欄にしてください。', 'Offizielle URL muss HTTP oder HTTPS verwenden oder leer bleiben.'],
  [['标签配置格式无效。', '标签列表无效或超过 200 项。', '标签名称、颜色或标识无效。', '专业引用了未知指标标签。'], 'Invalid tag settings. Check names, IDs, colors and references (maximum 200 tags).', 'タグ設定が無効です。名前・ID・色・参照を確認してください（最大200件）。', 'Ungültige Tags. Namen, IDs, Farben und Verweise prüfen (höchstens 200).'],
  [['进度档位列表无效或超过 100 项。', '进度档位名称、颜色或语义无效。', '无效的进度状态。'], 'Invalid progress level. Check its name, color and completion meaning (maximum 100 levels).', '進捗段階が無効です。名前・色・完了の意味を確認してください（最大100件）。', 'Ungültige Fortschrittsstufe. Name, Farbe und Abschlussbedeutung prüfen (höchstens 100).'],
  [['不能移除内置标签。', '不能移除内置进度档位。', '不能改变内置状态含义，自定义状态需稳定标识。'], 'Built-in tags and status meanings must be retained. Custom entries need stable IDs.', '既定タグと状態の意味は保持してください。カスタム項目には固定IDが必要です。', 'Integrierte Tags und Statusbedeutungen müssen erhalten bleiben. Eigene Einträge benötigen stabile IDs.'],
  [['不是有效的 JSON 文件，原有数据未改变。', '导入失败，原有数据未改变。', '不支持的备份版本，请选择本应用导出的 JSON 文件。', '旧版本不能包含扩展标签配置。', '备份含未知或重复的专业 ID。', '自定义置顶列表包含未知或重复的专业 ID。', '非金额环节包含了无效金额。', '缺少申请后全局任务。', '全局任务状态无效。', '最新修改时间格式无效。', '只有录取环节支持录取日期。', '网推缺少项目无效。', '该环节不支持网推缺少项目。', '该环节不支持金额数据。'], 'Invalid or unsupported backup data. Nothing was replaced; choose a valid exported JSON backup.', 'バックアップが無効または未対応です。元データは保持されています。有効なJSONバックアップを選択してください。', 'Ungültiges oder nicht unterstütztes Backup. Nichts ersetzt; gültiges exportiertes JSON-Backup wählen.'],
  [['本地存档无法读取或格式损坏。为避免覆盖原始数据，已停止自动写入；请先备份原文，再导入有效备份或确认清空。'], 'Local data is unreadable. Automatic writes stopped to protect it. Export the raw copy before recovery.', 'ローカルデータを読めません。保護のため自動保存を停止しました。復旧前に元データを出力してください。', 'Lokale Daten unlesbar. Automatisches Schreiben zum Schutz gestoppt. Vor Wiederherstellung Rohdaten exportieren.'],
  [['浏览器禁止本地存储，无法保存修改。请允许站点存储后刷新；当前不会覆盖任何存档。', '保存失败：浏览器存储不可用或空间不足。修改尚未生效，请保留当前编辑内容、导出已有进度，并检查浏览器设置。'], 'Browser storage is blocked or full. Changes are not saved. Keep your draft, export a backup and check browser settings.', 'ブラウザー保存が拒否されているか容量不足です。未保存の内容を保持し、バックアップと設定を確認してください。', 'Browserspeicher gesperrt oder voll. Nicht gespeichert. Entwurf behalten, Backup exportieren und Einstellungen prüfen.'],
  [['另一个页面已修改本地存档。为避免覆盖，请先导出当前页面数据，再刷新；也可以通过确认导入或清空来替换。', '当前存档处于保护状态，修改未保存。请先备份，再刷新、导入有效备份或确认清空。'], 'Local data changed or is protected. Export your current copy before refreshing or explicitly replacing it.', 'ローカルデータが変更済みか保護中です。更新や明示的な置換の前に現在のデータを出力してください。', 'Lokale Daten geändert oder geschützt. Aktuelle Kopie vor Neuladen oder ausdrücklichem Ersetzen exportieren.'],
  [['另一设备已修改云端存档。当前版本与草稿已保留；请先导出需要保留的内容，再载入最新数据。', '另一设备已修改云端存档。当前修改未保存，请导出或保留草稿，再载入最新数据。', '保存期间另一设备已更新数据，当前修改未覆盖云端，请载入最新数据后重试。'], 'Another device changed the cloud data. Your draft is retained and was not written. Export or copy it before loading the latest data.', '別の端末がクラウドデータを変更しました。下書きは保持され、未保存です。最新データ読込前に出力またはコピーしてください。', 'Ein anderes Gerät hat Cloud-Daten geändert. Entwurf bleibt ungespeichert erhalten. Vor Laden der neuesten Daten exportieren oder kopieren.'],
  [['云端数据尚不可用', '云端状态无效，请检查 Functions 部署。', '无法读取云端状态。', '云端读取失败。', '云端登录失败。', '云端请求失败，请稍后重试。', '云端接口返回了无效数据，已停止操作。', '云端版本标识无效，已停止写入。', '云端接口尚不可用。请按 CLOUD_DEPLOY.md 部署 Netlify Functions，不能仅上传 dist。'], 'Cloud data is unavailable. Check the connection and full Netlify Functions deployment, then retry.', 'クラウドデータが利用できません。接続とNetlify Functionsのデプロイを確認し、再試行してください。', 'Cloud-Daten nicht verfügbar. Verbindung und vollständiges Netlify-Functions-Deployment prüfen, dann erneut versuchen.'],
  [['无法连接云端，无法确认保存结果。请保留草稿并检查网络；不会改为离线保存。', '云端服务暂不可用，无法确认保存结果。请保留草稿并检查 Netlify Functions／Blobs 配置后重试。'], 'Cannot confirm cloud saving. Keep your draft and check network/Netlify configuration. No offline fallback was used.', 'クラウド保存を確認できません。下書きを保持し、ネットワーク／Netlify設定を確認してください。ローカル保存には切り替わりません。', 'Cloud-Speicherung nicht bestätigt. Entwurf behalten und Netzwerk/Netlify prüfen. Keine Offline-Ersatzspeicherung.'],
  [['云端尚未初始化，请先从原本机迁移存档。', '云端尚未初始化，请先迁移本机存档。', '请先设置并登录本地管理员，原密码会随数据安全迁移。'], 'Cloud not initialized. Sign in to the original local administrator view and migrate the existing data.', 'クラウドは未初期化です。元のローカル管理者画面から既存データを移行してください。', 'Cloud nicht eingerichtet. Im ursprünglichen lokalen Adminmodus anmelden und Daten migrieren.'],
  [['云端已有存档，禁止重复初始化。请登录云端管理员并明确导入备份。', '另一页面已初始化云端，请刷新并登录；未覆盖已有数据。'], 'Cloud already initialized. Nothing was overwritten. Sign in and import a backup explicitly if needed.', 'クラウドは初期化済みです。上書きしていません。必要ならログイン後にバックアップを明示的にインポートしてください。', 'Cloud bereits eingerichtet. Nichts überschrieben. Bei Bedarf anmelden und Backup ausdrücklich importieren.'],
  [['站点所有者尚未配置 CLOUD_SETUP_TOKEN，请先按 CLOUD_DEPLOY.md 设置并重新部署。', '站点初始化令牌不正确。'], 'Missing or incorrect owner setup token. Check CLOUD_DEPLOY.md and the server configuration.', '所有者の設定トークンが未設定または不正です。CLOUD_DEPLOY.mdとサーバー設定を確認してください。', 'Eigentümer-Token fehlt oder ist falsch. CLOUD_DEPLOY.md und Serverkonfiguration prüfen.'],
  [['迁移失败。原本地存档未删除。'], 'Migration failed. Your original local data was not deleted.', '移行に失敗しました。元のローカルデータは削除していません。', 'Migration fehlgeschlagen. Lokale Originaldaten wurden nicht gelöscht.'],
  [['无法确认改密结果，请重新登录验证。', '云端状态已改变，请刷新后重试，密码尚未变更。', '云端状态已改变，请刷新后重试，查看密码未修改。'], 'Password change unconfirmed or conflicted. Sign in again to verify before retrying.', 'パスワード変更が未確認または競合しています。再ログインして確認してください。', 'Passwortänderung unbestätigt oder widersprüchlich. Zur Prüfung erneut anmelden.'],
  [['尝试过于频繁，请 15 分钟后重试。', '请求过于密集，请稍后重试。'], 'Too many attempts. Try again in 15 minutes.', '試行回数が多すぎます。15分後に再試行してください。', 'Zu viele Versuche. In 15 Minuten erneut versuchen.'],
  [['预览部署禁止写入生产数据库，请使用正式站点。'], 'Preview deployments cannot write to production. Use the production site or an isolated test store.', 'プレビューデプロイは本番データに書き込めません。本番サイトまたは隔離テスト環境を使用してください。', 'Vorschauen dürfen nicht in die Produktion schreiben. Produktionsseite oder isolierten Testspeicher verwenden.'],
  [['云端存档无法校验，已停止写入。请在 Netlify 备份数据库后检查，不要重新初始化。'], 'Cloud data validation failed. Writes stopped. Back up the database and investigate; do not reinitialize.', 'クラウドデータの検証に失敗し、書き込みを停止しました。バックアップ後に調査し、再初期化しないでください。', 'Cloud-Datenprüfung fehlgeschlagen. Schreiben gestoppt. Datenbank sichern und prüfen; nicht neu initialisieren.'],
  [['当前环境不支持密码验证，请使用启动器打开 http://127.0.0.1:5173。'], 'Password verification is unavailable. Open http://127.0.0.1:5173 using the launcher.', 'パスワード検証が利用できません。ランチャーで http://127.0.0.1:5173 を開いてください。', 'Passwortprüfung nicht verfügbar. http://127.0.0.1:5173 über den Starter öffnen.'],
]
for (const [keys, en, ja, de] of errors) for (const key of keys) messages[key] = [en, ja, de]
for (const key of ['{0}密码记录损坏。请按 README 的密码重置说明处理；申请数据不会被清空。', '{0}密码记录无效。请按 README 的密码重置说明处理。']) messages[key] = ['Password record invalid. Follow the password recovery instructions in README; application data is retained.', 'パスワード記録が無効です。READMEの復旧手順に従ってください。出願データは保持されます。', 'Passwortdatensatz ungültig. Wiederherstellung laut README durchführen; Bewerbungsdaten bleiben erhalten.']
for (const key of ['专业 {0} 的基础信息与原始数据不一致。', '专业 {0} 缺少进度数据。', '专业 {0} 的 {1} 数据无效。', '专业 {0} 缺少金额字段。', '备份必须包含完整的 {0} 个专业，或完整的旧版 {1} 个专业。', '专业 {0}：{1}']) messages[key] = ['Invalid backup record ({0}). Original data retained.', 'バックアップ記録（{0}）が無効です。元データは保持されています。', 'Ungültiger Backup-Datensatz ({0}). Originaldaten bleiben erhalten.']
