import { RELEASE_261 } from '../data/release261'
import * as guide from '../data/release261Guide'

const rows = `
动向语言|News languages|ニュースの言語|Meldungssprachen
请选择至少一种有效的动向语言，不能重复。|Choose at least one supported news language, without duplicates.|対応するニュース言語を重複なしで1つ以上選んでください。|Mindestens eine unterstützte Meldungssprache ohne Dopplungen wählen.
可多选。动向仅显示在所选语言界面，简体中文与繁体中文互通；正文不会自动翻译。|Select one or more languages. News appears in the selected interfaces; both Chinese interfaces share news. Text is not translated automatically.|複数選択できます。記事は選択した言語に表示され、簡体字と繁体字では共通です。本文は自動翻訳されません。|Eine oder mehrere Sprachen wählen. Meldungen erscheinen in diesen Oberflächen; beide chinesischen Varianten teilen Meldungen. Texte werden nicht automatisch übersetzt.
更换难度|Change difficulty|難易度を変更|Schwierigkeit ändern
更换优先度|Change priority|優先度を変更|Priorität ändern
更换难度：{0}|Change difficulty: {0}|難易度を変更：{0}|Schwierigkeit ändern: {0}
更换优先度：{0}|Change priority: {0}|優先度を変更：{0}|Priorität ändern: {0}
专业或标签已变化，请重新选择。|The program or tag changed. Select again.|専攻またはタグが変更されました。選び直してください。|Studiengang oder Kategorie wurde geändert. Bitte erneut auswählen.
专业标签已更新。|Program tag updated.|専攻のタグを更新しました。|Kategorie des Studiengangs aktualisiert.
已选 {0} 项|{0} selected|{0}件を選択中|{0} ausgewählt
可选择一项或多项；未选择时显示全部。|Select one or more. No selection shows all.|1つ以上選択できます。未選択ならすべて表示します。|Ein oder mehrere Einträge; ohne Auswahl wird alles angezeigt.
重置此筛选|Reset this filter|このフィルターをリセット|Diesen Filter zurücksetzen
刷新状态|Refresh status|状態を更新|Status aktualisieren
正在刷新状态…|Refreshing status…|状態を更新中…|Status wird aktualisiert…
等待状态已刷新。|Waiting status refreshed.|待機状況を更新しました。|Wartestatus aktualisiert.
刷新状态失败，请稍后重试。|Could not refresh status. Please try again.|状態を更新できませんでした。後で再試行してください。|Status konnte nicht aktualisiert werden. Bitte später erneut versuchen.
你已经完成了所有推荐信的提交工作，祝你offer雨下不停！|All your recommendation letters are in. Here’s to a shower of offers!|推薦状の提出がすべて完了しました。たくさんの合格通知が届きますように！|Alle Empfehlungsschreiben sind eingereicht. Möge es Zusagen regnen!
录取主状态（第一类别）|Main admission status|合否の主ステータス（第1区分）|Hauptstatus der Zulassung
录取跟进事项（第二类别）|Admission follow-ups|出願後の対応事項（第2区分）|Weitere Zulassungsschritte
录取主状态|Main admission status|合否の主ステータス|Hauptstatus der Zulassung
录取跟进事项|Admission follow-ups|出願後の対応事項|Weitere Zulassungsschritte
录取主状态保持固定；新增录取档位用于跟进事项，不改变主状态。|Main admission statuses are fixed. New admission options are follow-ups, not main statuses.|主ステータスは固定です。追加した項目は対応事項として使い、主ステータスを変更しません。|Die Hauptstatus sind fest. Neue Zulassungsoptionen dienen der Nachverfolgung und ändern den Hauptstatus nicht.
类别：{0}|Category: {0}|区分：{0}|Kategorie: {0}
跟进事项：{0} 项|Follow-ups: {0}|対応事項：{0}件|Weitere Schritte: {0}
跟进类型|Follow-up type|対応の種類|Art des Schritts
跟进类型 {0}|Follow-up type {0}|対応の種類 {0}|Art des Schritts {0}
事项日期|Follow-up date|対応日|Datum des Schritts
事项日期 {0}|Follow-up date {0}|対応日 {0}|Datum des Schritts {0}
面试时间|Interview time|面接時刻|Uhrzeit des Gesprächs
面试时间 {0}|Interview time {0}|面接時刻 {0}|Uhrzeit des Gesprächs {0}
移除|Remove|削除|Entfernen
移除此跟进事项 {0}|Remove follow-up {0}|対応事項 {0} を削除|Schritt {0} entfernen
添加跟进事项|Add follow-up|対応事項を追加|Weiteren Schritt hinzufügen
可分别记录补充材料、笔试和面试等事项。首次添加时，未设置的主状态会变为等待中；已设置的主状态保持不变。|Record requests for documents, written tests and interviews separately. Adding an entry sets an unset main status to Waiting; an existing status stays as it is.|追加書類・筆記試験・面接などを別々に記録できます。初めて追加する際、主ステータスが未設定なら結果待ちになります。設定済みなら変更しません。|Unterlagennachforderungen, schriftliche Prüfungen und Gespräche separat erfassen. Beim Hinzufügen wird ein fehlender Hauptstatus auf „Wartend“ gesetzt; ein vorhandener Status bleibt erhalten.
填写面试日期后会在日历提醒。按你输入的日期和时间显示，不转换时区。|Dated interviews appear in the calendar. Dates and times are shown as entered, without time-zone conversion.|面接日を入力するとカレンダーに表示します。入力した日時をそのまま表示し、タイムゾーンは変換しません。|Gespräche mit Datum erscheinen im Kalender. Datum und Uhrzeit werden ohne Zeitzonenumrechnung wie eingegeben angezeigt.
最近的面试|Next interview|次の面接|Nächstes Gespräch
面试提醒|Interview reminder|面接の予定|Gesprächshinweis
面试：{0} · {1}|Interview: {0} · {1}|面接：{0} · {1}|Gespräch: {0} · {1}
面试：日期待定|Interview: date to be confirmed|面接：日付未定|Gespräch: Datum offen
时间待定|Time to be confirmed|時刻未定|Uhrzeit offen
{0}，{1} 个待办任务，含 {2} 场面试|{0}, {1} tasks including {2} interviews|{0}、タスク{1}件、面接{2}件を含む|{0}, {1} Aufgaben, darunter {2} Gespräche
请选择有效的录取主状态。|Select a valid main admission status.|有効な主ステータスを選んでください。|Einen gültigen Hauptstatus der Zulassung wählen.
录取跟进事项无效：最多50项，请检查类别、日期或时间。|Invalid admission follow-ups. Check the types, dates and times. Maximum 50 entries.|対応事項が無効です。種類・日付・時刻を確認してください。最大50件です。|Ungültige Zulassungsschritte. Art, Datum und Uhrzeit prüfen. Höchstens 50 Einträge.
只有录取环节支持录取日期与跟进事项。|Admission dates and follow-ups belong only to the admission stage.|合格日と対応事項は合否の段階にのみ記録できます。|Zulassungsdaten und weitere Schritte gehören nur zur Zulassungsphase.
确定清除「{0}」的录取状态、日期、备注与所有跟进事项吗？|Clear the admission status, dates, notes and all follow-ups for “{0}”?|「{0}」の合否、日付、メモ、対応事項をすべて消去しますか？|Zulassungsstatus, Daten, Notizen und weitere Schritte für „{0}“ löschen?
普通待办按计划日期显示；点击日期后可定位任务。计划日期不等于实际录取日期。|Ordinary tasks use their planned dates. Select a date to open a task. Planned dates are not actual admission dates.|通常のタスクは予定日で表示します。日付を選ぶとタスクを開けます。予定日は実際の合格日ではありません。|Reguläre Aufgaben erscheinen am Plandatum. Über das Datum die Aufgabe öffnen. Plan- und tatsächliches Zulassungsdatum sind nicht dasselbe.
实际费用结算|Expense settlement|実費の集計設定|Kostenabrechnung
结算币种|Settlement currency|集計通貨|Abrechnungswährung
结算币种：{0}|Settlement currency: {0}|集計通貨：{0}|Abrechnungswährung: {0}
手动结算汇率|Manual settlement rate|手入力の集計レート|Manueller Abrechnungskurs
跨币折算使用手动汇率。|Cross-currency totals use manual rates.|通貨換算には手動レートを使います。|Für Währungsumrechnungen gelten manuelle Kurse.
同币种付款直接计入。跨币种先用各笔付款的人民币汇率折算，再使用此处的结算汇率。未填所需汇率的付款不会计入；不改原付款金额。|Payments in this currency are counted directly. Other payments are converted using their recorded CNY rate and then the settlement rate here. Missing required rates exclude the payment; original amounts are unchanged.|同じ通貨の支払はそのまま集計します。他の通貨は各支払の人民元レートで換算し、ここで指定したレートを使います。必要なレートがなければ集計せず、元の金額は変更しません。|Zahlungen in derselben Währung werden direkt erfasst. Andere Zahlungen werden erst mit ihrem CNY-Kurs und dann mit diesem Abrechnungskurs umgerechnet. Fehlt ein erforderlicher Kurs, zählt die Zahlung nicht; der ursprüngliche Betrag bleibt unverändert.
统计全部专业已缴材料费用、报名费与押金，按计划日期分组；不代表实际付款日期，不随专业筛选变化。|Includes paid document fees, application fees and deposits for all programs. Grouped by planned dates, not payment dates, regardless of program filters.|全専攻の支払済み書類費、出願料、保証金を予定日別に集計します。実際の支払日ではなく、専攻の絞り込みにも影響されません。|Enthält bezahlte Unterlagen- und Bewerbungsgebühren sowie Anzahlungen aller Studiengänge. Gruppiert nach Plan- statt Zahlungsdaten, unabhängig von Studiengangfiltern.
结算币种或手动结算汇率无效，汇率必须大于 0。|Invalid settlement currency or rate. The rate must be greater than 0.|集計通貨またはレートが無効です。レートは0より大きくしてください。|Ungültige Abrechnungswährung oder ungültiger Kurs. Der Kurs muss größer als 0 sein.
受限费用视图包含结算设置，已停止读取。|The restricted expense view contains settlement settings and was rejected.|制限付きの費用表示に集計設定が含まれていたため、読み込みを中止しました。|Die eingeschränkte Kostenansicht enthielt Abrechnungseinstellungen und wurde abgelehnt.
公开录取视图包含私人跟进或结算设置。|The public admission view contains private follow-ups or settlement settings.|公開の合格表示に非公開の対応事項または集計設定が含まれています。|Die öffentliche Zulassungsansicht enthält private Schritte oder Abrechnungseinstellungen.
`
export const phase37Messages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(line => {
  const [key, en, ja, de] = line.split('|')
  return [key, [en, ja, de] as const]
}))

Object.assign(phase37Messages, {
  [guide.LANGUAGE261_GUIDE]: ['The first visit uses the preferred system language reported by the browser. Simplified Chinese, Traditional Chinese, English, Japanese and German are supported; other languages use English. Changing the language at the top saves your choice in this browser. University and program names, notes and custom labels retain their original text.', '初回はブラウザーに設定された優先言語を使います。簡体字・繁体字・英語・日本語・ドイツ語に対応し、それ以外は英語です。ページ上部で切り替えると、このブラウザーに選択を保存します。大学名、専攻名、メモ、独自ラベルは原文のままです。', 'Beim ersten Besuch zählt die vom Browser gemeldete bevorzugte Systemsprache. Unterstützt werden vereinfachtes und traditionelles Chinesisch, Englisch, Japanisch und Deutsch; sonst wird Englisch verwendet. Die manuelle Auswahl oben bleibt in diesem Browser gespeichert. Hochschulen, Studiengänge, Notizen und eigene Namen behalten ihren Originaltext.'],
  [guide.NEWS261_GUIDE]: ['Submissions and moderation can select one or more news languages. A new draft defaults to the current interface language. Articles and unread dots appear only in matching languages, with both Chinese interfaces sharing news. Older untagged news appears in Chinese. Text is not translated; green means favorable, blue neutral and red unfavorable.', '投稿・審査でニュースの言語を複数選択できます。新規下書きの初期値は現在の表示言語です。記事と未読マークは該当する言語だけに表示し、簡体字と繁体字では共有します。言語未設定の旧記事は中国語で表示します。本文は自動翻訳されず、好材料は緑、中立は青、悪材料は赤です。', 'Für Beiträge und Moderation eine oder mehrere Meldungssprachen wählen. Neue Entwürfe übernehmen zunächst die aktuelle Sprache. Artikel und Lesemarker erscheinen nur in passenden Sprachen; beide chinesischen Oberflächen teilen sie. Alte unmarkierte Meldungen erscheinen auf Chinesisch. Keine automatische Übersetzung. Grün bedeutet positiv, Blau neutral, Rot negativ.'],
  [guide.MAP261_GUIDE]: ['The departure city is remembered per account in this browser. After upgrading, signed-in accounts need to choose again once. Read-only visitors can choose temporarily without saving a city or using the signed-in account’s preference.', '出発地はこのブラウザー内でアカウントごとに記憶します。更新後はログインして一度選び直してください。閲覧用共有では一時的に選択でき、都市を保存せずログイン中の設定も読みません。', 'Der Abreiseort wird in diesem Browser pro Konto gespeichert. Nach dem Update einmal neu wählen. In der Nur-Lese-Freigabe ist eine temporäre Auswahl möglich; sie wird nicht gespeichert und nutzt nicht den Ort des angemeldeten Kontos.'],
  [guide.TAG261_GUIDE]: ['Administrators can click a difficulty or priority tag in the planning table. On phones, the same controls sit on each program card. Choose and save a new tag without opening configuration. Other programs and stages are unchanged.', '管理者は計画表で難易度・優先度のタグをクリックできます。スマートフォンでは専攻カード内にあります。大学設定を開かず、新しいタグを選んで保存できます。他の専攻や段階は変わりません。', 'Administratoren können in der Planung auf Schwierigkeit oder Priorität klicken, mobil direkt auf der Studiengangkarte. Neue Kategorie wählen und speichern, ohne die Konfiguration zu öffnen. Andere Studiengänge und Phasen bleiben unverändert.'],
  [guide.ADMISSION261_GUIDE]: ['The main admission statuses are Waiting, WL, Offer and Rejected. Use Add follow-up to record separate document requests, written tests, interviews or custom steps with their own dates. Interviews can also have a time. Follow-ups do not change an existing main status. Legacy secondary statuses become Waiting plus a follow-up, with the existing date but no guessed time. Notes protection hides follow-ups.', '主ステータスは結果待ち・WL・合格・不合格です。「対応事項を追加」で追加書類、筆記試験、面接、独自項目と日付を個別に記録でき、面接には時刻も入力できます。設定済みの主ステータスは変わりません。旧ステータスは結果待ちと対応事項に分け、日付を維持し時刻を推測しません。メモ保護時は対応事項を非表示にします。', 'Die Hauptstatus lauten Wartend, WL, Zusage und Ablehnung. Unterlagennachforderungen, schriftliche Prüfungen, Gespräche und eigene Schritte lassen sich mit eigenem Datum separat erfassen; Gespräche auch mit Uhrzeit. Ein gesetzter Hauptstatus bleibt bestehen. Frühere Nebenstatus werden zu „Wartend“ plus einem Schritt mit vorhandenen Datum, ohne erfundene Uhrzeit. Notizschutz blendet weitere Schritte aus.'],
  [guide.WAITING261_GUIDE]: ['Waiting sort and Edit project order are in the same toolbar. Refresh status, next to Celebrate, re-reads the current archive without writing to it. On phones, open the waiting panel first.', '待機順とプロジェクト順の編集は同じ操作列にあります。「お祝い」の隣の「状態を更新」は書き込まずに現在の記録を読み直します。スマートフォンでは先に待機ウィンドウを開きます。', 'Wartesortierung und Reihenfolge bearbeiten teilen sich eine Leiste. „Status aktualisieren“ neben „Feiern“ liest das aktuelle Archiv neu, ohne zu schreiben. Auf dem Handy vorher die Warteansicht öffnen.'],
  [guide.RECOMMENDATION261_GUIDE]: ['If at least one program exists and every recommendation stage is marked All submitted, the board shows a congratulatory message. It does not change individual recommender checkboxes.', '専攻が1件以上あり、すべての推薦状の段階が提出完了の場合はボードにお祝いを表示します。各推薦者のチェック状態は変更しません。', 'Gibt es mindestens einen Studiengang und stehen alle Empfehlungsphasen auf „Alle eingereicht“, zeigt die Übersicht einen Glückwunsch. Die Häkchen einzelner Empfehlungsgeber werden nicht geändert.'],
  [RELEASE_261.title]: ['Two-tier admission status and workspace improvements', '合否の2段階管理と操作の改善', 'Zulassung in zwei Ebenen und einfachere Bedienung'],
  [RELEASE_261.changes[0]]: ['The first visit uses the preferred system language, with English for unsupported languages. Manual choices are remembered. The sign-in button aligns with the three entry buttons below.', '初回はシステムの優先言語を使用し、非対応なら英語になります。手動選択を記憶します。ログインボタンの幅を下の3ボタンの列に合わせました。', 'Der erste Besuch verwendet die bevorzugte Systemsprache oder Englisch, falls sie nicht unterstützt wird. Manuelle Auswahl bleibt gespeichert. Die Anmeldetaste ist an den drei Einstiegen darunter ausgerichtet.'],
  [RELEASE_261.changes[1]]: ['Choose one or more news languages, with the current language preselected. Both Chinese variants share articles. Articles and unread dots follow the selected languages; green, blue and red mark favorable, neutral and unfavorable news.', '表示中の言語を初期値として、ニュースの言語を複数選択できます。簡体字・繁体字で共有し、記事と未読マークは対応言語に表示します。好材料は緑、中立は青、悪材料は赤です。', 'Eine oder mehrere Meldungssprachen wählen; die aktuelle Sprache ist vorausgewählt. Beide chinesischen Varianten teilen Beiträge. Meldungen und Lesemarker folgen den Sprachen; Grün, Blau und Rot stehen für positiv, neutral und negativ.'],
  [RELEASE_261.changes[2]]: ['The map remembers each account’s departure city separately in this browser. Switching accounts no longer inherits the previous city.', '地図の出発都市をこのブラウザー内でアカウントごとに記憶します。切り替えても別アカウントの都市を引き継ぎません。', 'Die Karte speichert den Abreiseort je Konto separat in diesem Browser. Beim Kontowechsel wird der vorige Ort nicht übernommen.'],
  [RELEASE_261.changes[3]]: ['Change difficulty or priority directly in stage planning. University, priority and difficulty support multi-select filters. The recommendation board celebrates when all programs are marked All submitted.', '計画表から難易度・優先度を直接変更でき、大学・優先度・難易度を複数選択で絞り込めます。全専攻の推薦状が提出完了になるとボードでお祝いを表示します。', 'Schwierigkeit und Priorität direkt in der Planung ändern. Hochschulen, Prioritäten und Schwierigkeiten lassen sich mehrfach auswählen. Sind alle Empfehlungen eingereicht, erscheint ein Glückwunsch.'],
  [RELEASE_261.changes[4]]: ['Main admission status is separate from document requests, written tests and interviews. Scheduled interviews stand out in the calendar and waiting area, with available university marks. Sort is in the waiting toolbar; Refresh status is next to Celebrate.', '主ステータスと追加書類・筆記試験・面接を分けました。面接予定はカレンダーと待機欄で強調し、大学マークを残します。待機順を操作列に移し、「お祝い」の隣に「状態を更新」を追加しました。', 'Hauptstatus und weitere Schritte wie Unterlagen, Prüfungen und Gespräche sind getrennt. Gesprächstermine fallen im Kalender und in der Warteansicht auf, mit verfügbaren Hochschulzeichen. Sortierung und Statusaktualisierung neben „Feiern“ liegen in der Bedienleiste.'],
  [RELEASE_261.changes[5]]: ['Set the expense settlement currency under Recommendation options. All 20 existing currencies are supported, with manual exchange rates. Both manuals and all five languages are updated. No new dependencies.', '推薦者の選択肢で実費の集計通貨を設定。既存の20通貨すべてに対応し、換算は手動レートです。両説明書と5言語を更新しました。依存関係の追加はありません。', 'Abrechnungswährung unter Empfehlungsoptionen einstellen. Alle 20 vorhandenen Währungen werden unterstützt; Umrechnung bleibt manuell. Beide Handbücher und fünf Sprachen sind aktualisiert, ohne neue Abhängigkeiten.'],
})
