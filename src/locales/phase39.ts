import { RELEASE_263 } from '../data/release263'
import { KNOWLEDGE_FILTER_GUIDE, UNIVERSITY_COMPARE_GUIDE } from '../data/universityGuide'

export const phase39Messages: Record<string, readonly [string, string, string]> = {
  '筛选目的地（可多选）': ['Filter destinations (select one or more)', '留学先で絞り込む（複数選択可）', 'Studienziele filtern (Mehrfachauswahl)'],
  '已选 {0} 个地区': ['{0} destinations selected', '{0} 地域を選択中', '{0} Ziele ausgewählt'],
  '加入对比': ['Add to comparison', '比較に追加', 'Zum Vergleich hinzufügen'],
  '加入对比：{0}': ['Add to comparison: {0}', '比較に追加：{0}', 'Zum Vergleich hinzufügen: {0}'],
  '对比已满': ['Comparison full', '比較は上限に達しました', 'Vergleich voll'],
  '大学对比': ['Compare universities', '大学を比較', 'Hochschulvergleich'],
  '大学对比（{0}/{1}）': ['Compare universities ({0}/{1})', '大学を比較（{0}/{1}）', 'Hochschulvergleich ({0}/{1})'],
  '还没有选校。回到院校列表，勾选“加入对比”，最多可选 5 所，不限地区。': ['No universities selected. Return to the list and check “Add to comparison” for up to five universities from any region.', 'まだ大学が選ばれていません。一覧に戻り「比較に追加」にチェックしてください。地域を問わず最大5校を選べます。', 'Noch keine Hochschule ausgewählt. In der Liste bei bis zu fünf Hochschulen aus beliebigen Regionen „Zum Vergleich hinzufügen“ ankreuzen.'],
  '只列本校排名，不借用母校或合作院校的名次。NA 不代表 0；全美榜不适用于非美国院校。': ['Only the institution’s own ranks are shown, not those of a parent or partner. NA is not zero. The US national ranking does not apply to institutions outside the US.', '表示するのは各校独自の順位で、本校・提携校の順位は代用しません。NA は 0 位ではありません。米国外の大学は全米ランキングの対象外です。', 'Angegeben sind nur die eigenen Ränge, nicht die der Stamm- oder Partnerhochschule. NA bedeutet nicht null. Die US-Rangliste gilt nicht für Hochschulen außerhalb der USA.'],
  '已选满 5 所，移除一所后可继续添加。': ['All five places are taken. Remove a university to add another.', '5校選択済みです。追加するには1校外してください。', 'Fünf Hochschulen sind ausgewählt. Entfernen Sie eine, um eine andere hinzuzufügen.'],
  '已选 {0} / {1} 所': ['{0} of {1} universities selected', '{1}校中{0}校を選択中', '{0} von {1} Hochschulen ausgewählt'],
  '表格可左右滑动。': ['Scroll the table sideways.', '表は左右にスクロールできます。', 'Die Tabelle lässt sich seitlich scrollen.'],
  '排名对比表格区域': ['Scrollable ranking comparison', '順位比較表のスクロール領域', 'Scrollbarer Rangvergleich'],
  '本校排名对照表': ['Institution rankings side by side', '各大学の順位比較表', 'Ranglisten der Hochschulen im Vergleich'],
  '榜单及版本': ['Ranking and edition', 'ランキング・対象年', 'Rangliste und Ausgabe'],
  '移出对比：{0}': ['Remove from comparison: {0}', '比較から外す：{0}', 'Aus Vergleich entfernen: {0}'],
  '移出对比': ['Remove from comparison', '比較から外す', 'Aus Vergleich entfernen'],
  '清空对比': ['Clear comparison', '比較をクリア', 'Vergleich leeren'],
  '继续选校': ['Back to universities', '大学一覧に戻る', 'Zur Hochschulliste'],
  [KNOWLEDGE_FILTER_GUIDE]: ['Select one or more destinations to filter the directory. For example, select the US and the UK to search or sort universities in either country. Select a destination again to remove it, or choose “All destinations” to clear the region filter.', '留学先は複数選べます。例えば米国と英国を選ぶと、両国の大学をまとめて検索したり、順位順に並べたりできます。もう一度選ぶとその地域を解除し、すべての留学先を選ぶと地域の絞り込みを解除します。', 'Sie können mehrere Studienziele auswählen. Wählen Sie etwa die USA und das Vereinigte Königreich, um Hochschulen beider Länder zu durchsuchen oder nach Rang zu sortieren. Erneutes Anklicken entfernt ein Ziel; mit „Alle Studienziele“ heben Sie den Regionsfilter auf.'],
  [UNIVERSITY_COMPARE_GUIDE]: ['On each university card, check “Add to comparison”, then select “Compare universities” at the bottom of the window. Compare up to five universities from any region. Changing the search, filters, order or page keeps your selection. The table shows each institution’s own five rankings and its US national rank where applicable. On small screens, scroll it sideways. Remove a university, clear the table or return to pick more. Closing the directory clears the comparison without changing your applications.', '各大学のカードで「比較に追加」にチェックを入れ、画面下の「大学を比較」を選びます。地域を問わず最大5校を比較でき、検索・絞り込み・並び順・ページを変えても選択は残ります。表に載るのは各校独自の5つの順位と該当校の全米順位です。スマートフォンでは左右にスクロールできます。個別に外す、すべてクリアする、一覧に戻って追加することができます。大学一覧を閉じると比較リストは消えますが、出願リストは変わりません。', 'Kreuzen Sie auf den Hochschulkarten „Zum Vergleich hinzufügen“ an und öffnen Sie unten den „Hochschulvergleich“. Bis zu fünf Hochschulen aus beliebigen Regionen lassen sich vergleichen. Bei Änderungen an Suche, Filter, Sortierung oder Seite bleibt die Auswahl erhalten. Die Tabelle zeigt die fünf eigenen Ranglistenplätze und gegebenenfalls den US-Rang. Auf kleinen Bildschirmen lässt sie sich seitlich scrollen. Sie können einzelne Hochschulen entfernen, den Vergleich leeren oder weitere auswählen. Beim Schließen des Lexikons wird die Auswahl verworfen; Bewerbungen bleiben unverändert.'],
  [RELEASE_263.title]: ['Compare university rankings across regions', '地域をまたいで大学の順位を比較', 'Hochschulrankings über Regionen hinweg vergleichen'],
  [RELEASE_263.changes[0]]: ['Select several destinations in the university directory to see schools from any of them. Name search and ranking order work within the selection.', '大学一覧で複数の留学先を選ぶと、いずれかの地域の大学が表示されます。選んだ地域内で校名検索や順位順の並べ替えもできます。', 'Im Hochschullexikon lassen sich mehrere Studienziele auswählen. Die Liste zeigt Hochschulen aus allen gewählten Regionen und bleibt nach Namen durchsuchbar und nach Rang sortierbar.'],
  [RELEASE_263.changes[1]]: ['Compare up to five universities from any region side by side across five rankings and the US national ranking where applicable. Filtering, searching and changing pages keep your selection.', '地域を問わず最大5校について、各校の5つの順位と該当する全米順位を横並びで比較できます。絞り込み・検索・ページを変えても選択は残ります。', 'Bis zu fünf Hochschulen aus beliebigen Regionen lassen sich anhand von fünf Ranglisten und gegebenenfalls der US-Rangliste vergleichen. Filtern, Suchen und Blättern ändern die Auswahl nicht.'],
}
