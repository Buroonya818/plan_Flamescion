const rows = `
多账号与只读分享|Accounts and read-only sharing|複数アカウントと読み取り専用共有|Konten und schreibgeschützte Freigabe
新增用户名、登录密码与激活码注册；登录密码独立于模式密码，可与模式密码重复。|Added registration with username, sign-in password and activation code; the sign-in password is independent of mode passwords and may match them.|ユーザー名・ログインパスワード・有効化コードによる登録を追加。ログインパスワードはモード用と独立し、同じ値も使用できます。|Registrierung mit Benutzername, Anmeldepasswort und Aktivierungscode hinzugefügt; das Anmeldepasswort ist von Moduspasswörtern unabhängig und darf ihnen entsprechen.
不同账号的申请存档和模式权限独立，新账号从空清单添加院校与专业；旧存档采用受控迁移保留原文。|Application archives and mode permissions are isolated per account; new accounts start empty and add universities and programs. Existing archives use controlled migration preserving original data.|出願データとモード権限をアカウントごとに分離し、新規アカウントは空の一覧から大学・専攻を追加します。既存データは原文を保持して管理移行します。|Bewerbungsarchive und Modusrechte sind je Konto getrennt; neue Konten starten leer und fügen Hochschulen und Studiengänge hinzu. Bestehende Archive werden kontrolliert und unverändert migriert.
新增账号登录密码修改、账号级只读分享与查看密码单一保存设置。|Added account password changes, account-scoped read-only sharing and a single save action for viewer-password settings.|アカウントパスワード変更、アカウント別の読み取り専用共有、閲覧パスワード設定の一括保存を追加。|Kontopasswortänderung, kontobezogene schreibgeschützte Freigabe und gemeinsames Speichern der Lesepasswort-Einstellungen hinzugefügt.
只读分享支持详细模式与录取模式，无需账号登录；详细保护开启时仍须查看密码。|Read-only sharing offers detail and admission views without account sign-in; protected details still require the viewing password.|読み取り専用共有はログイン不要で詳細・合格モードを提供します。保護された詳細には閲覧用パスワードが必要です。|Schreibgeschützte Freigabe bietet Detail- und Zulassungsansicht ohne Kontoanmeldung; geschützte Details benötigen das Lesepasswort.
只读分享|Read-only sharing|読み取り専用共有|Schreibgeschützte Freigabe
只读分享 · 无需账号登录|Read-only sharing · No account sign-in required|読み取り専用共有・アカウントログイン不要|Schreibgeschützte Freigabe · Ohne Kontoanmeldung
只读分享页面不可用。|Read-only sharing is unavailable.|読み取り専用の共有ページは利用できません。|Schreibgeschützte Freigabe nicht verfügbar.
尚未设置查看密码，请联系档案所有者。|No viewing password is configured. Contact the archive owner.|閲覧用パスワードが未設定です。データの所有者に連絡してください。|Kein Lesepasswort eingerichtet. Archiveigentümer kontaktieren.
查看会话已失效，请返回模式选择并输入查看密码。|Viewing session expired. Return to mode selection and enter the viewing password.|閲覧セッションが失効しました。モード選択に戻り、閲覧用パスワードを入力してください。|Lesesitzung abgelaufen. Zur Moduswahl zurückkehren und Lesepasswort eingeben.
关闭模式密码后，分享链接将允许免登录读取完整详细数据（含备注、金额及备份）。确定关闭吗？|Disabling this password lets anyone with the sharing link read all details, notes, amounts and backups without signing in. Disable it?|パスワードを無効にすると、共有リンクを持つ人がログイン不要で詳細・メモ・金額・バックアップを閲覧できます。無効にしますか？|Ohne dieses Passwort kann jeder mit dem Freigabelink alle Details, Notizen, Beträge und Backups ohne Anmeldung lesen. Deaktivieren?
关闭后，任何持有分享链接的人均可读取该账号的详细数据（含备注、金额和备份）；编辑仍需管理员密码。|When disabled, anyone with the link can read this account's details, notes, amounts and backups. Editing still requires the administrator password.|無効時は共有リンクを持つ人がこのアカウントの詳細・メモ・金額・バックアップを閲覧できます。編集には管理者パスワードが必要です。|Ohne Schutz kann jeder mit dem Link die Details, Notizen, Beträge und Backups dieses Kontos lesen. Bearbeitung erfordert weiterhin das Adminpasswort.
只读分享与界面调整|Read-only sharing and layout updates|読み取り専用共有と表示調整|Schreibgeschützte Freigabe und Layoutanpassungen
分享链接支持详细模式与录取模式，无需账号登录；详细保护开启时仍须查看密码。|Sharing links offer detailed and admission views without account sign-in. Protected details still require the viewing password.|共有リンクはアカウントログイン不要で詳細・合格モードを提供します。保護された詳細には閲覧用パスワードが必要です。|Freigabelinks bieten Detail- und Zulassungsansicht ohne Kontoanmeldung. Geschützte Details benötigen weiterhin das Lesepasswort.
分享页面仅提供只读功能，不展示管理入口；查看会话与账号权限独立隔离。|Sharing pages are read-only with no administration entry. Viewing sessions are isolated from account permissions.|共有ページは閲覧専用で管理画面への入口はありません。閲覧セッションはアカウント権限と分離されています。|Freigabeseiten sind schreibgeschützt und ohne Verwaltungszugang. Lesesitzungen sind von Kontorechten getrennt.
优化操作工具栏与访问设置排版，补充项目技术栈说明。|Improved toolbar and access-setting layouts, with project technology documentation.|操作ツールバーとアクセス設定の表示を改善し、技術構成の説明を追加しました。|Werkzeugleiste und Zugriffseinstellungen verbessert sowie den Technologieüberblick ergänzt.
只读分享链接无需账号登录，仅提供详细与录取模式。详细保护开启时需查看密码，关闭后持链接者可读取完整备注、金额及备份；分享页不能进入管理模式。|Read-only sharing needs no account sign-in and offers only detail and admission views. Protected details need the viewing password. Without protection, link holders can read all notes, amounts and backups. Sharing cannot enter administration.|読み取り専用共有はログイン不要で詳細・合格モードのみ提供します。保護有効時は閲覧用パスワードが必要です。無効時はリンクを持つ人がメモ・金額・バックアップを閲覧でき、管理モードには入れません。|Schreibgeschützte Freigabe benötigt keine Kontoanmeldung und bietet nur Detail- und Zulassungsansicht. Bei Schutz ist das Lesepasswort nötig, sonst sind alle Notizen, Beträge und Backups lesbar. Kein Verwaltungszugang.
账号登录|Account sign-in|アカウントログイン|Kontoanmeldung
注册账号|Create account|アカウント登録|Konto erstellen
用户名|Username|ユーザー名|Benutzername
登录密码|Sign-in password|ログインパスワード|Anmeldepasswort
激活码|Activation code|有効化コード|Aktivierungscode
登录账号|Sign in to account|アカウントにログイン|Am Konto anmelden
注册并登录|Register and sign in|登録してログイン|Registrieren und anmelden
使用激活码注册|Register with activation code|有効化コードで登録|Mit Aktivierungscode registrieren
已有账号，去登录|Already registered? Sign in|登録済みの方はログイン|Bereits registriert? Anmelden
退出账号|Sign out of account|アカウントからログアウト|Vom Konto abmelden
录取分享|Share admissions|合格情報を共有|Zusagen teilen
账号系统初始化|Initialize accounts|アカウントシステム初期化|Kontosystem einrichten
所有者初始化|Owner setup|所有者による設定|Einrichtung durch Eigentümer
账号初始化令牌|Account setup token|アカウント初期化トークン|Kontoeinrichtungstoken
原存档管理员密码|Existing archive administrator password|既存データの管理者パスワード|Adminpasswort des bestehenden Archivs
Kiana登录密码|Kiana sign-in password|Kianaログインパスワード|Kiana-Anmeldepasswort
test登录密码|test sign-in password|testログインパスワード|test-Anmeldepasswort
平台管理登录密码|Platform sign-in password|プラットフォーム管理パスワード|Plattform-Anmeldepasswort
创建账号系统|Create account system|アカウントシステムを作成|Kontosystem erstellen
返回|Back|戻る|Zurück
我确认绑定Kiana并复制独立test档案，已保留备份。|I confirm binding the existing archive to Kiana and copying an independent test archive. I have a backup.|既存データをKianaに紐付け、独立したtestデータを複製することを確認し、バックアップを保持しています。|Ich bestätige die Zuordnung zu Kiana und eine unabhängige test-Kopie. Ein Backup ist vorhanden.
仅所有者操作：保留现有存档为Kiana，创建独立test副本。三个登录密码由你手动设置；不改变原有模式密码。隔离本机服务没有真实进度，仅含默认空白种子。|Owner only: preserve the existing archive as Kiana and create an independent test copy. Set all three sign-in passwords yourself; mode passwords stay unchanged. The isolated local service contains blank defaults, not real progress.|所有者専用：既存データをKianaとして保持し、独立したtestを複製します。3つのログインパスワードは手動設定し、モード用パスワードは保持します。隔離ローカル環境には実データではなく空の初期データのみあります。|Nur Eigentümer: Archiv als Kiana erhalten und unabhängige test-Kopie erstellen. Drei Anmeldepasswörter selbst festlegen; Moduspasswörter bleiben gleich. Lokal sind nur leere Standarddaten vorhanden.
新账号从空专业清单开始，初始管理员模式密码与本次登录密码相同，可在登录后修改。|New accounts start with no programs. The initial administrator-mode password equals this sign-in password and can be changed later.|新規アカウントの専攻一覧は空です。初期管理者モードのパスワードは今回のログインパスワードと同じで、後から変更できます。|Neue Konten starten ohne Studiengänge. Das anfängliche Verwaltungsmoduspasswort entspricht dem Anmeldepasswort und kann später geändert werden.
正在读取账号状态…|Loading account status…|アカウント状態を取得中…|Kontostatus wird geladen…
账号系统尚未初始化，请联系所有者完成设置。|Accounts are not initialized. Contact the owner to complete setup.|アカウントシステムは未初期化です。所有者に設定を依頼してください。|Kontosystem nicht eingerichtet. Eigentümer um Einrichtung bitten.
修改登录密码|Change sign-in password|ログインパスワード変更|Anmeldepasswort ändern
原登录密码|Current sign-in password|現在のログインパスワード|Aktuelles Anmeldepasswort
新登录密码|New sign-in password|新しいログインパスワード|Neues Anmeldepasswort
保存登录密码|Save sign-in password|ログインパスワードを保存|Anmeldepasswort speichern
登录密码可与模式密码重复。此处只修改账号登录密码，不改变模式密码或申请存档；其他旧账号会话将失效。|The sign-in password may match a mode password. This changes only account sign-in, not mode passwords or application data. Old account sessions expire.|ログインパスワードはモード用と同じでも構いません。変更対象はログイン用のみで、モード用や出願データは変わりません。旧アカウントセッションは失効します。|Das Anmeldepasswort darf einem Moduspasswort entsprechen. Nur die Kontoanmeldung wird geändert, keine Moduspasswörter oder Bewerbungsdaten. Alte Kontositzungen verfallen.
动态验证码|Dynamic verification code|動的認証コード|Dynamischer Bestätigungscode
生成动态验证码|Generate verification code|認証コードを生成|Bestätigungscode erzeugen
正在生成…|Generating…|生成中…|Wird erzeugt…
仅在你同意临时协助编辑时提供此码。验证码为六位数字，60秒有效且只能使用一次；重新生成会作废旧码和旧授权。|Provide this code only when you consent to temporary editing assistance. It has six digits, lasts 60 seconds and can be redeemed once. Regenerating cancels the previous code and grant.|一時的な編集支援に同意する場合のみ提供してください。6桁・60秒間有効で、利用は一度限りです。再生成すると旧コードと旧権限は無効になります。|Code nur bei Zustimmung zu vorübergehender Bearbeitungshilfe weitergeben. Sechs Ziffern, 60 Sekunden gültig, einmal einlösbar. Neuerzeugung widerruft alten Code und alte Freigabe.
有效剩余秒数：|Seconds remaining:|残り秒数：|Verbleibende Sekunden:
当前没有有效验证码。|No active verification code.|有効な認証コードはありません。|Kein gültiger Bestätigungscode.
添加第一个院校 / 专业|Add your first university / program|最初の大学・専攻を追加|Erste Hochschule / Studiengang hinzufügen
平台管理|Platform administration|プラットフォーム管理|Plattformverwaltung
默认只读查看；只有用户主动提供的临时验证码才能授予档案编辑。账号身份与安全凭据不可代改。|Read-only by default. Editing requires the user's temporary verification code. Account identities and security credentials cannot be changed on their behalf.|既定は閲覧専用です。編集にはユーザー提供の一時認証コードが必要です。アカウントIDや認証情報の代理変更はできません。|Standardmäßig nur Lesen. Bearbeitung benötigt den temporären Code des Nutzers. Kontoidentitäten und Sicherheitsdaten dürfen nicht stellvertretend geändert werden.
用户档案|User archives|ユーザーデータ|Nutzerarchive
刷新列表|Refresh list|一覧を更新|Liste aktualisieren
查看档案|View archive|データを閲覧|Archiv ansehen
删除用户|Delete user|ユーザー削除|Nutzer löschen
删除该账号将永久移除档案。请先保留备份，并输入完整用户名确认：|Deleting this account permanently removes its archive. Back up first and enter the exact username to confirm:|アカウント削除はデータを永久に消去します。先にバックアップし、正確なユーザー名を入力してください：|Löschen entfernt das Archiv dauerhaft. Zuerst sichern und den vollständigen Benutzernamen bestätigen:
确定永久删除这个用户吗？此操作无法撤销。|Permanently delete this user? This cannot be undone.|このユーザーを永久に削除しますか？元に戻せません。|Diesen Nutzer endgültig löschen? Dies kann nicht rückgängig gemacht werden.
注册激活码|Registration activation codes|登録用有効化コード|Registrierungs-Aktivierungscodes
可用次数|Maximum uses|利用可能回数|Maximale Nutzungen
有效小时|Valid hours|有効時間（時間）|Gültigkeit in Stunden
生成激活码|Create activation code|有効化コードを生成|Aktivierungscode erstellen
激活码明文仅显示本次，请妥善记录，不要发到公开渠道。|The activation code is shown only once. Record it securely and never publish it.|コードの平文表示は今回だけです。安全に記録し、公開しないでください。|Aktivierungscode wird nur einmal angezeigt. Sicher notieren und nicht veröffentlichen.
隐藏|Hide|隠す|Verbergen
已撤销|Revoked|無効化済み|Widerrufen
已创建|Created|作成済み|Erstellt
撤销激活码|Revoke activation code|有効化コードを無効化|Aktivierungscode widerrufen
返回用户列表|Back to users|ユーザー一覧に戻る|Zur Nutzerliste
用户动态验证码|User verification code|ユーザーの認証コード|Bestätigungscode des Nutzers
验证临时授权|Verify temporary consent|一時的な同意を確認|Temporäre Zustimmung prüfen
临时编辑剩余秒数：|Editing seconds remaining:|編集可能な残り秒数：|Verbleibende Bearbeitungssekunden:
当前为只读档案|Archive is read-only|閲覧専用データ|Archiv ist schreibgeschützt
重新读取档案|Reload archive|データを再取得|Archiv neu laden
编辑院校与配置|Edit universities and settings|大学と設定を編集|Hochschulen und Einstellungen bearbeiten
授权已到期，草稿保留为只读，请复制需要的内容后重新获取授权。|Consent expired. Your draft remains read-only. Copy what you need before obtaining new consent.|権限が期限切れです。下書きは閲覧専用で保持されます。必要な内容をコピーして再承認を得てください。|Freigabe abgelaufen. Der Entwurf bleibt schreibgeschützt erhalten. Benötigtes kopieren und neue Zustimmung einholen.
账号操作失败，请重试。|Account operation failed. Try again.|アカウント操作に失敗しました。再試行してください。|Kontovorgang fehlgeschlagen. Erneut versuchen.
账号退出失败。|Account sign-out failed.|アカウントのログアウトに失敗しました。|Kontoabmeldung fehlgeschlagen.
验证码生成失败。|Code generation failed.|コード生成に失敗しました。|Codeerzeugung fehlgeschlagen.
登录密码修改失败。|Sign-in password change failed.|ログインパスワード変更に失敗しました。|Änderung des Anmeldepassworts fehlgeschlagen.
公开录取页面不可用。|Public admissions page unavailable.|公開合格ページは利用できません。|Öffentliche Zusageseite nicht verfügbar.
账号会话已失效，请重新登录。|Account session expired. Sign in again.|アカウントセッションが失効しました。再ログインしてください。|Kontositzung abgelaufen. Erneut anmelden.
用户名或登录密码不正确。|Incorrect username or sign-in password.|ユーザー名またはログインパスワードが違います。|Benutzername oder Anmeldepasswort falsch.
用户名需为3–32位字母、数字、下划线或连字符，并以字母开头。|Use 3–32 ASCII letters, digits, underscores or hyphens, starting with a letter.|英字で始まる3～32文字の半角英数字・下線・ハイフンを使用してください。|3–32 ASCII-Buchstaben, Ziffern, Unter- oder Bindestriche verwenden; mit Buchstaben beginnen.
用户名不可用或激活码无效。|Username unavailable or activation code invalid.|ユーザー名が利用できないか、有効化コードが無効です。|Benutzername nicht verfügbar oder Aktivierungscode ungültig.
账号初始化令牌无效或未配置。|Account setup token invalid or not configured.|アカウント初期化トークンが無効か未設定です。|Kontoeinrichtungstoken ungültig oder nicht konfiguriert.
账号系统已初始化，禁止重复覆盖。|Accounts already initialized; replacement is forbidden.|初期化済みのため上書きできません。|Kontosystem bereits eingerichtet; Überschreiben verboten.
原存档管理员密码不正确。|Existing archive administrator password incorrect.|既存データの管理者パスワードが違います。|Adminpasswort des bestehenden Archivs falsch.
原登录密码不正确。|Current sign-in password incorrect.|現在のログインパスワードが違います。|Aktuelles Anmeldepasswort falsch.
此操作需要平台管理账号。|A platform administrator account is required.|プラットフォーム管理アカウントが必要です。|Plattformverwaltungskonto erforderlich.
用户不存在或已删除。|User does not exist or was deleted.|ユーザーが存在しないか、削除済みです。|Nutzer existiert nicht oder wurde gelöscht.
账号状态已变化，请重新读取后重试；未覆盖其他操作。|Account state changed. Reload and retry; no other changes were overwritten.|アカウント状態が変更されました。再取得して再試行してください。他の変更は上書きしていません。|Kontostatus geändert. Neu laden und erneut versuchen; keine anderen Änderungen überschrieben.
验证码无效、已使用或已过期。|Code invalid, already used or expired.|コードが無効・使用済み・期限切れです。|Code ungültig, bereits benutzt oder abgelaufen.
用户授权已过期或尚未提供，请保持只读。|User consent expired or is missing. Keep read-only access.|ユーザーの同意が期限切れ、または未取得です。閲覧専用を維持してください。|Nutzerzustimmung abgelaufen oder fehlt. Nur Lesezugriff verwenden.
用户档案已变化，草稿未保存，请先复制内容再重新读取。|The archive changed. Draft not saved; copy it before reloading.|データが変更されました。下書きは未保存です。コピーしてから再取得してください。|Archiv geändert. Entwurf nicht gespeichert; vor Neuladen kopieren.
请先进入管理员模式，再生成动态验证码。|Enter administrator mode before generating a code.|認証コードの生成前に管理者モードに入ってください。|Vor Codeerzeugung den Administratormodus öffnen.
只有用户本人可生成动态验证码。|Only the user may generate their code.|本人のみ認証コードを生成できます。|Nur der Nutzer selbst darf seinen Code erzeugen.
平台管理账号不能直接进入用户管理模式。|The platform account cannot directly enter a user's administrator mode.|プラットフォーム管理アカウントはユーザーの管理者モードに直接入れません。|Das Plattformkonto kann nicht direkt in den Verwaltungsmodus eines Nutzers wechseln.
平台密码请由所有者在服务端维护。|The owner must maintain the platform password server-side.|プラットフォームのパスワードは所有者がサーバー側で管理してください。|Eigentümer muss Plattformpasswort serverseitig verwalten.
尝试过于频繁，请15分钟后重试。|Too many attempts. Retry in 15 minutes.|試行回数が多すぎます。15分後に再試行してください。|Zu viele Versuche. Nach 15 Minuten erneut versuchen.
账号服务暂不可用，操作未确认；请保留草稿，不要重新初始化。|Account service unavailable; operation unconfirmed. Keep drafts and do not reinitialize.|アカウントサービスが利用できず、操作は未確認です。下書きを保持し、再初期化しないでください。|Kontodienst nicht verfügbar; Vorgang unbestätigt. Entwürfe behalten und nicht neu initialisieren.
多账号测试版|Multi-account test release|複数アカウントのテスト版|Mehrkonten-Testversion
新增用户名、登录密码与激活码注册，登录密码可与模式密码重复。|Added registration with username, sign-in password and activation code. Sign-in and mode passwords may match.|ユーザー名・ログインパスワード・有効化コードによる登録を追加。ログイン用とモード用のパスワードは同じでも利用できます。|Registrierung mit Benutzername, Anmeldepasswort und Aktivierungscode hinzugefügt. Anmelde- und Moduspasswörter dürfen übereinstimmen.
不同账号的申请存档和模式权限独立，新账号从空清单添加院校与专业。|Application archives and mode permissions are isolated per account. New accounts start empty and can add universities and programs.|出願データとモード権限をアカウントごとに分離。新規アカウントは空の一覧から大学・専攻を追加できます。|Bewerbungsarchive und Modusrechte sind je Konto getrennt. Neue Konten starten leer und können Hochschulen und Studiengänge hinzufügen.
新增账号登录密码修改与账号级录取分享，旧存档采用受控迁移保留原文。|Added account sign-in password changes and account-scoped admission sharing. Existing archives use controlled migration preserving original data.|ログインパスワード変更とアカウント別合格共有を追加。旧データは原文を保持して管理された移行を行います。|Konto-Anmeldepasswortänderung und kontobezogene Zusagefreigabe hinzugefügt. Bestehende Archive werden kontrolliert und unverändert migriert.
。新版本先在test验证；账号功能是否启用以部署设置为准。|. New versions are verified on test first. Account features depend on deployment settings.|。新バージョンはtestで先に検証します。アカウント機能の有効化はデプロイ設定によります。|. Neue Versionen werden zuerst auf test geprüft. Kontofunktionen hängen von den Bereitstellungseinstellungen ab.
启用多账号后，先用用户名和登录密码进入自己的账号，再选择模式。模式密码开关不取消账号隔离；初始新账号的管理密码与登录密码相同。|When accounts are enabled, sign in to your own account before choosing a mode. Mode password settings do not bypass account isolation. A new account's initial administrator password equals its sign-in password.|複数アカウント有効時は、ユーザー名とログインパスワードで本人のアカウントに入ってからモードを選びます。モード用保護の切替でアカウント分離は解除されません。初期管理者パスワードはログイン用と同じです。|Bei aktivierten Konten zuerst am eigenen Konto anmelden, dann Modus wählen. Moduspasswort-Einstellungen umgehen keine Kontotrennung. Das anfängliche Adminpasswort entspricht dem Anmeldepasswort.
关闭模式密码后，能登录该账号的人可读取完整详细数据；账号登录仍然必需。确定关闭吗？|Disabling the mode password lets anyone signed in to this account read full details. Account sign-in is still required. Disable it?|モード用保護を無効にすると、このアカウントのログイン者は全詳細を閲覧できます。アカウントログインは引き続き必要です。無効にしますか？|Ohne Moduspasswort kann jeder an diesem Konto angemeldete Nutzer alle Details lesen. Kontoanmeldung bleibt erforderlich. Deaktivieren?
关闭后，该账号登录者可读取全部详细数据；不会公开其他用户的档案。|When disabled, this account's signed-in users may read all its details. Other users' archives are not exposed.|無効にすると、このアカウントのログイン者が全詳細を閲覧できます。他のユーザーのデータは公開されません。|Ohne Schutz können angemeldete Nutzer dieses Kontos alle Details lesen. Andere Nutzerarchive werden nicht offengelegt.
`

export const accountMessages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(line => {
  const [key, en, ja, de] = line.split('|')
  return [key, [en, ja, de]]
}))
