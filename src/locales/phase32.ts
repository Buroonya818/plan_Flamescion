import { ADMIN_WAITING250_GUIDE, FINAL250_GUIDE, MOBILE250_GUIDE, NEWS250_GUIDE, WAITING250_GUIDE } from '../data/release250Guide'
import { WAITING_COLOR_GUIDE } from '../data/quickGuide'
import { RELEASE_NOTES } from '../data/information'

const rows = `
最终决策|Final decision|最終進路の検討|Endgültige Auswahl
最终决定|Make my final choice|最終決定|Endgültig entscheiden
最终选定 · 奔赴新程|My final choice · A new beginning|最終進路 · 新たな旅へ|Meine Wahl · Ein neuer Anfang
合计 {0} 个 Offer|{0} Offers in total|Offer 合計 {0} 件|Insgesamt {0} Zusagen
标记放弃|Mark as declined|辞退としてマーク|Als verzichtet markieren
取消标记放弃|Undo decline mark|辞退マークを解除|Verzichtsmarkierung aufheben
已标记放弃|Marked as declined|辞退マーク済み|Als verzichtet markiert
选择本专业|Choose this program|この専攻を選択|Diesen Studiengang wählen
拖动决策项目 {0}|Drag decision entry {0}|進路候補 {0} をドラッグ|Auswahleintrag {0} ziehen
保存决策顺序|Save decision order|進路の順序を保存|Auswahlreihenfolge speichern
保存决策设置|Save decision settings|進路の設定を保存|Auswahleinstellungen speichern
修改决策排序|Edit decision order|進路の順序を変更|Auswahlreihenfolge bearbeiten
点击闪金光的专业，确认你的最终选择。|Select a glowing program to confirm your final choice.|金色に光る専攻を選び、最終進路を確認してください。|Wähle einen golden leuchtenden Studiengang und bestätige deine endgültige Wahl.
只列出已获得 Offer 的专业；放弃标记不改变录取结果，灰色项目固定置底。|Only true Offers appear. Decline marks do not change admission results; gray entries stay at the bottom.|実際のOfferのみ表示します。辞退マークは合否を変えず、灰色の候補は下部に固定します。|Nur echte Zusagen erscheinen. Verzichtsmarkierungen ändern keine Zulassung; graue Einträge bleiben unten.
如需撤销，请划到页面最下面，点击“撤销最终专业”。|To undo your choice, scroll to the very bottom of the page and select “Undo final program”.|取り消す場合はページ最下部へ移動し、「最終専攻を取り消す」を押してください。|Zum Widerrufen ganz nach unten scrollen und „Endgültige Studiengangwahl aufheben“ wählen.
尚未获得 Offer，最终决策将在收到 Offer 后可用。|Final decisions become available after you receive an Offer.|Offerを受け取ると最終進路を選べます。|Die endgültige Auswahl wird nach der ersten Zusage verfügbar.
你是否最终选定本专业？|Is this your final program choice?|この専攻を最終進路に決定しますか？|Wählst du diesen Studiengang endgültig?
选定后将突出展示这个专业，并开启喜庆主题；仍可在页面最底部撤销。|This program will be highlighted with a festive theme. You can still undo it at the very bottom of the page.|この専攻を大きく表示し、お祝いのテーマに切り替えます。ページ最下部で取り消せます。|Dieser Studiengang wird im festlichen Design hervorgehoben. Die Wahl bleibt ganz unten widerrufbar.
否，继续考虑|No, keep considering|いいえ、引き続き検討|Nein, weiter überlegen
是，最终选定|Yes, make it final|はい、最終決定する|Ja, endgültig wählen
撤销最终专业|Undo final program|最終専攻を取り消す|Endgültige Studiengangwahl aufheben
确认撤销最终专业|Confirm undoing final program|最終専攻の取り消しを確認|Aufhebung der Studiengangwahl bestätigen
确定撤销最终专业？将恢复全部等待卡片和普通主题，Offer、决策排序及放弃标记会保留。|Undo your final choice? All waiting cards and the normal theme return. Offers, decision order and decline marks stay unchanged.|最終進路を取り消しますか？待機カードと通常テーマに戻り、Offer・順序・辞退マークは残ります。|Endgültige Wahl aufheben? Alle Wartekarten und das normale Design kehren zurück. Zusagen, Reihenfolge und Verzichtsmarkierungen bleiben erhalten.
最终决策保存失败。|Could not save the final decision.|最終進路を保存できませんでした。|Endgültige Auswahl konnte nicht gespeichert werden.
最终决策设置无效。|Invalid final decision settings.|最終進路の設定が無効です。|Ungültige Einstellungen der endgültigen Auswahl.
最终决策只能引用未重复的真实 Offer，最终专业不能标记放弃。|Final decisions require unique true Offers; the final choice cannot be marked declined.|実際のOfferを重複なく選んでください。最終専攻に辞退マークは付けられません。|Nur eindeutige echte Zusagen sind zulässig; die endgültige Wahl darf nicht als verzichtet markiert sein.
只能选定未放弃的 Offer。|Choose an Offer that is not marked declined.|辞退マークのないOfferを選んでください。|Wähle eine nicht als verzichtet markierte Zusage.
按每个专业选定环节的日期计时；Offer 和拒信后冻结，拒信灰色置底保留。|Count from each program’s selected stage date. Offers and rejections freeze the duration; rejections remain gray at the bottom.|専攻ごとの指定段階の日付から計測し、Offer・不合格で固定します。不合格は灰色で下部に残ります。|Ab dem gewählten Phasendatum zählen. Zusagen und Ablehnungen frieren die Dauer ein; Ablehnungen bleiben grau unten erhalten.
再接再厉 ·|Keep going ·|次への一歩 ·|Weiter geht’s ·
过程用时 {0} 天|Process took {0} days|所要日数 {0} 日|Verfahren: {0} Tage
拒信结束日期未记录|Rejection end date was not recorded|不合格の終了日は未記録です|Enddatum der Ablehnung nicht erfasst
结束日期为标记拒信当天，不推测实际收信日期。|The end date is the day rejection was marked, not an assumed letter-receipt date.|終了日は不合格を記録した日であり、実際の受信日を推測したものではありません。|Das Enddatum ist der Tag der Markierung, kein geschätztes Empfangsdatum des Bescheids.
录取结果等待快照无效。|Invalid admission-result waiting snapshot.|合否結果の待機記録が無効です。|Ungültiger Wartezeitschnappschuss zum Zulassungsergebnis.
不存在的专业不能设置等待。|Cannot track a program that does not exist.|存在しない専攻の待機は設定できません。|Ein nicht vorhandener Studiengang kann nicht erfasst werden.
涉及对象|Policy applies to|対象範囲|Geltungsbereich
该国家/地区政策|Country/region policy|国・地域全体の方針|Landes-/Regionsregelung
指定院校政策|Specific university policy|指定大学の方針|Regelung bestimmter Hochschulen
搜索涉及院校|Search affected universities|対象大学を検索|Betroffene Hochschulen suchen
知识库院校（可单选或多选）|Directory universities (one or more)|大学一覧から選択（複数可）|Verzeichnishochschulen (eine oder mehrere)
此地区或搜索结果暂无院校，可在下方自行填写。|No universities match this region or search. Enter one below.|この地域または検索条件に大学がありません。下で手入力できます。|Keine passenden Hochschulen in dieser Region oder Suche. Unten manuell ergänzen.
院校所属国家／地区|University country/region|大学の国・地域|Land/Region der Hochschule
自行填写院校|Enter a university manually|大学を手入力|Hochschule manuell eintragen
添加涉及院校|Add affected university|対象大学を追加|Betroffene Hochschule hinzufügen
移除涉及院校 {0}|Remove affected university {0}|対象大学 {0} を削除|Betroffene Hochschule {0} entfernen
涉及对象设置无效。|Invalid policy target settings.|対象範囲の設定が無効です。|Ungültige Angaben zum Geltungsbereich.
请选择或填写1–50所涉及院校。|Select or enter 1–50 affected universities.|対象大学を1～50校選択または入力してください。|1–50 betroffene Hochschulen auswählen oder eingeben.
涉及院校必须属于所选国家／地区。|Affected universities must belong to the selected countries/regions.|対象大学は選択した国・地域に属している必要があります。|Betroffene Hochschulen müssen zu den ausgewählten Ländern/Regionen gehören.
知识库院校或所属地区无效。|Invalid directory university or region.|大学一覧の大学または地域が無効です。|Ungültige Verzeichnishochschule oder Region.
自行填写的院校名称需为1–200字纯文本。|Manually entered university names must contain 1–200 plain-text characters.|手入力の大学名は1～200文字のプレーンテキストにしてください。|Manuelle Hochschulnamen müssen 1–200 Klartextzeichen enthalten.
涉及院校不能重复。|Affected universities cannot be repeated.|対象大学は重複できません。|Betroffene Hochschulen dürfen nicht doppelt vorkommen.
`
export const phase32Messages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(row => { const [key, en, ja, de] = row.split('|'); return [key, [en, ja, de]] }))

Object.assign(phase32Messages, {
  [NEWS250_GUIDE]: [
    'News can apply to a country/region or specific universities, in both submissions and moderation. For university policies, select one or more directory institutions in the selected regions, or choose the region and add a missing institution manually, up to 50. Removing a region removes its selected universities. Content and manual names are plain text; submissions still require review and are not automatically official policy or verified conclusions.',
    '最新動向は国・地域全体または指定大学を対象にでき、投稿と審査で共通です。選択地域の大学一覧から1校以上を選ぶか、不足する大学を所属地域とともに手入力して追加でき、上限50校です。地域を外すとその大学も外れます。本文と手入力名はプレーンテキストで、投稿には引き続き審査が必要です。公式方針や確認済み結論を自動で意味しません。',
    'Nachrichten gelten für ein Land/eine Region oder bestimmte Hochschulen, bei Einreichung und Prüfung gleichermaßen. Eine oder mehrere Verzeichnishochschulen der gewählten Regionen auswählen oder eine fehlende mit Region manuell ergänzen, höchstens 50. Wird eine Region entfernt, entfallen ihre Hochschulen. Text und manuelle Namen bleiben Klartext; Beiträge brauchen weiterhin Prüfung und gelten nicht automatisch als offizielle oder verifizierte Richtlinie.',
  ],
  [WAITING250_GUIDE]: [
    'The waiting panel counts from each program’s application, fee or recommendation date; the same day is zero. Offers freeze the duration. Rejections retain their timer at the bottom in darker gray with “Keep going”, elapsed process days and a grayscale crest. The rejection end date is the day it was marked, not an assumed receipt date. Older rejections without an end date never receive invented durations. Missing, future or reversed dates show explicit notices; withdrawing an admission result resumes the timer.',
    '待機パネルは出願・出願料・推薦の日付から数え、同日は0日です。Offerでは日数を固定します。不合格も計測を保持し、濃い灰色で下部に置き、「次への一歩」と所要日数、白黒の大学シンボルを表示します。終了日は不合格を記録した日で、実際の受信日を推測しません。終了日不明の旧記録に日数を作らず、日付なし・未来・逆転は明示します。合否結果を取り下げると計測を再開します。',
    'Die Warteanzeige zählt ab Bewerbungs-, Gebühren- oder Empfehlungsdatum; derselbe Tag zählt null. Zusagen frieren die Dauer ein. Ablehnungen behalten den Timer unten in dunklerem Grau mit „Weiter geht’s“, Verfahrensdauer und Graustufenwappen. Das Ende ist der Tag der Markierung, kein geschätzter Empfangstag. Alte Ablehnungen ohne Enddatum erhalten keine erfundenen Zeiten. Fehlende, zukünftige oder vertauschte Daten werden angezeigt; zurückgenommene Ergebnisse setzen die Erfassung fort.',
  ],
  [ADMIN_WAITING250_GUIDE]: [
    'In the waiting panel, select “New waiting record” and a program’s application, fee or recommendation date. Offers and rejections freeze the duration; rejected cards remain in darker gray at the bottom. Missing end dates are not invented. Explicitly saving a start again recalculates from the current source date; removing a timer still requires confirmation and never deletes the program.',
    '待機パネルの「新規待機記録」から専攻と出願・出願料・推薦の日付を選びます。Offer・不合格で日数を固定し、不合格カードは濃い灰色で下部に残ります。不明な終了日は推測しません。起点を明示的に再保存すると現在の日付で再計算します。計測削除は確認が必要で、専攻は削除しません。',
    'Im Wartebereich „Neuer Warteeintrag“ und das Bewerbungs-, Gebühren- oder Empfehlungsdatum wählen. Zusagen und Ablehnungen frieren die Dauer ein; abgelehnte Karten bleiben dunkelgrau unten. Fehlende Enddaten werden nicht erfunden. Erneutes ausdrückliches Speichern des Starts berechnet mit dem aktuellen Quelldatum neu; Timerentfernung erfordert Bestätigung und löscht keinen Studiengang.',
  ],
  [MOBILE250_GUIDE]: [
    'On phones, the waiting panel normally opens from a button into a separately scrolling window. A final choice instead appears directly as a large card. Stage planning uses program buttons with the furthest valid progress summary; open one to inspect all seven stages. Detailed view stays read-only; desktop retains the table.',
    'スマートフォンでは通常、待機入口のボタンから独立スクロール画面を開きます。最終専攻の選択後は大きなカードを直接表示します。段階計画は専攻ボタンと最も進んだ有効段階の要約で表示し、開くと7段階を確認できます。詳細モードは読み取り専用で、PCは表を維持します。',
    'Auf dem Handy öffnet sich der Wartebereich normalerweise über eine Schaltfläche in einem separat scrollenden Fenster. Eine endgültige Wahl erscheint direkt als große Karte. Die Phasenplanung nutzt Studiengangschaltflächen mit der weitesten gültigen Fortschrittszusammenfassung und öffnet alle sieben Phasen. Die Detailansicht bleibt lesend, am Desktop bleibt die Tabelle.',
  ],
  [WAITING_COLOR_GUIDE]: [
    'Waiting cards default to the school’s reviewed experimental crest theme; without a theme they fall back to sky blue, while explicit saved colors stay unchanged. Eight pastels remain selectable. Missing or future starts are gray but retain available crests. Offers are festive; rejections use darker gray and grayscale crests. Colors never change progress or business timestamps. Celebrate sits to the right of Final decision and briefly plays silent fireworks or starlight, or a static blessing with reduced motion.',
    '待機カードは確認済みの大学シンボル実験テーマを既定とし、テーマなしでは青に戻り、明示的に保存した色は維持します。8種の淡色も選べます。起点なし・未来は灰色ですが利用可能なシンボルは表示します。Offerは祝福色、不合格は濃い灰色と白黒シンボルです。色は進捗や更新時刻を変えません。最終進路の右側のお祝いは無音の花火・星光を短時間表示し、動きを減らす設定では静止祝福です。',
    'Wartekarten verwenden standardmäßig das geprüfte experimentelle Hochschuldesign, sonst Himmelblau; ausdrücklich gespeicherte Farben bleiben erhalten. Acht Pastelltöne sind wählbar. Fehlende oder zukünftige Starts sind grau, zeigen aber verfügbare Wappen. Zusagen sind festlich, Ablehnungen dunkler grau mit Graustufenwappen. Farben ändern weder Fortschritt noch Geschäftszeit. Feiern rechts neben der endgültigen Auswahl zeigt kurz lautloses Feuerwerk oder Sternenlicht, bei reduzierter Bewegung einen stillen Glückwunsch.',
  ],
  [FINAL250_GUIDE[0]]: [
    'Final decision sits between New waiting record and Celebrate and lists all true Offers, even without a timer. Cards use school colors and available crests; left-side numbers show decision order. The archive owner can drag or use arrows/Home/End, then save or cancel. Marking or unmarking a decline never changes the Offer result; declined entries turn gray and stay at the bottom. Save order and decline settings explicitly.',
    '最終進路は新規待機記録とお祝いの間にあり、計測未設定でも実際のOfferをすべて表示します。大学の色と利用可能なシンボルを使い、左の番号が順序です。所有者はドラッグ・矢印・Home／Endで並べ替え、保存または取消できます。辞退マークの変更はOfferを変えず、灰色にして下部に固定します。順序とマークは明示的に保存してください。',
    'Die endgültige Auswahl liegt zwischen neuem Warteeintrag und Feiern und zeigt alle echten Zusagen auch ohne Timer. Karten nutzen Hochschulfarben und verfügbare Wappen; links stehen Rangnummern. Der Eigentümer sortiert per Ziehen oder Pfeilen/Pos1/Ende und speichert oder verwirft. Verzichtsmarkierungen ändern keine Zusage; markierte Einträge werden grau und bleiben unten. Reihenfolge und Markierungen ausdrücklich speichern.',
  ],
  [FINAL250_GUIDE[1]]: [
    'Select the prominent red Make my final choice button; non-declined programs glow gold. Select one and confirm “Is this your final program choice?” in the red dialog. Only confirmation saves it. A large red-gold card leads, the outer waiting area and admission view highlight only this program, and overview shows its school, program, larger crest and total Offers. The workspace becomes festive with a finite silent firework show, or a static blessing under reduced motion.',
    '目立つ赤い最終決定ボタンで、辞退していない専攻が金色に光ります。1つを選び、赤い確認画面で「この専攻を最終進路に決定しますか？」に答えます。確認時だけ保存し、赤金の大きなカードを先頭に表示します。待機の外側と合格モードはこの専攻のみを強調し、概要には大学・専攻・大きなシンボル・Offer総数を表示します。作業画面は祝福テーマと有限の無音花火になり、動きを減らす設定では静止祝福です。',
    'Die auffällige rote Schaltfläche zum endgültigen Entscheiden lässt nicht verzichtete Studiengänge golden leuchten. Einen auswählen und im roten Dialog die endgültige Wahl bestätigen. Erst dann wird gespeichert. Eine große rot-goldene Karte steht oben; äußerer Wartebereich und Zulassungsansicht betonen nur diesen Studiengang. Die Übersicht zeigt Hochschule, Studiengang, größeres Wappen und Zusagensumme. Der Arbeitsbereich feiert mit endlichem lautlosem Feuerwerk oder einem stillen Glückwunsch bei reduzierter Bewegung.',
  ],
  [FINAL250_GUIDE[2]]: [
    'To undo, scroll to the very bottom of the workspace and use Undo final program, visible only after choosing, then confirm again. The normal theme and all waiting cards return; Offers, order and decline marks remain. Read-only and shared views cannot choose, decline, reorder or undo; hidden schools/programs never regain names or crests. Choices and preferences belong to each account and strict backups. Only final choice/undo updates business time, not appearance, order or decline preferences. Deleting a program or withdrawing its Offer removes an invalid final choice without selecting a replacement.',
    '取り消すには作業画面の最下部へ移動し、選択後だけ表示される最終専攻の取り消しを押して再確認します。通常テーマと全待機カードに戻り、Offer・順序・辞退マークは維持します。読み取り専用・共有では選択・辞退・並べ替え・取消はできず、非表示の大学・専攻名やシンボルも復元しません。選択と設定はアカウント別に保存し厳密なバックアップ検証を適用します。最終選択・取消のみ業務更新時刻を変え、外観・順序・辞退設定では変えません。専攻削除やOffer撤回時は無効な最終選択を解除し、代わりを自動選択しません。',
    'Zum Aufheben ganz nach unten im Arbeitsbereich scrollen, die erst nach einer Wahl sichtbare Aufhebung auswählen und erneut bestätigen. Normales Design und alle Wartekarten kehren zurück; Zusagen, Reihenfolge und Verzichtsmarkierungen bleiben. Lesende und geteilte Ansichten dürfen weder wählen noch verzichten, sortieren oder aufheben; verborgene Namen oder Wappen werden nicht wiederhergestellt. Auswahl und Einstellungen sind kontogebunden und strikt gesichert. Nur endgültige Wahl/Aufhebung ändern die Geschäftszeit, nicht Aussehen, Reihenfolge oder Markierungen. Löschen eines Studiengangs oder Zurücknehmen seiner Zusage entfernt eine ungültige Wahl ohne automatische Ersatzwahl.',
  ],
} satisfies Record<string, readonly [string, string, string]>)

const release = RELEASE_NOTES.find(note => note.version === '2.5.0')!
Object.assign(phase32Messages, {
  [release.title]: ['Final decisions, policy targets and waiting results', '最終進路・方針の対象範囲・待機結果', 'Endgültige Auswahl, Regelungsziele und Warteergebnisse'],
  [release.changes[0]]: ['News gains country/region or specific university policies. Users and platform administrators can select one or more directory schools in the chosen regions or enter missing ones manually; private review and plain text remain.', '動向は国・地域全体または指定大学の方針を選べます。投稿者と管理者は選択地域の大学を単数・複数選択し、不足分は手入力できます。非公開審査とプレーンテキストを維持します。', 'Nachrichten erhalten Landes-/Regions- oder Hochschulregelungen. Nutzer und Plattformverwaltung wählen eine oder mehrere Hochschulen passender Regionen oder ergänzen fehlende manuell; private Prüfung und Klartext bleiben.'],
  [release.changes[1]]: ['Final decision lists all true Offers with school colors and crests, numbered drag ordering and reversible decline marks. A red final-choice button and second confirmation focus waiting, overview and admission on one program with red-gold celebration and silent fireworks.', '最終進路では実際の全Offerを大学色・シンボルで表示し、番号付きドラッグ順序と解除可能な辞退マークを提供します。赤い最終決定と再確認後は待機・概要・合格モードで1専攻を強調し、赤金テーマと無音花火で祝います。', 'Die endgültige Auswahl zeigt alle echten Zusagen mit Hochschulfarben und Wappen, nummerierter Ziehreihenfolge und aufhebbaren Verzichtsmarkierungen. Rote Wahl mit zweiter Bestätigung betont einen Studiengang in Warten, Übersicht und Zulassung mit rot-goldenem Fest und lautlosem Feuerwerk.'],
  [release.changes[2]]: ['Undo the final program with a second confirmation at the very bottom. Read-only and privacy boundaries remain; account-isolated choices and preferences use strict backups and never change the original Offer fact.', '最終専攻はページ最下部で再確認して取り消せます。読み取り専用・プライバシー境界を維持し、選択と設定はアカウント別の厳密なバックアップに入り、元のOffer事実を変更しません。', 'Die endgültige Studiengangwahl lässt sich ganz unten mit zweiter Bestätigung aufheben. Lese- und Datenschutzgrenzen bleiben; kontogetrennte Auswahl und Einstellungen werden strikt gesichert und ändern keine ursprüngliche Zusage.'],
  [release.changes[3]]: ['Waiting defaults to available school themes and shows crests on gray cards too. Rejections remain at the bottom in darker gray with grayscale crests, encouragement and frozen process duration. Both manuals, README and five languages are updated without a new technology stack.', '待機は利用可能な大学テーマを既定とし、灰色カードにもシンボルを表示します。不合格も濃い灰色で下部に残し、白黒シンボル・励まし・固定所要日数を表示します。両説明書・README・5言語を更新し、新技術は追加しません。', 'Warten nutzt verfügbare Hochschuldesigns standardmäßig und zeigt Wappen auch auf grauen Karten. Ablehnungen bleiben dunkelgrau unten mit Graustufenwappen, Ermutigung und eingefrorener Verfahrensdauer. Beide Handbücher, README und fünf Sprachen sind ohne neue Technik aktualisiert.'],
} satisfies Record<string, readonly [string, string, string]>)
