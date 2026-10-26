const rows = `
网推多选项|Recommendation items|推薦の複数選択項目|Empfehlungselemente
第一步：进入管理员模式设置密码|Step 1: open Administrator mode to set up passwords|ステップ1：管理者モードでパスワードを設定|Schritt 1: Passwörter im Administratormodus einrichten
请先完成密码设置，再使用完整的查看与分享功能。|Set up passwords first to use full viewing and sharing.|閲覧・共有をすべて使う前にパスワードを設定してください。|Zuerst Passwörter einrichten, um alle Lese- und Freigabefunktionen zu nutzen.
立即进入管理员模式|Open Administrator mode now|今すぐ管理者モードへ|Jetzt Administratormodus öffnen
欢迎使用！开始之前，请先完成密码设置。|Welcome! Set up your passwords before getting started.|ようこそ！利用前にパスワードを設定してください。|Willkommen! Richte zuerst deine Passwörter ein.
新注册账号的初始管理员模式密码与注册时的登录密码相同；若已修改，请使用当前管理员密码。|For new accounts, the initial mode password is the login password chosen at registration. If changed, use the current administrator password.|新規アカウントの管理者モード初期パスワードは登録時のログインパスワードです。変更済みなら現在の管理者パスワードを使ってください。|Bei neuen Konten ist das anfängliche Moduspasswort das bei der Registrierung gewählte Loginpasswort. Nach einer Änderung das aktuelle Adminpasswort verwenden.
进入管理员模式，验证管理员密码。|Open Administrator mode and verify its password.|管理者モードで管理者パスワードを確認します。|Administratormodus öffnen und dessen Passwort prüfen.
设置独立查看密码，或明确确认关闭查看保护。|Set a separate viewer password, or explicitly confirm disabling viewing protection.|専用閲覧パスワードを設定するか、保護解除を明示的に確認します。|Eigenes Lesepasswort setzen oder das Abschalten des Leseschutzes ausdrücklich bestätigen.
完成后开始添加专业、查看与分享申请。|Then add programs, view and share your applications.|設定後、専攻の追加・出願の閲覧・共有を始められます。|Danach Studiengänge hinzufügen und Bewerbungen ansehen oder teilen.
稍后设置|Set up later|後で設定|Später einrichten
可在“高级管理员配置 → 网推多选项”中新增、改名或删除选项。|Add, rename or delete items under Advanced settings → Recommendation items.|高度な管理者設定 → 推薦の複数選択項目で追加・改名・削除できます。|Elemente unter Erweiterte Einstellungen → Empfehlungselemente hinzufügen, umbenennen oder löschen.
已解决|Resolved|解決済み|Erledigt
待处理|Pending|未対応|Offen
删除|Delete|削除|Löschen
永久删除这条用户反馈？此操作无法撤销。|Permanently delete this feedback? This cannot be undone.|このご意見を完全に削除しますか？元に戻せません。|Dieses Feedback endgültig löschen? Dies kann nicht rückgängig gemacht werden.
反馈处理失败，请刷新后重试。|Could not update feedback. Refresh and retry.|ご意見を更新できません。再読込して再試行してください。|Feedback konnte nicht aktualisiert werden. Aktualisieren und erneut versuchen.
反馈列表已变化，请刷新后重试。|Feedback has changed. Refresh and retry.|ご意見一覧が変更されました。再読込して再試行してください。|Feedbackliste geändert. Aktualisieren und erneut versuchen.
反馈标识无效。|Invalid feedback ID.|ご意見IDが無効です。|Ungültige Feedback-ID.
反馈不存在或已删除。|Feedback not found or already deleted.|ご意見が存在しないか削除済みです。|Feedback nicht gefunden oder bereits gelöscht.
请确认永久删除这条反馈。|Confirm permanent deletion of this feedback.|ご意見の完全削除を確認してください。|Endgültiges Löschen dieses Feedbacks bestätigen.
首次使用引导与高级配置整合|First-use guidance and unified advanced settings|初回ガイドと高度な設定の統合|Erststart-Anleitung und gebündelte Einstellungen
网推多选项整合到高级管理员配置，与院校、标签和档位共用草稿、保存与取消。|Recommendation items now share one advanced-settings draft, save and cancel flow with programs, tags and levels.|推薦の選択肢を高度な管理者設定に統合し、専攻・タグ・段階と下書き、保存、キャンセルを共用します。|Empfehlungselemente sind in die erweiterten Einstellungen integriert und teilen Entwurf, Speichern und Abbrechen mit Studiengängen, Tags und Stufen.
首次注册并登录后立即显示第一步密码设置引导，可直接验证管理员密码并进入设置。|A first-step password setup dialog opens immediately after registration and sign-in, with a direct path through administrator password verification.|登録・ログイン直後にパスワード設定の初回ガイドを表示し、管理者パスワード確認から直接設定へ進めます。|Direkt nach Registrierung und Anmeldung erscheint die Passwortanleitung mit direktem Weg über die Adminpasswortprüfung zu den Einstellungen.
高级管理员配置的“网推多选项”可新增、改名或删除缺少项；与其他页签共用草稿，点击“保存配置”统一生效，取消不保存。|Add, rename or delete recommendation items in the advanced-settings tab. All tabs share one draft; Save settings applies everything and Cancel changes nothing.|高度な管理者設定の推薦項目で追加・改名・削除できます。全タブで下書きを共用し、設定保存で一括反映、キャンセルで破棄します。|Empfehlungselemente im entsprechenden Tab der erweiterten Einstellungen hinzufügen, umbenennen oder löschen. Alle Tabs teilen einen Entwurf; Einstellungen speichern übernimmt alles, Abbrechen verwirft alles.
首次注册并登录时会立即弹出“第一步：进入管理员模式设置密码”。点击立即进入并验证管理密码后设置查看密码；稍后设置或刷新不会清除尚未完成的引导。|After registration and sign-in, the first-step password dialog opens immediately. Open Administrator mode, verify its password and set a viewer password. Deferring or refreshing does not complete the setup.|登録・ログイン直後に初回パスワード設定を表示します。管理者モードでパスワードを確認して閲覧パスワードを設定します。後回しや再読込では完了になりません。|Nach Registrierung und Anmeldung öffnet sich sofort die Passwortanleitung. Administratormodus öffnen, Passwort prüfen und Lesepasswort setzen. Aufschieben oder Neuladen schließt die Einrichtung nicht ab.
意见反馈|Feedback|ご意見|Feedback
反馈内容|Feedback message|ご意見の内容|Feedbacktext
发送反馈|Send feedback|送信|Feedback senden
正在发送…|Sending…|送信中…|Wird gesendet…
向管理员提交修改建议。反馈附带当前用户名，仅管理员可见；请勿填写密码或令牌。|Send suggestions to the administrator. Your username is included; only the administrator can read them. Do not include passwords or tokens.|管理者に改善案を送信します。ユーザー名が添付され、管理者のみ閲覧できます。パスワードやトークンは記入しないでください。|Sende Verbesserungsvorschläge an die Verwaltung. Dein Benutzername wird mitgesendet; nur die Verwaltung kann sie lesen. Keine Passwörter oder Token angeben.
反馈已发送，管理员可看到你的用户名与意见。|Feedback sent with your username.|ユーザー名を添えて送信しました。|Feedback mit deinem Benutzernamen gesendet.
反馈提交失败，请保留内容后重试。|Feedback could not be confirmed. Keep your text and retry.|送信を確認できません。内容を保存して再試行してください。|Feedback nicht bestätigt. Text sichern und erneut versuchen.
用户反馈|User feedback|ユーザーのご意見|Benutzerfeedback
刷新反馈|Refresh feedback|ご意見を再読込|Feedback aktualisieren
正在读取反馈…|Loading feedback…|読込中…|Feedback wird geladen…
暂无用户反馈。|No feedback yet.|ご意見はまだありません。|Noch kein Feedback.
加载更多反馈|Load more feedback|さらに読み込む|Weiteres Feedback laden
反馈读取失败。|Could not load feedback.|読み込めませんでした。|Feedback konnte nicht geladen werden.
注销账号|Delete account|アカウント削除|Konto löschen
永久注销账号|Permanently delete account|アカウントを完全に削除|Konto endgültig löschen
此操作不可撤销：你的账号和申请档案将被删除，所有登录与分享立即失效。请先导出备份；用户名不再开放注册。已提交的意见反馈会保留给管理员。|This cannot be undone: your account and application data will be deleted and all sessions and sharing revoked. Export a backup first. The username stays reserved. Submitted feedback is retained for the administrator.|元に戻せません。アカウントと出願データを削除し、全ログインと共有を失効させます。先にバックアップしてください。ユーザー名は再登録できません。送信済みのご意見は管理者側に残ります。|Unwiderruflich: Konto und Bewerbungsdaten werden gelöscht, alle Sitzungen und Freigaben widerrufen. Zuerst Backup exportieren. Der Benutzername bleibt reserviert. Gesendetes Feedback bleibt bei der Verwaltung.
输入完整用户名|Enter your full username|ユーザー名を完全入力|Vollständigen Benutzernamen eingeben
我理解永久注销不可恢复，已保留所需备份。|I understand deletion is permanent and have saved the backups I need.|削除は復元できないと理解し、必要なバックアップを保存しました。|Ich verstehe, dass die Löschung endgültig ist, und habe benötigte Backups gesichert.
验证并继续注销|Verify and continue|確認して続行|Prüfen und fortfahren
最后确认：永久删除本人账号？|Final confirmation: permanently delete your account?|最終確認：自分のアカウントを完全に削除しますか？|Letzte Bestätigung: eigenes Konto endgültig löschen?
这不是退出登录。确认后无法恢复账号或申请档案。|This is not signing out. Your account and application data cannot be restored after confirmation.|ログアウトではありません。確定後はアカウントと出願データを復元できません。|Dies ist keine Abmeldung. Nach Bestätigung sind Konto und Bewerbungsdaten nicht wiederherstellbar.
取消，不注销|Cancel, keep account|削除せずキャンセル|Abbrechen, Konto behalten
重新验证|Verify again|再確認|Erneut prüfen
最终确认，永久注销|Confirm permanent deletion|完全削除を確定|Endgültige Löschung bestätigen
正在注销…|Deleting account…|削除中…|Konto wird gelöscht…
注销验证失败，账号未注销。|Verification failed; account not deleted.|確認に失敗しました。削除していません。|Prüfung fehlgeschlagen; Konto nicht gelöscht.
注销未确认，请重试。|Deletion not confirmed. Retry.|削除を確認できません。再試行してください。|Löschung nicht bestätigt. Erneut versuchen.
账号已永久注销。|Your account has been permanently deleted.|アカウントを完全に削除しました。|Dein Konto wurde endgültig gelöscht.
账号已禁用，所有访问已撤销；档案清理由管理员继续处理。|Account disabled and all access revoked. The administrator will complete data cleanup.|アカウントを無効化し、全アクセスを取り消しました。データ削除は管理者が続行します。|Konto deaktiviert, alle Zugriffe widerrufen. Die Verwaltung schließt die Datenbereinigung ab.
首次使用：请先进入管理员模式设置密码|First use: open Administrator mode to set up passwords|初回利用：管理者モードでパスワードを設定してください|Erststart: Passwörter im Administratormodus einrichten
初始管理员模式密码与注册时的登录密码相同。进入后打开“设置查看密码”，设置独立查看密码，或明确确认关闭查看保护，才能使用完整查看与分享功能。登录密码和模式密码分别管理。|The initial mode password is your registration password. Open “Set viewer password” in Administrator mode and set a separate viewer password, or explicitly disable protection, to use full viewing and sharing. Login and mode passwords are managed separately.|管理者モードの初期パスワードは登録時のログインパスワードです。管理者モードの「閲覧パスワード設定」で専用パスワードを設定するか、保護解除を明示的に確認すると閲覧・共有をすべて利用できます。ログインとモードのパスワードは別管理です。|Das anfängliche Moduspasswort entspricht deinem Registrierungspasswort. Unter „Lesepasswort festlegen“ im Administratormodus ein eigenes Lesepasswort setzen oder den Schutz ausdrücklich deaktivieren, um alle Lese- und Freigabefunktionen zu nutzen. Login- und Moduspasswörter werden getrennt verwaltet.
已禁用，待清理|Disabled, cleanup pending|無効化済み・削除待ち|Deaktiviert, Bereinigung ausstehend
重试清理|Retry cleanup|削除を再試行|Bereinigung wiederholen
等待与 Offer 用时|Waiting & time to Offer|待機日数と合格までの日数|Wartezeit und Zeit bis zur Zusage
美好即将抵达......|Good things are on their way......|素敵な知らせはもうすぐ......|Gute Nachrichten sind unterwegs......
设置等待起点|Set waiting start|待機の起点を設定|Wartebeginn festlegen
调整等待起点|Adjust waiting start|起点を変更|Wartebeginn anpassen
按每个专业选定环节的日期计时；Offer 后冻结，拒信不显示。|Count from each program’s selected stage date; freeze on Offer and hide on rejection.|専攻ごとに選んだ段階の日付から計算。合格で固定し、不合格では非表示。|Ab dem gewählten Phasendatum je Studiengang zählen; bei Zusage einfrieren, bei Absage ausblenden.
已等待 {0} 天|Waiting {0} days|待機 {0} 日|Seit {0} Tagen wartend
Offer 用时 {0} 天|Time to Offer: {0} days|合格まで {0} 日|Zeit bis zur Zusage: {0} Tage
起点日期未设置|Start date not set|起点日未設定|Startdatum nicht festgelegt
请补填实际录取日期|Enter the actual Offer date|実際の合格日を入力してください|Tatsächliches Zusagedatum ergänzen
录取日期早于起点，请检查日期|Offer date precedes the start; check the dates|合格日が起点より前です。日付を確認してください|Zusagedatum liegt vor dem Start; Daten prüfen
起点日期尚未到达|Start date is in the future|起点日はまだ先です|Startdatum liegt in der Zukunft
结束日期为标记 Offer 当天，不代表实际录取日期。|End date is when Offer was recorded, not the actual admission date.|終了日は合格を記録した日で、実際の合格日ではありません。|Enddatum ist der Tag der erfassten Zusage, nicht das tatsächliche Zusagedatum.
尚未设置等待起点。|No waiting starts configured yet.|待機の起点は未設定です。|Noch kein Wartebeginn festgelegt.
选择专业|Choose program|専攻を選択|Studiengang auswählen
计时起点|Count from|計算の起点|Zählen ab
不显示等待天数|Do not track waiting|待機日数を表示しない|Wartezeit nicht erfassen
起点使用该环节已填写的计划日期，请确认它就是你希望开始计时的日期。已冻结的 Offer 再次保存会按当前起点重新计算。|Uses that stage’s planned date. Ensure it is your intended start. Saving a frozen Offer again recalculates using the current start date.|その段階の予定日を使います。希望する起点日か確認してください。固定済みの合格を再保存すると現在の起点で再計算します。|Verwendet das Plandatum dieser Phase. Prüfe, ob es dem gewünschten Start entspricht. Erneutes Speichern einer eingefrorenen Zusage berechnet ab dem aktuellen Start neu.
所选日期：|Selected date:|選択日：|Gewähltes Datum:
旧 Offer 没有录取日期，请先在录取状态补填；不会用今天推测。|This existing Offer has no date. Enter its actual admission date first; today will not be assumed.|既存の合格日が不明です。先に実際の合格日を入力してください。今日からは推測しません。|Diese bestehende Zusage hat kein Datum. Tatsächliches Datum zuerst ergänzen; heute wird nicht angenommen.
保存等待设置|Save waiting settings|待機設定を保存|Warteeinstellungen speichern
未能保存，设置草稿已保留。|Could not save. Your settings draft is retained.|保存できません。設定の下書きは保持しています。|Speichern fehlgeschlagen. Einstellungsentwurf bleibt erhalten.
等待设置保存失败。|Could not save waiting settings.|待機設定を保存できませんでした。|Warteeinstellungen konnten nicht gespeichert werden.
逾期待办|Overdue tasks|期限超過|Überfällige Aufgaben
今日待办|Due today|今日のタスク|Heute fällig
近期紧急|Urgent soon|直近の緊急タスク|In Kürze dringend
即将到期|Due soon|まもなく期限|Bald fällig
时间较充裕|More time available|時間に余裕あり|Mehr Zeit verfügbar
红：逾期／今天 → 黄：临近 → 绿：14天及以后|Red: overdue/today → yellow: soon → green: 14+ days|赤：期限超過・今日 → 黄：近日 → 緑：14日以降|Rot: überfällig/heute → Gelb: bald → Grün: ab 14 Tagen
编辑网推选项|Edit recommendation options|推薦の選択肢を編集|Empfehlungsoptionen bearbeiten
选项名称|Option name|選択肢の名前|Optionsname
删除选项|Delete option|選択肢を削除|Option löschen
添加网推选项|Add recommendation option|推薦の選択肢を追加|Empfehlungsoption hinzufügen
保存选项|Save options|選択肢を保存|Optionen speichern
配置“部分提交缺少”的多选项。改名会同步已有选择；删除会从全部专业移除该项。保存后统一生效，取消不修改存档。|Configure missing items for partial submission. Renames update existing selections; deletion removes the item from every program. Save to apply; cancel changes nothing.|一部提出の不足項目を設定します。改名は既存の選択に反映し、削除は全専攻からその項目を外します。保存で一括反映し、キャンセルは変更しません。|Fehlende Elemente bei teilweiser Einreichung konfigurieren. Umbenennen aktualisiert Auswahlen; Löschen entfernt das Element aus allen Studiengängen. Speichern übernimmt, Abbrechen ändert nichts.
暂无选项，可添加新的缺少项。|No options. Add a missing item.|選択肢がありません。不足項目を追加できます。|Keine Optionen. Fehlendes Element hinzufügen.
删除此选项会移除 {0} 个专业的对应缺少项；保存配置后生效，确定继续？|Remove this missing item from {0} programs when settings are saved? Continue?|設定保存時に{0}専攻からこの不足項目を削除します。続けますか？|Dieses fehlende Element beim Speichern aus {0} Studiengängen entfernen? Fortfahren?
可在管理员工具栏“编辑网推选项”中新增、改名或删除选项。|Add, rename or delete options via “Edit recommendation options” in the administrator toolbar.|管理者ツールバーの「推薦の選択肢を編集」で追加・改名・削除できます。|Optionen über „Empfehlungsoptionen bearbeiten“ in der Adminleiste hinzufügen, umbenennen oder löschen.
网推选项保存失败。|Could not save recommendation options.|推薦の選択肢を保存できませんでした。|Empfehlungsoptionen konnten nicht gespeichert werden.
用户反馈与等待记录|Feedback and waiting records|ご意見と待機記録|Feedback und Wartezeiterfassung
新增用户意见反馈与强确认自主注销，注销前需重新验证登录密码。|Added user feedback and strongly confirmed self-deletion with password re-verification.|ご意見送信とログインパスワード再確認付きの本人削除を追加。|Benutzerfeedback und streng bestätigte Selbstlöschung mit erneuter Passwortprüfung hinzugefügt.
每个专业可选择计时起点，自动显示等待天数；Offer冻结用时，拒信移除等待记录。|Each program can choose a waiting start; days update automatically, freeze on Offer and disappear on rejection.|専攻ごとに待機の起点を選択。日数は自動更新し、合格で固定、不合格で削除。|Je Studiengang einen Wartebeginn wählen; Tage aktualisieren sich automatisch, frieren bei Zusage ein und entfallen bei Absage.
新增首次密码设置提醒、任务日历红绿紧张度渐变及网推多选项增删改。|Added first-use password guidance, calendar urgency colors and editable recommendation options.|初回パスワード案内、カレンダーの緊急度配色、推薦選択肢の追加・編集・削除を追加。|Erststart-Passworthinweise, Dringlichkeitsfarben im Kalender und bearbeitbare Empfehlungsoptionen hinzugefügt.
精简当前文档，旧版本规划与验证记录归档。|Simplified current documentation and archived old plans and verification records.|現行文書を整理し、旧計画・検証記録を保存。|Aktuelle Dokumentation gestrafft, alte Pläne und Prüfberichte archiviert.
在“美好即将抵达......”中逐专业选择网申、报名或网推日期；新Offer冻结起止日期，拒信删除等待设置。旧Offer缺录取日期时先补填，不推测。|Choose an application, fee or recommendation date per program under “Good things are on their way......”. New Offers freeze the dates; rejection removes waiting settings. Enter missing dates for existing Offers rather than guessing.|「素敵な知らせはもうすぐ......」で専攻ごとに出願・支払・推薦の日付を選びます。新規合格で日付を固定、不合格で削除。既存の合格日は推測せず補ってください。|Unter „Gute Nachrichten sind unterwegs......“ je Studiengang ein Bewerbungs-, Zahlungs- oder Empfehlungsdatum wählen. Neue Zusagen frieren Daten ein; Absagen entfernen die Warteeinstellung. Fehlende bestehende Zusagedaten ergänzen, nicht schätzen.
更轻盈的等待与专业列表|A lighter waiting and program view|待機・専攻一覧をすっきり表示|Kompaktere Warte- und Studiengangsansicht
模式选择卡片略微上移，日历保留待办提示并精简配色说明。|Moved the mode card slightly up and simplified the calendar legend while keeping task hints.|モード選択を少し上へ移動し、タスク案内を残してカレンダーの凡例を簡潔に。|Moduskarte leicht nach oben verschoben, Kalenderlegende bei erhaltenen Aufgabenhinweisen gestrafft.
等待卡片更名为“美好即将抵达......”，长名称单行中速滚动；专业列更紧凑，完整名称仍可查看。|Renamed the waiting panel to “Good things are on their way......”; long names scroll at a moderate speed on one line. Program columns are more compact and full names remain available.|待機欄を「素敵な知らせはもうすぐ......」に改名。長い名前は1行でゆっくりスクロールし、専攻列をコンパクトに。完全な名称も確認できます。|Wartebereich heißt nun „Gute Nachrichten sind unterwegs......“; lange Namen laufen einzeilig mit mittlerem Tempo. Kompaktere Studiengangsspalte, vollständige Namen bleiben einsehbar.
管理员工具栏“编辑网推选项”可新增、改名或删除缺少项，保存时同步所有专业引用；取消不保存。|Use “Edit recommendation options” to add, rename or delete missing items across all programs. Cancel does not save.|推薦選択肢の編集で不足項目を追加・改名・削除し、保存時に全専攻へ反映。キャンセルは保存しません。|Über „Empfehlungsoptionen bearbeiten“ fehlende Elemente für alle Studiengänge hinzufügen, umbenennen oder löschen. Abbrechen speichert nicht.
日历仅有待办的日期显示紧张度：逾期／今天红色，随距今时间渐变，14天及以后绿色；颜色不改变任务或计数。|Only task dates have urgency colors: overdue/today red, grading to green at 14+ days. Colors do not change tasks or counts.|タスクのある日だけ緊急度を表示。期限超過・今日は赤、14日以降は緑へ変化。タスクや件数は変わりません。|Nur Aufgabentage haben Dringlichkeitsfarben: überfällig/heute rot, bis ab 14 Tagen grün. Aufgaben und Zählung bleiben gleich.
登录后的账号栏可发送意见反馈或申请永久注销。注销需本人登录密码、完整用户名、不可恢复确认及最终再次确认；请先备份。|The account toolbar offers feedback and permanent deletion. Deletion requires your login password, full username and two confirmations. Back up first.|ログイン後のバーからご意見送信と完全削除が可能です。削除には本人のパスワード、完全なユーザー名と2段階確認が必要です。先にバックアップしてください。|In der Kontoleiste Feedback senden oder das Konto endgültig löschen. Löschung erfordert eigenes Loginpasswort, vollständigen Benutzernamen und zwei Bestätigungen. Zuerst sichern.
admin账号不可注销。|The admin account cannot be deleted.|adminアカウントは削除できません。|Das admin-Konto kann nicht gelöscht werden.
请完整输入本人用户名并确认永久注销。|Enter your own full username and confirm permanent deletion.|本人のユーザー名を完全入力し、永久削除を確認してください。|Eigenen vollständigen Benutzernamen eingeben und endgültige Löschung bestätigen.
登录密码不正确，账号未注销。|Incorrect login password; account not deleted.|ログインパスワードが違います。削除していません。|Loginpasswort falsch; Konto nicht gelöscht.
注销确认已变化，请重新验证。|Deletion confirmation changed. Verify again.|削除確認が更新されました。再確認してください。|Löschbestätigung geändert. Erneut prüfen.
注销确认已失效，请重新验证登录密码。|Deletion confirmation expired. Verify your password again.|削除確認が失効しました。パスワードを再確認してください。|Löschbestätigung abgelaufen. Passwort erneut prüfen.
注销确认已使用，请重新验证。|Deletion confirmation already used. Verify again.|削除確認は使用済みです。再確認してください。|Löschbestätigung bereits verwendet. Erneut prüfen.
反馈请输入1–4000字。|Enter 1–4000 characters of feedback.|ご意見は1〜4000文字で入力してください。|Feedback mit 1–4000 Zeichen eingeben.
反馈箱已满，请联系管理员。|Feedback inbox full. Contact the administrator.|ご意見箱が満杯です。管理者に連絡してください。|Feedbackeingang voll. Verwaltung kontaktieren.
反馈提交冲突，请保留内容后重试。|Feedback conflict. Keep your text and retry.|送信が競合しました。内容を保存して再試行してください。|Feedbackkonflikt. Text sichern und erneut versuchen.
反馈存储暂不可用。|Feedback storage unavailable.|ご意見の保存先が利用できません。|Feedbackspeicher nicht verfügbar.
仅普通用户可以提交反馈。|Only regular users may submit feedback.|一般ユーザーのみ送信できます。|Nur reguläre Benutzer dürfen Feedback senden.
网推选项需唯一且为1–60字，最多50项。|Use unique option names of 1–60 characters, up to 50 options.|選択肢は重複なしの1〜60文字、最大50項目です。|Eindeutige Optionsnamen mit 1–60 Zeichen, höchstens 50 Optionen.
网推选项引用无效。|Invalid recommendation option reference.|推薦の選択肢参照が無効です。|Ungültiger Verweis auf Empfehlungsoption.
等待设置无效。|Invalid waiting settings.|待機設定が無効です。|Ungültige Warteeinstellungen.
等待起点无效，拒信不能保留等待设置。|Invalid start; rejected programs cannot retain waiting settings.|起点が無効です。不合格では待機設定を保持できません。|Ungültiger Beginn; abgelehnte Studiengänge dürfen keine Warteeinstellung behalten.
Offer等待快照无效。|Invalid Offer waiting snapshot.|合格待機記録が無効です。|Ungültiger Zusage-Wartezeitschnappschuss.
公开Offer用时字段无效，不能导入私人存档。|Public Offer duration cannot be imported into private data.|公開合格日数を非公開データへ読み込めません。|Öffentliche Zusagedauer kann nicht in private Daten importiert werden.
拒信或不存在的专业不能设置等待。|Cannot track a rejected or missing program.|不合格または存在しない専攻には設定できません。|Abgelehnten oder fehlenden Studiengang nicht erfassbar.
账号已禁用，档案清理未完成；请重试清理。|Account disabled; cleanup incomplete. Retry cleanup.|無効化済みですがデータ削除は未完了です。再試行してください。|Konto deaktiviert; Bereinigung unvollständig. Erneut versuchen.
`

export const phase15Messages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(line => {
  const [key, en, ja, de] = line.split('|')
  return [key, [en, ja, de]]
}))
