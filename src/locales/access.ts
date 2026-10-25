const rows = `
显示密码|Show password|パスワードを表示|Passwort anzeigen
隐藏密码|Hide password|パスワードを隠す|Passwort verbergen
进入管理员模式|Enter administrator mode|管理者モードへ|Administratormodus öffnen
进入详细模式|Enter detailed view|詳細モードへ|Detailansicht öffnen
返回主页|Return to home|ホームに戻る|Zur Startseite
退出管理权限后，可返回主页或免密进入详细模式。|After leaving administrator mode, return home or enter read-only details without a viewer password.|管理権限を終了後、ホームに戻るか閲覧パスワードなしで詳細モードに入れます。|Nach Beenden der Verwaltung zur Startseite oder ohne Lesepasswort in die Detailansicht wechseln.
详细模式需要密码|Require a password for detailed view|詳細モードにパスワードを要求|Passwort für Detailansicht erforderlich
保存访问设置|Save access settings|アクセス設定を保存|Zugriffseinstellungen speichern
保存设置|Save settings|設定を保存|Einstellungen speichern
已设置查看密码。留空表示只保存访问开关；填写则同时更新密码。|Viewer password configured. Leave blank to save only the access switch; fill both fields to update it too.|閲覧パスワード設定済み。空欄ならアクセス設定のみ保存し、入力するとパスワードも更新します。|Lesepasswort eingerichtet. Leer lassen, um nur den Zugriffsschalter zu speichern; Ausfüllen aktualisiert auch das Passwort.
尚未设置查看密码；开启保护前必须填写。|No viewer password is configured. Enter one before enabling protection.|閲覧パスワードが未設定です。保護を有効にする前に入力してください。|Kein Lesepasswort eingerichtet. Vor Aktivierung des Schutzes eingeben.
请输入至少 6 位管理员密码。|Enter an administrator password of at least 6 characters.|6文字以上の管理者パスワードを入力してください。|Mindestens 6 Zeichen für das Adminpasswort eingeben.
查看密码需为 6–256 位。|The viewer password must be 6–256 characters.|閲覧パスワードは6～256文字で入力してください。|Das Lesepasswort muss 6–256 Zeichen lang sein.
免密查看 · 完整只读进度|No password · Full read-only access|パスワード不要 · 全情報の閲覧|Ohne Passwort · Vollständige Leseansicht
关闭后，任何人均可读取详细数据（含备注、金额和备份）；编辑仍需管理员密码。|When disabled, anyone can read all details, including notes, amounts and backups. Editing still requires the administrator password.|無効にするとメモ・金額・バックアップを含む詳細が誰でも閲覧可能になります。編集には管理者パスワードが必要です。|Ohne Schutz kann jeder Details einschließlich Notizen, Beträgen und Backups lesen. Bearbeiten erfordert weiterhin das Adminpasswort.
关闭密码将允许任何人查看全部详细数据，包括备注、金额及导出备份。确定关闭吗？|Disabling the password lets anyone read all details, including notes, amounts and exported backups. Disable it?|無効にするとメモ・金額・バックアップを含む全詳細が誰でも閲覧可能になります。無効にしますか？|Ohne Passwort kann jeder alle Details, Notizen, Beträge und Backups lesen. Wirklich deaktivieren?
关闭密码将公开全部详细数据，请先确认。|Confirm public access to all detailed data before disabling the password.|パスワードを無効にする前に、全詳細の公開を確認してください。|Vor Deaktivierung die Veröffentlichung aller Details bestätigen.
请先设置查看密码，再开启密码保护。|Set a viewer password before enabling password protection.|保護を有効にする前に閲覧パスワードを設定してください。|Vor Aktivierung des Schutzes ein Lesepasswort festlegen.
访问设置已变化，请重新打开设置后重试。|Access settings changed. Reopen settings and try again.|アクセス設定が変更されました。開き直して再試行してください。|Zugriffseinstellungen geändert. Erneut öffnen und nochmals versuchen.
查看密码设置无效。|Invalid viewer password settings.|閲覧パスワード設定が無効です。|Ungültige Lesepassworteinstellungen.
查看密码或访问设置已保存，管理员密码与申请数据不变。|Viewer password or access settings saved. Administrator password and application data are unchanged.|閲覧パスワードまたはアクセス設定を保存しました。管理者パスワードと出願データは変更しません。|Lesepasswort oder Zugriffseinstellungen gespeichert. Adminpasswort und Bewerbungsdaten bleiben unverändert.
只有管理员可修改数据或访问设置。|Only administrators can change data or access settings.|データやアクセス設定の変更は管理者のみ可能です。|Nur Administratoren können Daten oder Zugriffseinstellungen ändern.
模式与密码完善|Modes and password controls|モードとパスワード機能の改善|Modi und Passwortfunktionen
新增密码眼睛切换、详细转管理验证，以及管理员退出到主页或免密只读详细模式。|Added password visibility controls, authenticated switching to administrator mode and administrator sign-out to home or read-only details.|パスワード表示切替、認証付き管理者切替、ホームまたは閲覧専用詳細へのログアウトを追加。|Passwortanzeige, authentifizierter Wechsel zur Verwaltung und Abmeldung zur Startseite oder Leseansicht hinzugefügt.
管理员可开关详细模式密码保护，默认开启；关闭前须确认公开全部详细数据。|Administrators can toggle detailed-view password protection, enabled by default. Disabling requires confirmation of public access to all details.|詳細モードのパスワード保護を管理者が切替可能。既定は有効で、無効化には全詳細の公開確認が必要です。|Administratoren können den standardmäßig aktiven Passwortschutz umschalten. Deaktivieren erfordert Bestätigung der Veröffentlichung aller Details.
精简主页说明，保留必要的访问风险提示；不改变原有申请数据和密码。|Simplified home-page text while keeping access-risk warnings. Existing application data and passwords are unchanged.|ホームの説明を簡素化し、必要なアクセスリスク警告を保持。既存データとパスワードは変更しません。|Startseitentexte vereinfacht, Zugriffswarnungen beibehalten. Vorhandene Bewerbungsdaten und Passwörter bleiben unverändert.
管理员可编辑；详细模式默认需独立查看密码且只读，管理员可关闭密码保护；录取模式仅公开当前Offer的名称、录取日期和修改时间。|Administrators may edit. Detailed view is read-only and password-protected by default; administrators may disable protection. Admission view shows only current Offer names, dates and update times.|管理者は編集可能。詳細モードは既定で閲覧パスワードが必要な閲覧専用で、管理者が保護を無効化できます。合格モードは現在の合格名・日付・更新日時のみ表示します。|Administratoren dürfen bearbeiten. Details sind standardmäßig passwortgeschützt und nur lesbar; Administratoren können den Schutz deaktivieren. Die Zulassungsansicht zeigt nur aktuelle Zusagen und Datumsangaben.
密码框右侧眼睛可显示或隐藏本次输入。详细模式可验证管理密码后进入管理员；管理员登出可返回主页或免查看密码进入只读详细模式，管理权限随即撤销。|The eye reveals or hides the current input. Detailed viewers can enter administrator mode after password verification. Administrators can sign out to home or read-only details without a viewer password; administrator rights are revoked.|入力欄右端の目で表示を切替。詳細モードから管理者パスワードで管理者へ移動できます。管理者はホームまたは閲覧専用詳細へログアウトでき、管理権限は撤回されます。|Das Auge zeigt oder verbirgt die aktuelle Eingabe. Aus Details nach Passwortprüfung zur Verwaltung wechseln. Bei Abmeldung zur Startseite oder Leseansicht werden Verwaltungsrechte widerrufen.
在“设置查看密码”中调整“详细模式需要密码”，一次保存访问开关和新查看密码。关闭后备注、金额及备份均可公开读取；重新开启需先设置查看密码，并使旧查看会话失效。|In viewer password settings, adjust protection and save the access switch and any new viewer password together. Disabling makes notes, amounts and backups public. Re-enabling requires a viewer password and expires old viewer sessions.|閲覧パスワード設定で保護を切替え、アクセス設定と新しい閲覧パスワードをまとめて保存します。無効化でメモ・金額・バックアップも公開。再有効化には閲覧パスワードが必要で、旧閲覧セッションは失効します。|Im Lesepasswortdialog Schutz, Zugriffsschalter und neues Lesepasswort gemeinsam speichern. Ohne Schutz sind Notizen, Beträge und Backups öffentlich. Erneute Aktivierung benötigt ein Lesepasswort und beendet alte Lesesitzungen.
已验证版本|Verified version|検証済みバージョン|Geprüfte Version
`

export const accessMessages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(line => {
  const [key, en, ja, de] = line.split('|')
  return [key, [en, ja, de]]
}))
