import { DIFFICULTY251_GUIDE, FINAL251_PRIVACY_GUIDE, WAITING_SORT251_GUIDE } from '../data/release251Guide'
import { RELEASE_NOTES } from '../data/information'

const rows = `
A0 彩票|A0 Lottery|A0 宝くじ級|A0 Lotterie
等待排列方式|Waiting order|待機の並び順|Wartesortierung
自定义排列|Custom order|カスタム順|Eigene Reihenfolge
按编号排列|By number|番号順|Nach Nummer
按等待天数排列（长→短）|Waiting days (longest first)|待機日数（長い順）|Wartetage (längste zuerst)
按获得 Offer 顺序（早→晚）|Offer received (earliest first)|Offer受領（早い順）|Zusage erhalten (früheste zuerst)
等待排列方式无效。|Invalid waiting order.|待機の並び順が無効です。|Ungültige Wartesortierung.
最终专业公开身份无效，不能导入私人存档。|Invalid public final-card identity; it cannot be imported as a private archive.|最終専攻の公開情報が無効です。個人アーカイブには読み込めません。|Ungültige öffentliche Identität der endgültigen Auswahl; kein Import als privates Archiv möglich.
存档已保存，加载中...|Archive saved, loading...|アーカイブ保存済み、読み込み中...|Archiv gespeichert, wird geladen...
最终大卡的校名、专业名和可用校徽将无需解锁即可查看；其它敏感信息仍受保护，撤销后恢复隐藏。|The final card’s school, program and available crest will be visible without unlocking. Other sensitive information stays protected; undo restores concealment.|最終カードの大学名・専攻名・利用可能なシンボルは解除なしで表示します。他の機密情報は保護し、取消後は非表示に戻します。|Die endgültige Karte zeigt Hochschule, Studiengang und verfügbares Wappen ohne Entsperren. Andere sensible Angaben bleiben geschützt; Aufheben stellt Verbergen wieder her.
`
export const phase33Messages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(row => { const [key, en, ja, de] = row.split('|'); return [key, [en, ja, de]] }))

Object.assign(phase33Messages, {
  [DIFFICULTY251_GUIDE]: [
    'Difficulty adds “A0 Lottery” before A1 in midnight blue. Older archives acquire the built-in on read without changing programs, existing custom labels/colors or business timestamps.',
    '難易度に「A0 宝くじ級」をA1の前へ追加し、既定色は深いミッドナイトブルーです。旧アーカイブの読み込み時に追加しますが、専攻・既存のカスタム名や色・業務更新時刻は変更しません。',
    'Die Schwierigkeit ergänzt „A0 Lotterie“ vor A1 in Mitternachtsblau. Alte Archive erhalten den Eintrag beim Lesen, ohne Studiengänge, vorhandene eigene Bezeichnungen/Farben oder Geschäftszeitstempel zu ändern.',
  ],
  [WAITING_SORT251_GUIDE]: [
    'Waiting defaults to Custom order and keeps the saved sequence. Alternatives are number, waiting days (longest first), or Offer receipt (earliest first). Both time sorts put Offers first; duration uses frozen Offer waiting days. Ties use priority then number. Receipt-date ties do too, while remaining entries use priority then number. Missing or future dates are not guessed and go last within their group; rejections always remain at the bottom. Concealed priorities are not used. Automatic sorts never overwrite custom order; drag editing is available only in Custom order. Owner preferences belong to the account archive; read-only changes affect this view only and never write the archive or business time.',
    '既定はカスタム順で、保存済みの順序を維持します。番号順、待機日数の長い順、Offer受領の早い順も選べます。時間順ではOfferを上部に置き、日数は固定済みのOffer所要日数を使用します。同値は優先度、番号の順です。受領日が同じ場合も同様で、残りは優先度、番号順です。不明・未来の日付は推測せず各組の末尾、不合格は常に最下部です。非表示の優先度は使用しません。自動順はカスタム順を上書きせず、ドラッグ編集はカスタム順のみ可能です。所有者の設定はアカウントのバックアップに含まれ、読み取り専用での切替は今回の表示だけに適用し、保存や業務時刻を変更しません。',
    'Standard ist die gespeicherte eigene Reihenfolge. Alternativen: Nummer, Wartetage (längste zuerst) oder Zusageempfang (früheste zuerst). Beide Zeitsortierungen stellen Zusagen voran; die Dauer nutzt eingefrorene Zusage-Wartezeiten. Gleichstände folgen Priorität, dann Nummer. Das gilt auch bei gleichem Empfangsdatum; übrige Einträge folgen Priorität und Nummer. Fehlende oder zukünftige Daten werden nicht geschätzt und stehen am Gruppenende; Ablehnungen bleiben ganz unten. Verborgene Prioritäten werden nicht verwendet. Automatische Sortierung überschreibt die eigene Reihenfolge nie; Ziehen geht nur dort. Eigentümereinstellungen gehören ins Kontoarchiv, lesende Wechsel gelten nur für diese Ansicht und ändern weder Archiv noch Geschäftszeit.',
  ],
  [FINAL251_PRIVACY_GUIDE]: [
    'To undo, scroll to the bottom of the workspace, select Undo final program and confirm. The normal theme and all waiting cards return; Offers, decision order and decline marks remain. Once selected, the final card in detailed and shared read-only views reveals the school, program and available crest without unlocking. Ordinary program rows and other sensitive fields remain concealed as configured. Undoing, deleting the program or withdrawing its Offer removes this plaintext exception and restores protection, without choosing a replacement. Read-only views cannot choose, decline, change saved order or undo. Choices and preferences use account-isolated strict backups; only final selection/undo updates business time, not appearance or sorting preferences.',
    '取り消すには作業画面の最下部で最終専攻の取り消しを選び、再確認します。通常テーマと待機カードに戻り、Offer・進路順・辞退マークは維持します。最終決定後は詳細モードと読み取り専用共有の最終カードだけ、解除なしで大学名・専攻名・利用可能なシンボルを表示します。通常の専攻行と他の機密項目は設定どおり非表示です。取消・専攻削除・Offer撤回でこの例外を削除し、保護を戻します。代替の専攻は自動選択しません。読み取り専用では選択・辞退・保存順変更・取消はできません。選択と設定はアカウント別に厳密に検証・バックアップし、最終選択と取消のみ業務時刻を変更します。',
    'Zum Aufheben ganz unten im Arbeitsbereich die endgültige Wahl aufheben und bestätigen. Normales Design und Wartekarten kehren zurück; Zusagen, Auswahlreihenfolge und Verzichtsmarkierungen bleiben. Nach der Wahl zeigt allein die endgültige Karte in Detail- und geteilten Leseansichten Hochschule, Studiengang und verfügbares Wappen ohne Entsperren. Normale Studiengangzeilen und andere sensible Felder bleiben gemäß Einstellung verborgen. Aufheben, Löschen des Studiengangs oder Zurückziehen der Zusage entfernt die Klartextausnahme und stellt den Schutz wieder her, ohne Ersatzwahl. Lesende Ansichten dürfen nicht wählen, verzichten, gespeicherte Reihenfolgen ändern oder aufheben. Auswahl und Einstellungen werden kontogetrennt strikt geprüft und gesichert; nur endgültige Wahl/Aufhebung ändern die Geschäftszeit, nicht Aussehen oder Sortierung.',
  ],
} satisfies Record<string, readonly [string, string, string]>)

const release = RELEASE_NOTES.find(note => note.version === '2.5.1')!
Object.assign(phase33Messages, {
  [release.title]: ['Lottery difficulty, waiting order and plaintext final card', '宝くじ級難易度・待機順・最終カードの公開', 'Lotterie-Schwierigkeit, Wartesortierung und endgültige Klartextkarte'],
  [release.changes[0]]: ['Adds A0 Lottery in midnight blue, compatible with older archives and existing custom labels/colors.', 'A0 宝くじ級と深いミッドナイトブルーを追加し、旧アーカイブとカスタム名・色を維持します。', 'A0 Lotterie in Mitternachtsblau ergänzt; alte Archive und eigene Bezeichnungen/Farben bleiben kompatibel.'],
  [release.changes[1]]: ['Waiting defaults to custom order, with number, descending waiting days and ascending Offer receipt alternatives. Time sorts put Offers first, ties use priority then number, rejections stay last and custom order is preserved.', '待機は既定のカスタム順に加え、番号・待機日数の長い順・Offer受領の早い順を追加。時間順はOffer優先、同値は優先度と番号、不合格は下部に置き、カスタム順を維持します。', 'Warten bleibt standardmäßig benutzerdefiniert; Nummer, absteigende Wartetage und aufsteigender Zusageempfang kommen hinzu. Zusagen zuerst, Gleichstand nach Priorität und Nummer, Ablehnungen zuletzt; eigene Reihenfolge bleibt.'],
  [release.changes[2]]: ['The selected final card reveals school, program and available crest in detailed and shared read-only views without unlocking. Other sensitive content stays protected; undo restores concealment.', '最終カードは詳細モードと読み取り専用共有で、解除なしに大学名・専攻名・利用可能なシンボルを表示。他の機密情報は保護し、取消で非表示に戻します。', 'Die endgültige Karte zeigt Hochschule, Studiengang und verfügbares Wappen in Detail- und geteilten Leseansichten ohne Entsperren. Andere sensible Inhalte bleiben geschützt; Aufheben stellt Verbergen wieder her.'],
  [release.changes[3]]: ['Removes the rejection-card end-date explanation and changes loading text to “Archive saved, loading...”. Both manuals and five languages are updated without new dependencies.', '不合格カードの終了日説明を削除し、読み込み表示を「アーカイブ保存済み、読み込み中...」へ変更。両説明書と5言語を同期し、依存関係は追加しません。', 'Entfernt die Enddatumserklärung auf Ablehnungskarten; neuer Ladetext: „Archiv gespeichert, wird geladen...“. Beide Handbücher und fünf Sprachen sind ohne neue Abhängigkeiten aktualisiert.'],
} satisfies Record<string, readonly [string, string, string]>)
