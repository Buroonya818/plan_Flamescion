import { RELEASE_264 } from '../data/release264'
import { RANKING_GUIDE, RANKING_BACKUP_GUIDE, WAITING264_GUIDE } from '../data/rankingGuide'

const rows = `
模拟排序|Ranking studio|模擬ランキング|Proberanglisten
新建排名队列|New ranking list|ランキングを新規作成|Neue Rangliste
共 {0} 个队列|Lists: {0}|リスト数：{0}|Listen: {0}
模拟标记不改变录取结果，队列不会出现在只读分享中。|Simulated labels do not change admission results. Lists are not included in read-only shares.|模擬ラベルは実際の合否に影響しません。閲覧用の共有にはリストは含まれません。|Simulierte Markierungen ändern keine Zulassung. Die Listen sind in Lesefreigaben nicht enthalten.
还没有排名队列|No ranking lists yet|ランキングはまだありません|Noch keine Ranglisten
可以按兴趣、费用或就业方向分别排一次。|Try separate lists for your interests, costs or career plans.|興味、費用、就職先など、基準ごとにリストを作れます。|Erstellen Sie etwa je eine Liste für Interessen, Kosten oder Berufsziele.
已排 {0} 个专业|Programs ranked: {0}|登録済みの専攻：{0}|Eingeordnete Studiengänge: {0}
重命名队列：{0}|Rename list: {0}|リスト名を変更：{0}|Liste umbenennen: {0}
重命名队列|Rename list|リスト名を変更|Liste umbenennen
删除队列：{0}|Delete list: {0}|リストを削除：{0}|Liste löschen: {0}
删除队列|Delete list|リストを削除|Liste löschen
队列名称|List name|リスト名|Listenname
保存名称|Save name|名前を保存|Namen speichern
只删除这个队列及其模拟标记，不删除专业或其他队列。此操作无法撤销。|Only this list and its simulated labels will be deleted. Programs and other lists stay unchanged. This cannot be undone.|このリストと模擬ラベルだけを削除します。専攻や他のリストは削除されません。この操作は取り消せません。|Nur diese Liste und ihre Markierungen werden gelöscht. Studiengänge und andere Listen bleiben erhalten. Dies lässt sich nicht rückgängig machen.
确认删除队列|Confirm list deletion|リストの削除を確定|Löschen der Liste bestätigen
排名队列无效，请检查名称、专业和分支关系。|Invalid ranking list. Check its name, programs and branches.|ランキングが無効です。名前、専攻、分岐を確認してください。|Ungültige Rangliste. Namen, Studiengänge und Verzweigungen prüfen.
该队列已在别处更改，请返回队列列表后重新打开。|This list changed elsewhere. Return to your lists and reopen it.|他の画面で変更されました。リスト一覧に戻り、開き直してください。|Die Liste wurde an anderer Stelle geändert. Zur Übersicht zurückkehren und die Liste erneut öffnen.
列表|List|リスト|Liste
金字塔|Pyramid|ピラミッド|Pyramide
导图|Mind map|ツリー図|Baumdiagramm
默认|Default|標準|Standard
被拒|Rejected|不合格|Abgelehnt
Offer淘汰|Offer ruled out|候補外のOffer|Zusage aussortiert
队列列表|All lists|リスト一覧|Alle Ranglisten
保存队列|Save list|リストを保存|Rangliste speichern
收起专业抽屉|Hide program drawer|専攻一覧を閉じる|Fächerliste einklappen
展开专业抽屉|Open program drawer|専攻一覧を開く|Fächerliste öffnen
专业抽屉|Program drawer|専攻一覧|Fächerliste
排列模式|Ranking layout|表示形式|Darstellung
搜索专业|Search programs|専攻を検索|Studiengänge suchen
没有符合条件的专业。|No matching programs.|一致する専攻はありません。|Keine passenden Studiengänge.
主要排序区|Ranking board|ランキングエリア|Rangfläche
拖到卡片上成为下级分支，拖到卡片右端则并列；也可点选卡片设置关系。|Drop on a card to add a branch, or on its right edge to place beside it. You can also select a card and choose its relationship.|カードに重ねると子分岐、右端に重ねると同列に配置します。カードを選んで関係を指定することもできます。|Auf eine Karte ziehen, um einen Zweig anzulegen, oder an ihren rechten Rand für einen Nachbarn. Die Beziehung lässt sich auch nach Anklicken der Karte wählen.
越靠前越喜欢。长按卡片拖动，或点选卡片后调整位置。|Put your favorites first. Hold and drag a card, or select it and use the move buttons.|希望度の高い順に並べます。長押しでドラッグするか、選択して移動ボタンを使います。|Favoriten stehen zuerst. Karte gedrückt halten und ziehen oder auswählen und mit den Schaltflächen verschieben.
从专业抽屉开始|Start with the program drawer|専攻一覧から始める|In der Fächerliste beginnen
点选或长按拖入第一个专业。|Select a program or hold and drag it here to start.|最初の専攻を選ぶか、長押しでここにドラッグします。|Zum Start einen Studiengang anklicken oder gedrückt halten und hierherziehen.
第 {0} 层|Tier {0}|第{0}層|Ebene {0}
模拟标记|Simulated label|模擬ラベル|Simulierte Markierung
向左移|Move left|左へ移動|Nach links
向右移|Move right|右へ移動|Nach rechts
上移|Move up|上へ移動|Nach oben
下移|Move down|下へ移動|Nach unten
放回抽屉|Return to drawer|一覧に戻す|Zurück in die Fächerliste
参照专业|Reference program|基準となる専攻|Bezugsstudiengang
选择参照专业|Select a reference program|基準となる専攻を選択|Bezugsstudiengang wählen
作为下级分支|Place as child|下位の分岐にする|Als Unterzweig einordnen
放在右侧并列|Place to the right|右隣に並べる|Rechts daneben einordnen
移到顶层|Move to top level|最上層に移動|Auf oberste Ebene
有未保存的更改|Unsaved changes|未保存の変更があります|Ungespeicherte Änderungen
队列已保存。|List saved.|リストを保存しました。|Rangliste gespeichert.
放弃未保存的排序？|Discard unsaved ranking changes?|未保存の並べ替えを破棄しますか？|Ungespeicherte Rangfolge verwerfen?
返回列表会丢弃本次编辑，已保存的队列不变。|Going back discards these edits. The saved list will not change.|一覧に戻ると今回の編集を破棄します。保存済みのリストは変わりません。|Beim Zurückgehen werden diese Änderungen verworfen. Die gespeicherte Liste bleibt unverändert.
继续编辑|Keep editing|編集を続ける|Weiter bearbeiten
放弃更改|Discard changes|変更を破棄|Änderungen verwerfen
已加入|Added|追加済み|Hinzugefügt
点选加入|Tap to add|選んで追加|Zum Hinzufügen wählen
长按拖动|Hold to drag|長押しでドラッグ|Zum Ziehen gedrückt halten
插入前面|Insert before|前に挿入|Davor einfügen
插入后面|Insert after|後に挿入|Danach einfügen
放入排序区|Place on board|ランキングに配置|Auf Rangfläche ablegen
不能移到自己的分支内。|A branch cannot be moved under itself.|自分の分岐の中には移動できません。|Ein Zweig kann nicht in sich selbst verschoben werden.
`.trim().split('\n')
export const phase40Messages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.map(row => { const [zh, en, ja, de] = row.split('|'); return [zh, [en, ja, de]] }))
Object.assign(phase40Messages, {
  [RELEASE_264.title]: ['Personal program rankings', '自分だけの専攻ランキング', 'Persönliche Studiengang-Ranglisten'],
  [RELEASE_264.changes[0]]: ['Create named lists in the waiting panel to compare your programs in a list, pyramid or branching mind map. Cards show simulated labels and available school emblems without changing admission results or your final decision.', '待機パネルで名前付きリストを作り、専攻をリスト、ピラミッド、ツリー図で比較できます。模擬ラベルと校章を表示しますが、実際の合否や最終決定は変わりません。', 'Im Wartebereich können Sie benannte Listen anlegen und Studiengänge als Liste, Pyramide oder Baum vergleichen. Markierungen und vorhandene Hochschullogos ändern weder Zulassungen noch die endgültige Wahl.'],
  [RELEASE_264.changes[1]]: ['Hold and drag to add or reorder programs on desktop. On a phone, collapse the drawer and use taps, move buttons and a reference program to arrange the same list.', 'パソコンでは長押しで追加や並べ替えができます。スマートフォンでは一覧を閉じ、タップ、移動ボタン、基準専攻の指定で同じ操作ができます。', 'Am Computer lassen sich Studiengänge durch Gedrückthalten ziehen. Am Handy können Sie die Fächerliste einklappen und per Antippen, Verschiebeschaltflächen und Bezugsstudiengang dieselbe Ordnung herstellen.'],
  [RELEASE_264.changes[2]]: ['Waiting cards stay still in reorder mode. A temporary notice confirms refreshes. Explanatory text has been trimmed in the waiting, stage summary, recommender and cost panels.', '待機カードは編集時に揺れません。更新成功は一時通知で示し、待機、段階集計、推薦者、費用の説明文を整理しました。', 'Wartekarten wackeln beim Sortieren nicht mehr. Eine kurze Meldung bestätigt die Aktualisierung. Erläuterungen in Warte-, Phasen-, Empfehlungs- und Kostenübersichten wurden gekürzt.'],
  [WAITING264_GUIDE]: ['Waiting cards stay still in reorder mode; a dashed border shows which cards can move. Use a handle or the keyboard, then save or cancel. Refresh only reads the archive and shows a temporary success notice. On a phone, open the waiting window first.', '待機カードは編集時に静止し、破線の枠が移動可能な状態を示します。ハンドルかキーボードで動かし、保存または取消を選びます。更新は読み取りのみで、成功通知は自動で消えます。スマートフォンでは先に待機画面を開きます。', 'Wartekarten bleiben beim Sortieren ruhig; ein gestrichelter Rahmen markiert verschiebbare Karten. Griff oder Tastatur verwenden, dann speichern oder abbrechen. Aktualisieren liest nur das Archiv; die Bestätigung verschwindet. Am Handy zuerst das Wartefenster öffnen.'],
  [RANKING_GUIDE[0]]: ['In administrator mode, open Ranking studio beside Celebrate in the waiting panel. Choose New ranking list at the top left and name it. Try one list for personal favorites and another for cost. Open a card to edit it; the pencil renames it. The bin asks for confirmation and deletes only that list.', '管理者モードで待機パネルの「お祝い」の右にある「模擬ランキング」を開きます。左上からリストを作り、名前を付けます。例えば希望順と費用順に分けられます。カードを開いて編集し、鉛筆で名前を変更します。ごみ箱では確認後にそのリストだけを削除します。', 'Im Verwaltungsmodus die Proberanglisten neben „Feiern“ im Wartebereich öffnen. Links oben eine neue Rangliste anlegen und benennen, etwa nach Vorlieben oder Kosten. Die Karte öffnet die Liste, der Stift benennt sie um. Der Papierkorb löscht nach Rückfrage nur diese Liste.'],
  [RANKING_GUIDE[1]]: ['Select a program in the drawer or hold and drag it onto the board. Put your favorite first. List and pyramid share the same order: one card on the first tier, two on the next, then three and so on. On a phone, open the drawer to add programs and collapse it afterwards. Hold a grip to drag, or select a card and use the move buttons.', '専攻一覧で選ぶか長押しで追加し、一番希望する専攻を先頭に置きます。リストとピラミッドは同じ順序を使い、上から1枚、2枚、3枚と表示します。スマートフォンでは追加後に一覧を閉じられます。ハンドルを長押しするか、カードを選んで移動ボタンを使います。', 'Einen Studiengang in der Fächerliste auswählen oder gedrückt halten und auf die Fläche ziehen. Der Favorit steht zuerst. Liste und Pyramide teilen die Reihenfolge: oben eine Karte, darunter zwei, dann drei usw. Am Handy die Fächerliste zum Hinzufügen öffnen und anschließend einklappen. Den Griff gedrückt halten oder eine Karte antippen und die Schaltflächen verwenden.'],
  [RANKING_GUIDE[2]]: ['The mind map keeps its own branches. Select the program to move, choose a reference program, then Place as child or Place to the right. Multiple roots and nested branches are supported. Moving a branch takes its children along; returning a card to the drawer keeps its children in the map. Scroll inside the diagram on a narrow screen.', 'ツリー図の枝は別に保持されます。移動したい専攻と基準専攻を選び、「下位の分岐にする」か「右隣に並べる」を押します。最上層に複数の専攻を置いたり、何層にも分けたりできます。枝を動かすと子も一緒に動き、親を一覧に戻しても子は図に残ります。狭い画面では図の中をスクロールできます。', 'Das Baumdiagramm behält seine eigenen Verzweigungen. Zuerst die zu verschiebende Karte und dann den Bezugsstudiengang wählen. Als Unterzweig oder rechts daneben einordnen. Mehrere Wurzeln und verschachtelte Zweige sind möglich. Beim Verschieben folgen die Kinder; beim Zurücklegen einer Karte bleiben sie im Diagramm. Auf kleinen Bildschirmen innerhalb des Diagramms scrollen.'],
  [RANKING_GUIDE[3]]: ['Select a card to label it Default, Offer, Rejected or Offer ruled out. Default uses school colors; Offer uses warm colors. The last two are grayscale and keep distinct text labels. Where no verified emblem is available, the names remain. Save list keeps your arrangement without changing real admissions, waiting order or the final decision.', 'カードを選んで標準、Offer、不合格、候補外のOfferを設定できます。標準は学校色、Offerは暖色、後の2種類は白黒で異なるラベルを表示します。正確な校章がない場合は名前のみです。リストを保存しても実際の合否、待機順、最終決定は変わりません。', 'Karten lassen sich als Standard, Zusage, Abgelehnt oder Zusage aussortiert markieren. Standard nutzt Hochschulfarben, Zusagen warme Farben. Die letzten beiden erscheinen in Graustufen mit unterschiedlichen Texten. Fehlt ein verifiziertes Logo, bleiben die Namen sichtbar. Das Speichern der Rangliste ändert weder echte Zulassungen noch Wartefolge oder endgültige Wahl.'],
  [RANKING_BACKUP_GUIDE]: ['Administrator backups include ranking lists. Read-only views and shares omit them, even after a viewer enters the password. Import replaces the entire archive; older backups without rankings still work. Deleting a program removes it from all lists but keeps the other programs.', '管理者のバックアップにはランキングが含まれます。閲覧専用モードと共有には、閲覧パスワードで解除しても含まれません。インポートは全体を置き換えます。ランキングのない旧バックアップも利用できます。専攻を削除すると全リストからその専攻のみ外れます。', 'Verwaltungssicherungen enthalten die Ranglisten. Leseansichten und Freigaben enthalten sie auch nach Eingabe des Lesepassworts nicht. Der Import ersetzt das gesamte Archiv; ältere Sicherungen ohne Ranglisten bleiben lesbar. Beim Löschen eines Studiengangs wird nur er aus allen Listen entfernt.'],
})
