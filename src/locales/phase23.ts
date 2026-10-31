import { PREPARATION_GUIDE } from '../data/preparation'

const rows = `
前期材料准备进度|Pre-application preparation|出願前の準備状況|Vorbereitung vor der Bewerbung
前期材料与考试成绩|Preparation and exam results|準備書類と試験成績|Unterlagen und Prüfungsergebnisse
前期材料与考试成绩已隐藏，请验证查看密码后查看。|Preparation and results are hidden. Verify the viewing password.|準備書類と成績は非表示です。閲覧認証してください。|Unterlagen und Ergebnisse verborgen. Lesepasswort bestätigen.
打开前期材料清单|Open preparation checklist|出願前チェックリストを開く|Vorbereitungsliste öffnen
已备妥 {0} / {1} 项|Ready: {0} / {1} items|準備済み {0} / {1} 項目|Bereit: {0} / {1} Punkte
已记录 {0} 场考试|{0} sittings recorded|試験{0}回を記録|{0} Prüfungstermine erfasst
每个账号共用一份前期清单，不按专业重复。仅记录进度与成绩，不上传证件或成绩单原件；不适用的材料可单独标记。|One shared checklist per account, not per program. Record progress and scores, not original documents. Mark irrelevant items as not applicable.|アカウント共通のリストです。進捗と成績のみ記録し原本はアップロードしません。不要な項目は対象外にできます。|Eine Liste je Konto, nicht je Studiengang. Nur Fortschritt/Ergebnisse, keine Originaluploads. Unnötige Punkte als nicht zutreffend markieren.
护照办理|Passport|パスポート取得|Reisepass
语言标化考试成绩|Language exam results|語学試験の成績|Sprachprüfungsergebnisse
GRE/GMAT考试成绩|GRE/GMAT results|GRE/GMAT成績|GRE/GMAT-Ergebnisse
学校标准成绩单|Official transcript|正式成績証明書|Offizieller Notenspiegel
（北美专用）WES分数转换单|WES evaluation (North America)|WES評価（北米向け）|WES-Bewertung (Nordamerika)
通用CV|General CV|共通CV|Allgemeiner Lebenslauf
工作/实习/在岗证明|Employment/internship proof|就労・インターン・在職証明|Arbeits-/Praktikumsnachweise
荣誉奖项/专业证书|Awards/professional certificates|受賞・専門資格証明|Auszeichnungen/Fachzertifikate
论文会议期刊|Papers, conferences and journals|論文・学会・学術誌|Publikationen und Konferenzen
毕业/学位/在读证明|Graduation/degree/enrollment proof|卒業・学位・在学証明|Abschluss-/Studiennachweise
材料翻译与公证|Translations and notarization|書類の翻訳と公証|Übersetzungen und Beglaubigungen
推荐人联系与推荐信准备|Referees and recommendation letters|推薦者への連絡と推薦状準備|Referenzen und Empfehlungsschreiben
作品集/写作样本|Portfolio/writing sample|ポートフォリオ・文章サンプル|Portfolio/Schreibprobe
个人陈述/研究计划初稿|Statement/research proposal draft|志望理由・研究計画の初稿|Motivations-/Forschungsskizze
资金证明与资助规划|Funding proof and planning|資金証明と支援計画|Finanzierungsnachweis und Planung
证件照片与扫描件整理|ID photos and scan organization|証明写真とスキャンの整理|Passfotos und Scanablage
准备中|In preparation|準備中|In Vorbereitung
已备妥|Ready|準備済み|Bereit
不适用|Not applicable|対象外|Nicht zutreffend
计划完成日期|Planned completion date|完了予定日|Geplantes Abschlussdatum
选择考试（可多选）|Select exams (multiple allowed)|試験を選択（複数可）|Prüfungen wählen (mehrere möglich)
雅思 IELTS|IELTS|IELTS|IELTS
托福 TOEFL iBT|TOEFL iBT|TOEFL iBT|TOEFL iBT
多邻国 DET|Duolingo DET|Duolingo DET|Duolingo DET
日本语能力测试 JLPT|Japanese JLPT|日本語能力試験 JLPT|Japanisch JLPT
德福 TestDaF|TestDaF|TestDaF|TestDaF
法语 DELF-DALF|French DELF-DALF|フランス語 DELF-DALF|Französisch DELF-DALF
西班牙语 DELE|Spanish DELE|スペイン語 DELE|Spanisch DELE
韩国语能力测试 TOPIK|Korean TOPIK|韓国語能力試験 TOPIK|Koreanisch TOPIK
GMAT（旧版）|GMAT (previous edition)|GMAT（旧版）|GMAT (alte Ausgabe)
GMAT Focus / 现行GMAT|GMAT Focus / current GMAT|GMAT Focus / 現行GMAT|GMAT Focus / aktueller GMAT
TOEFL iBT（2026-01-21前）|TOEFL iBT (before 2026-01-21)|TOEFL iBT（2026-01-21より前）|TOEFL iBT (vor 2026-01-21)
TOEFL iBT（2026-01-21起）|TOEFL iBT (from 2026-01-21)|TOEFL iBT（2026-01-21以降）|TOEFL iBT (ab 2026-01-21)
TestDaF（纸考）|TestDaF (paper)|TestDaF（紙）|TestDaF (Papier)
TestDaF（数字版）|TestDaF (digital)|TestDaF（デジタル）|TestDaF (digital)
添加考试场次|Add sitting|試験日程を追加|Prüfungstermin hinzufügen
第 {0} 场|Sitting {0}|第{0}回|Termin {0}
删除场次|Delete sitting|試験記録を削除|Termin löschen
考试版本/等级|Exam version/level|試験の版・レベル|Prüfungsversion/-niveau
考试日期|Exam date|試験日|Prüfungsdatum
成绩公布日期|Result publication date|成績発表日|Datum der Ergebnisveröffentlichung
总分|Overall score|総合点|Gesamtpunktzahl
听力|Listening|聴解|Hören
阅读|Reading|読解|Lesen
写作|Writing|作文|Schreiben
口语|Speaking|会話|Sprechen
过渡期对照总分（按报告）|Transitional comparison total (from report)|移行期の比較総合点（報告書どおり）|Vergleichsgesamtwert (laut Bericht)
语言知识|Language knowledge|言語知識|Sprachwissen
语言知识与阅读|Language knowledge and reading|言語知識・読解|Sprachwissen und Lesen
低于TDN3|Below TDN3|TDN3未満|Unter TDN3
听说综合|Integrated listening and speaking|聴解・口頭表現の統合|Integriertes Hören/Sprechen
读写综合|Integrated reading and writing|読解・作文の統合|Integriertes Lesen/Schreiben
语言运用与听读理解|Language use, reading and listening|言語運用・読解・聴解|Sprachgebrauch, Lesen und Hören
书面表达与互动|Written expression and interaction|文章表現とやり取り|Schriftlicher Ausdruck und Interaktion
口头表达与互动|Oral expression and interaction|口頭表現とやり取り|Mündlicher Ausdruck und Interaktion
语文 V|Verbal V|言語 V|Verbal V
数学 Q|Quantitative Q|数学 Q|Quantitativ Q
分析写作 AWA|Analytical writing AWA|分析作文 AWA|Analytisches Schreiben AWA
综合推理 IR|Integrated reasoning IR|統合推論 IR|Integriertes Denken IR
数据洞察 DI|Data Insights DI|データ分析 DI|Data Insights DI
总分百分位排名|Overall score percentile rank|総合点のパーセンタイル順位|Gesamtpunktzahl-Perzentilrang
数学 Q百分位排名|Quantitative Q percentile rank|数学 Qのパーセンタイル順位|Quantitativ-Q-Perzentilrang
语文 V百分位排名|Verbal V percentile rank|言語 Vのパーセンタイル順位|Verbal-V-Perzentilrang
综合推理 IR百分位排名|Integrated reasoning IR percentile rank|統合推論 IRのパーセンタイル順位|IR-Perzentilrang
分析写作 AWA百分位排名|Analytical writing AWA percentile rank|分析作文 AWAのパーセンタイル順位|AWA-Perzentilrang
数据洞察 DI百分位排名|Data Insights DI percentile rank|データ分析 DIのパーセンタイル順位|Data-Insights-DI-Perzentilrang
V+Q总分百分位（参考，非官方）|V+Q total percentile (reference, unofficial)|V+Q合計パーセンタイル（非公式の参考値）|V+Q-Gesamtperzentil (Richtwert, inoffiziell)
V+Q参考合计（写作单列）|V+Q reference sum (writing separate)|V+Q参考合計（作文は別）|V+Q-Referenzsumme (Schreiben separat)
ETS不提供V+Q总分官方百分位；此处仅记录自填参考值，不可将单科百分位平均或相加。|ETS does not provide an official V+Q total percentile. Enter only your own reference value; do not average or add section percentiles.|ETSはV+Q合計の公式パーセンタイルを提供していません。任意の参考値のみ記録し、各科の順位を平均・加算しないでください。|ETS bietet kein offizielles V+Q-Gesamtperzentil. Nur eigene Richtwerte erfassen; Teilperzentile nicht mitteln oder addieren.
百分位排名按原成绩报告填写（0–100%，最多两位小数），不根据分数自动换算。|Copy percentile ranks from the score report (0–100%, up to two decimal places). No automatic conversion from scores.|パーセンタイル順位は成績表どおり記録（0–100%、小数第2位まで）。点数から自動換算しません。|Perzentilränge laut Ergebnisbericht eintragen (0–100%, bis zu zwei Nachkommastellen). Keine automatische Umrechnung aus Punkten.
考试成绩展示与百分位记录|Exam score display and percentile records|試験成績の表示とパーセンタイル記録|Prüfungsergebnisse anzeigen und Perzentile erfassen
精简申请后准备说明，准备区直接展示各场已填成绩；GMAT增加总分和单科百分位，GRE增加非官方V+Q总分参考百分位，不自动换算。|Simplified post-application guidance and direct display of recorded scores. GMAT adds total and section percentiles; GRE adds an unofficial V+Q total reference percentile, without conversions.|出願後の説明を簡潔にし、入力済み成績を準備欄に直接表示。GMATは総合・各科の順位、GREは非公式V+Q参考順位を追加し換算しません。|Kürzere Hinweise nach der Bewerbung, erfasste Ergebnisse direkt sichtbar. GMAT mit Gesamt-/Teilperzentilen, GRE mit inoffiziellem V+Q-Referenzperzentil, ohne Umrechnung.
成绩与百分位沿用前期材料与考试成绩隐藏设置，未验证时不提供受保护记录；保留旧成绩与隐私选择。|Scores and percentiles use preparation/result privacy settings. Protected records are omitted before verification; existing scores and privacy choices remain.|成績と順位は準備書類・試験成績の非表示設定に従い、未認証では保護記録を提供しません。既存成績と設定は保持。|Punkte und Perzentile folgen dem Schutz für Unterlagen/Ergebnisse. Geschützte Einträge fehlen ohne Bestätigung; alte Ergebnisse und Datenschutzauswahl bleiben.
未填写|Not entered|未入力|Nicht eingetragen
本场备注|Sitting notes|この試験のメモ|Notizen zum Termin
V+Q参考合计：{0} / 340（写作单列）|V+Q reference sum: {0} / 340 (writing separate)|V+Q参考合計：{0} / 340（作文は別）|V+Q-Referenzsumme: {0} / 340 (Schreiben separat)
旧版Q/V通常为6–51；兼容官方历史0–60报告，不进行新旧版换分。|Previous Q/V usually ranges from 6–51; historical official 0–60 reports are supported. No edition conversions.|旧版Q/Vは通常6–51ですが公式の過去の0–60報告にも対応。換算はしません。|Alte Q/V meist 6–51; historische offizielle 0–60-Berichte unterstützt. Keine Versionsumrechnung.
成绩按原报告填写，空白不是0；不自动换分或判断录取资格。院校可要求更近期的成绩。|Copy the report; blank is not zero. No conversions or eligibility decisions. Schools may require newer results.|報告書どおり入力し空欄は0ではありません。換算や資格判定はせず、大学が近期成績を求める場合があります。|Bericht übernehmen; leer ist nicht null Punkte. Keine Umrechnung/Zulassungsentscheidung. Hochschulen können neuere Ergebnisse verlangen.
官方计分与有效期参考|Official scoring and validity reference|公式の採点と有効期限の参考|Offizielle Bewertung und Gültigkeit
考试尚未举行|Exam not yet held|試験は未実施|Prüfung noch nicht erfolgt
待出分／尚未填写成绩|Awaiting results / scores not entered|結果待ち・成績未入力|Ergebnisse ausstehend/nicht erfasst
请补填成绩公布日期以计算有效期|Enter result publication date to calculate validity|有効期限計算のため成績発表日を入力|Veröffentlichungsdatum zur Fristberechnung ergänzen
证书无固定有效期；请核对院校近期要求|No fixed expiry; check school recency requirements|固定期限なし。大学の時期要件を確認|Kein festes Ablaufdatum; Hochschulvorgaben prüfen
已过期：{0}|Expired: {0}|期限切れ：{0}|Abgelaufen: {0}
即将到期：{0}（剩余{1}天）|Expires soon: {0} ({1} days left)|まもなく期限：{0}（残り{1}日）|Läuft bald ab: {0} (noch {1} Tage)
有效期参考至：{0}|Validity reference: until {0}|有効期限の目安：{0}|Gültigkeitsrichtwert: bis {0}
保存准备记录|Save preparation records|準備記録を保存|Vorbereitung speichern
放弃未保存的材料或成绩修改？|Discard unsaved material or score changes?|未保存の書類・成績変更を破棄しますか？|Ungespeicherte Unterlagen-/Ergebnisänderungen verwerfen?
材料记录已变化，请先复制草稿，再重新打开编辑。|Preparation changed. Copy your draft before reopening.|準備記録が変わりました。草稿をコピーして開き直してください。|Vorbereitung geändert. Entwurf kopieren, dann neu öffnen.
尚未保存成功，草稿仍保留，请处理存储提示后重试。|Not saved. Draft retained; resolve the storage notice and retry.|未保存です。草稿を保持しています。保存通知を確認して再試行してください。|Nicht gespeichert. Entwurf bleibt; Speicherhinweis beheben und erneut versuchen.
取消此考试将删除草稿中该类型的所有场次；保存后生效，确定继续？|Deselecting removes all sittings of this type from the draft, effective on save. Continue?|解除でこの種類の全試験を草稿から削除し保存時に反映します。続けますか？|Abwahl entfernt alle Termine dieses Typs, wirksam nach Speichern. Fortfahren?
确认删除此考试场次？保存后生效。|Delete this sitting? Effective after saving.|この記録を削除しますか？保存後に反映します。|Termin löschen? Wirksam nach Speichern.
切换版本或等级会清除本场不兼容的成绩草稿，不会自动换分，确定继续？|Version/level changes clear this sitting's score draft without conversion. Continue?|版・レベル変更でこの回の成績草稿を消去し換算しません。続けますか？|Versions-/Niveauwechsel leert Ergebnisentwurf ohne Umrechnung. Fortfahren?
前期材料或考试成绩格式无效，请核对日期、分项范围及版本。|Invalid preparation/results. Check dates, component ranges and version.|準備・成績の形式が無効です。日付・各科範囲・版を確認してください。|Ungültige Vorbereitung/Ergebnisse. Daten, Teilbereiche und Version prüfen.
受限视图包含受保护内容，已停止读取。|Restricted view contains protected content. Reading stopped.|制限付き表示に保護内容が含まれるため読込を停止しました。|Eingeschränkte Ansicht enthält geschützte Inhalte. Lesen gestoppt.
折叠|Collapse|折りたたむ|Einklappen
展开|Expand|展開|Ausklappen
折叠{0}|Collapse {0}|{0}を折りたたむ|{0} einklappen
展开{0}|Expand {0}|{0}を展開|{0} ausklappen
当执拗的黑暗填满长夜的时候，它或许是在等待一颗划破自己的流星。|When stubborn darkness fills the long night, perhaps it is waiting for a shooting star to tear through it.|頑なな闇が長い夜を満たすとき、それは自らを切り裂く流星を待っているのかもしれない。|Wenn hartnäckige Dunkelheit die lange Nacht erfüllt, wartet sie vielleicht auf eine Sternschnuppe, die sie durchbricht.
——琪亚娜·卡斯兰娜|— Kiana Kaslana|——キアナ・カスラナ|— Kiana Kaslana
AUD A$ 澳大利亚元|AUD A$ Australian dollar|AUD A$ 豪ドル|AUD A$ Australischer Dollar
CNY￥人民币|CNY￥Chinese yuan|CNY￥人民元|CNY￥Chinesischer Yuan
EUR € 欧元|EUR € Euro|EUR € ユーロ|EUR € Euro
GBP £ 英镑|GBP £ Pound sterling|GBP £ 英ポンド|GBP £ Pfund Sterling
HKD HK$ 港币|HKD HK$ Hong Kong dollar|HKD HK$ 香港ドル|HKD HK$ Hongkong-Dollar
JPY ¥ 日元|JPY ¥ Japanese yen|JPY ¥ 日本円|JPY ¥ Japanischer Yen
KRW ₩ 韩元|KRW ₩ South Korean won|KRW ₩ 韓国ウォン|KRW ₩ Südkoreanischer Won
MOP MOP$ 澳门元|MOP MOP$ Macanese pataca|MOP MOP$ マカオパタカ|MOP MOP$ Macau-Pataca
SGD S$ 新加坡元|SGD S$ Singapore dollar|SGD S$ シンガポールドル|SGD S$ Singapur-Dollar
USD US$ 美元|USD US$ US dollar|USD US$ 米ドル|USD US$ US-Dollar
详细模式只读；账号工作台需登录，只读分享无需登录。院校、专业、难度、优先度、费用金额、备注、前期材料与考试成绩可分别隐藏；查看密码只授权完整只读，不授予编辑权限。|Details are read-only. Workspaces require login; sharing does not. Hide schools, programs, difficulty, priority, costs, notes and preparation/results independently. Viewing passwords grant reading, not editing.|詳細は閲覧専用。アカウント画面はログインが必要、共有は不要です。大学・専攻・難易度・優先度・費用・メモ・準備と成績を個別に隠せます。閲覧認証は編集権限を与えません。|Details schreibgeschützt. Kontobereich mit Anmeldung, Freigabe ohne. Hochschule, Studiengang, Schwierigkeit, Priorität, Kosten, Notizen und Vorbereitung/Ergebnisse einzeln verbergen. Lesepasswort erlaubt kein Bearbeiten.
只读分享仅提供未隐藏内容。费用保护覆盖金额、币种、汇率与汇总；备注和材料／考试在未验证响应中移除但保留原文。自定义名称仍需自行检查。录取模式仅公开当前Offer安全字段，不公开费用、备注或准备记录。|Sharing returns unhidden content only. Protected costs include amounts, currencies, rates and totals. Protected notes/preparation/exams are omitted from unverified responses, originals retained. Check custom names. Admission view exposes only safe current-Offer fields, no costs, notes or preparation.|共有は非表示以外のみ提供。費用保護は金額・通貨・レート・合計を含みます。保護されたメモ・準備・試験は未認証応答から除外し原文は保持。独自名称は自分で確認。合格表示は安全なOffer項目のみです。|Freigaben nur mit sichtbaren Inhalten. Kostenschutz umfasst Beträge, Währungen, Kurse und Summen. Geschützte Notizen/Vorbereitung/Prüfungen fehlen unbestätigt, Originale bleiben. Eigene Namen prüfen. Zulassungsansicht nur sichere Zusagefelder, keine Kosten/Notizen/Vorbereitung.
本次将报名改为“已缴费”并保存时，未设置、未开始或填表完成的网申推进为已递交，未设置的录取补为紫色等待中；已有面试、WL、Offer、拒信和自定义状态保留，日期备注不变。撤销缴费不倒退，读取或导入旧已缴费记录不触发联动。|A newly paid fee advances unset/not-started/form-completed applications to submitted and unset admission to purple Waiting. Interviews, WL, Offers, rejection, custom statuses, dates and notes remain. Undoing payment does not reverse progress; reading/importing paid history does not trigger linking.|新規の支払済み保存で未設定・未開始・記入済み出願を提出済みへ、未設定合否を紫の待機中へ。面接・WL・Offer・不合格・独自状態と日付・メモは保持。取消で後退せず過去の読込・取込では連動しません。|Neu bezahlte Gebühr setzt ungesetzte/nicht begonnene/ausgefüllte Bewerbungen auf eingereicht, ungesetzte Zulassung auf violettes Warten. Interviews, WL, Zusagen, Ablehnung, eigene Status, Daten und Notizen bleiben. Rücknahme ohne Rückschritt; Import alter Zahlungen ohne Verknüpfung.
大学、优先度、难度、查看顺序的标签统一在控件上方，尺寸一致；查看顺序用淡紫色区分。难度D兼容为D1稳妥，并新增D2稳妥偏保、D3保底，不改原序号或自定义颜色。|All four filter/order labels sit above equally sized controls; ordering is pale purple. Legacy D becomes D1, with D2/D3 added; numbers and custom colors stay.|4欄のラベルを同サイズの欄の上へ、表示順は淡紫色。旧DはD1に対応しD2/D3を追加、番号と独自色は保持します。|Vier Filter-/Sortierbeschriftungen über gleich großen Feldern, Sortierung blassviolett. Altes D wird D1, D2/D3 ergänzt; Nummern und eigene Farben bleiben.
币种按代码字母序为AUD、CNY、EUR、GBP、HKD、JPY、KRW、MOP、SGD、USD，代码与符号在名称前。报名与押金分别记录计划和实际金额；人民币使用手动汇率，不是实时报价，缺金额或汇率不猜测。|Ten currencies alphabetically: AUD, CNY, EUR, GBP, HKD, JPY, KRW, MOP, SGD, USD, code/symbol before names. Fees/deposits keep plan/actual separate. CNY uses manual rates, not live quotes; no guessed missing values.|AUD・CNY・EUR・GBP・HKD・JPY・KRW・MOP・SGD・USD順、コードと記号を名称前へ。予定額と実額は別、人民元は手動レートで不足値は推測しません。|Zehn Währungen alphabetisch: AUD, CNY, EUR, GBP, HKD, JPY, KRW, MOP, SGD, USD, Code/Symbol vor Namen. Plan-/Istbeträge getrennt, CNY mit manuellem Kurs, keine Livekurse oder Schätzungen.
受限详细模式不提供完整备份。验证查看密码或关闭保护后可导出JSON，含专业、进度、备注、金额、准备清单、全部考试场次及配置，不含密码或反馈。旧备份没有准备字段仍可读取；导入整份替换而非合并，请妥善保管。|Restricted details cannot export full backups. Verification or disabled protection permits JSON with programs, progress, notes, costs, preparation, all sittings and settings, not passwords/feedback. Old backups remain readable. Import replaces rather than merges; store safely.|制限付き詳細は完全バックアップ不可。閲覧認証または保護解除後に専攻・進捗・メモ・費用・準備・全試験・設定をJSON出力し、パスワードと意見は除外。旧データも読込可能、取込は統合でなく全置換です。|Eingeschränkte Details ohne Vollbackup. Nach Leseprüfung/Schutzabschaltung JSON mit Studiengängen, Fortschritt, Notizen, Kosten, Vorbereitung, allen Terminen/Einstellungen, ohne Passwörter/Feedback. Alte Backups lesbar; Import ersetzt statt zu vereinen. Sicher lagern.
网页作者CarlosJoe署名位于本说明书使用条款之后；角色模型与贴图仍保留各自原作者署名，不改变素材版权。|Website author CarlosJoe is credited after the user manual's terms. Model/texture creator credits and rights remain.|ウェブ作者CarlosJoeの署名は説明書の規約後です。モデル・テクスチャの作者表示と権利は保持します。|Websiteautor CarlosJoe steht nach den Bedingungen des Benutzerhandbuchs. Modell-/Textururheber und Rechte bleiben.
准备清单和考试在对应窗口统一保存，取消不修改；失败保留草稿。清空7环节和6项全局任务不会清除前期材料／成绩，需在对应记录中明确编辑或删除；完整备份包含准备记录。|Save preparation/exams together in their dialog; cancel changes nothing, errors retain drafts. Clearing seven stages/six global tasks does not remove preparation: edit/delete it explicitly. Full backups include preparation.|準備と試験は対応画面で保存し、取消は変更せず失敗も草稿保持。7段階と6共通タスク消去は準備・成績を消しません。個別に編集・削除し完全バックアップには含みます。|Vorbereitung/Prüfungen im Dialog speichern; Abbruch unverändert, Fehler behalten Entwurf. Leeren von sieben Phasen/sechs Aufgaben löscht Vorbereitung nicht; ausdrücklich bearbeiten/löschen. Vollbackups enthalten sie.
隐私升级会一次性勾选全部七项：院校、专业、难度、优先度、费用金额、备注、前期材料与考试。原保护开关、查看密码不变，已关闭保护不会自动开启。之后可自行调整并保存；旧查看授权需重新验证，管理权限不变。|Upgrade selects all seven fields once: school, program, difficulty, priority, costs, notes and preparation/exams. Protection switch/password stay; disabled protection stays off. Adjust later as needed. Old viewing grants need revalidation, admin rights remain.|大学・専攻・難易度・優先度・費用・メモ・準備と試験を一度全選択。保護スイッチとパスワードは維持し無効な保護を勝手に有効化しません。後で調整可能、旧閲覧権限は再認証し管理権限は維持。|Upgrade wählt einmal alle sieben Felder: Hochschule, Studiengang, Schwierigkeit, Priorität, Kosten, Notizen, Vorbereitung/Prüfungen. Schalter/Passwort bleiben, deaktivierter Schutz bleibt aus. Später anpassbar. Alte Leserechte neu bestätigen; Verwaltung bleibt.
备注保护在本地及服务端移除各环节、材料和考试备注；材料／考试保护移除整份准备信息。原文不删除，请在进度及材料窗口逐项检查编辑不必要的敏感内容；自定义名称仍需自行检查。受限视图不能导出完整备份。|Notes protection removes stage/material/exam notes locally and server-side; preparation protection removes all preparation. Originals stay. Review and edit sensitive content in progress/material dialogs and check custom names. Restricted views cannot export full backups.|メモ保護は段階・書類・試験メモをローカルとサーバーで除外、準備保護は全準備情報を除外。原文は残し編集画面で不要な機密内容と独自名称を確認してください。制限表示は完全バックアップ不可。|Notizschutz entfernt Phasen-/Unterlagen-/Prüfungsnotizen lokal und serverseitig; Vorbereitungsschutz entfernt alles dazu. Originale bleiben. Sensibles im Editor und eigene Namen prüfen. Kein Vollbackup in eingeschränkter Ansicht.
升级后隐藏项会一次性全部勾选，沿用原保护开关及查看密码；此后可自行调整。费用金额包含币种、汇率和汇总；备注与前期材料／考试在未验证的响应中移除，原文保留。请逐项检查备注并在进度或材料编辑中清理不必要的敏感内容；自定义名称仍需自行检查。录取模式仅公开Offer安全信息。|Upgrade selects all fields once, keeping protection/password; adjust later. Costs include currency, rates and totals. Protected notes/preparation/exams are omitted from unverified responses, originals retained. Review notes and custom names in editors. Admission view shows safe Offer fields only.|更新で一度全選択し保護とパスワードを維持、以後調整可能。費用は通貨・レート・合計を含み、保護されたメモ・準備・試験は未認証応答から除外し原文保持。編集画面でメモや独自名称を確認。合格表示は安全なOfferのみ。|Upgrade wählt einmal alle Felder; Schutz/Passwort bleiben, später anpassbar. Kosten enthalten Währung, Kurse, Summen. Geschützte Notizen/Vorbereitung/Prüfungen fehlen unbestätigt, Originale bleiben. Notizen/eigene Namen im Editor prüfen. Zulassungsansicht nur sichere Zusagefelder.
确认关闭敏感信息？将隐藏管理员勾选的院校、专业、难度、优先度、费用金额、备注及前期材料与考试，保留未勾选的只读内容；不修改原文或保护设置，已下载的副本无法收回。|Hide selected schools, programs, difficulty, priority, costs, notes and preparation/exams? Other content stays read-only. Originals/protection unchanged; downloaded copies cannot be recalled.|選択された大学・専攻・難易度・優先度・費用・メモ・準備と試験を隠しますか？未選択は閲覧可能のまま、原文と保護設定は変えず取得済み複製は回収できません。|Ausgewählte Hochschulen, Studiengänge, Schwierigkeit, Priorität, Kosten, Notizen und Vorbereitung/Prüfungen verbergen? Andere Inhalte bleiben lesbar. Originale/Schutz unverändert, heruntergeladene Kopien nicht rückholbar.
前期材料、多场成绩与更完整的隐私|Preparation, exam sittings and fuller privacy|出願前準備・複数試験・より完全な保護|Vorbereitung, Prüfungstermine und mehr Datenschutz
新增账号共用材料清单、多类多场考试、版本量表与有效期提醒；主要面板支持平滑折叠，手机使用独立准备窗口。|Shared preparation, multiple exams/sittings, version scales and validity reminders; smooth panel collapse and mobile dialogs.|共通準備リスト、複数試験と日程、版別量表と期限通知、滑らかな開閉とスマホ画面を追加。|Gemeinsame Vorbereitung, mehrere Prüfungen/Termine, Versionsskalen und Fristen; sanfte Panelanimation und mobile Dialoge.
筛选控件统一，缴费安全推进网申与录取，难度扩至D1/D2/D3，十币种按代码排序；说明书加入琪亚娜引文，作者移至条款之后。|Unified filters, safe paid-fee progress linking, D1/D2/D3 and ten sorted currencies; Kiana quotation in the manual, author after terms.|欄の統一、支払と進捗の安全連動、D1/D2/D3と10通貨、キアナの引用と規約後の作者表示。|Einheitliche Filter, sichere Zahlungsfortschreibung, D1/D2/D3 und zehn Währungen; Kiana-Zitat und Autor nach Bedingungen.
旧隐私选择升级为全部勾选，沿用保护开关与查看密码；新增备注与材料／成绩保护，原文保留，旧查看授权需重新验证。|Legacy privacy selects all, retaining protection/password. New note/preparation/result protection retains originals; old grants require revalidation.|旧設定は全選択へ、保護とパスワード維持。メモ・準備・成績の新保護は原文保持、旧権限は再認証。|Alte Auswahl vollständig, Schutz/Passwort bleiben. Neuer Notiz-/Vorbereitungs-/Ergebnisschutz erhält Originale, alte Rechte neu bestätigen.
`
export const phase23Messages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(line => {
  const [key, en, ja, de] = line.split('|')
  return [key, [en, ja, de] as const]
}))
const guide: readonly (readonly [string, string, string])[] = [
  ['Select Before applying to show account-wide preparation: passport, transcripts, WES, CV, employment, awards, publications, education, translations, referees, portfolio and funding. Record status, dates and notes without uploading originals. Phones use a separately scrolling dialog.', '出願前を選ぶと共通準備リストを表示。旅券・成績・WES・CV・就労・賞・論文・学歴・翻訳公証・推薦者・作品集・資金の進捗と日付・メモを記録し原本は送信しません。スマホは独立スクロール画面です。', 'Vor Bewerbung zeigt kontoweite Vorbereitung: Pass, Noten, WES, CV, Arbeit, Auszeichnungen, Publikationen, Bildung, Übersetzungen, Referenzen, Portfolio, Finanzierung. Status, Daten, Notizen ohne Originaluploads. Mobil separat scrollbar.'],
  ['Select multiple language/GRE/GMAT types and sittings with date, version/level, total and components. Blank is not zero. Version changes or deletion require confirmation, no conversions. GRE shows V+Q reference sum, writing separate; paper TestDaF uses component TDN without numeric total.', '語学・GRE/GMATを複数種類・複数回選択し日付・版・レベル・総合・各科を記録。空欄は0でなく、変更や削除は確認し換算しません。GREはV+Q参考合計と別の作文、紙TestDaFは各科TDNで数字総合点なし。', 'Mehrere Sprach-/GRE-/GMAT-Typen und Termine mit Datum, Version/Niveau, Gesamt-/Teilwerten. Leer ist nicht null Punkte. Wechsel/Löschen mit Bestätigung, keine Umrechnung. GRE V+Q-Referenzsumme, Schreiben separat; Papier-TestDaF Teil-TDN ohne Gesamtscore.'],
  ['IELTS/TOEFL/DET/PTE: two-year reference; GRE/GMAT: five. TOPIK: two years from result publication, never guessed if missing. JLPT/TestDaF/DELF-DALF/DELE certificates have no fixed expiry; schools may require recent results. Reminders within 90 days or after expiry do not delete records. Reports and school rules prevail.', 'IELTS/TOEFL/DET/PTEは2年、GRE/GMATは5年目安。TOPIKは発表日から2年、未入力時は推測なし。JLPT/TestDaF/DELF-DALF/DELEは固定期限なし、大学が近期成績を求める場合あり。90日以内と期限切れを通知し記録保持。報告書と大学要件を優先。', 'IELTS/TOEFL/DET/PTE zwei Jahre, GRE/GMAT fünf als Richtwert. TOPIK zwei Jahre ab Veröffentlichung, ohne Datum keine Schätzung. JLPT/TestDaF/DELF-DALF/DELE ohne feste Frist, Hochschule kann aktuelle Ergebnisse verlangen. Hinweise ab 90 Tagen/nach Ablauf löschen nichts. Bericht/Hochschulregeln gelten.'],
  ['Main panels smoothly collapse/expand at the right, supporting keyboards and reduced motion. Content and drafts remain; no business data/timestamps change. Calendar navigation and stage filtering expand planning.', '主要パネルは右側から滑らかに開閉し、キーボードと動きの低減に対応。内容と草稿・データ・更新時刻は保持し、カレンダー移動や段階絞込で計画表を展開。', 'Hauptfelder rechts sanft ein-/ausklappen, mit Tastatur und reduzierter Bewegung. Inhalt/Entwürfe, Daten und Zeitstempel bleiben. Kalendernavigation/Phasenfilter öffnen Planung.'],
  ['Preparation directly displays recorded totals, components and percentiles for each sitting; blank is not zero. GMAT editions allow report-based total and section percentile ranks (0–100%, up to two decimals), without conversion. An optional GRE V+Q reference percentile is unofficial: ETS provides no combined percentile; never average or add section percentiles. Scores and percentiles follow the Preparation and exam results privacy option: protected data is omitted before verification, originals retained.', '準備欄に各回の総合点・各科・順位を直接表示し空欄は0にしません。GMAT各版は報告書の総合・各科パーセンタイル（0–100%、小数第2位まで）を記録し換算なし。GRE V+Q順位は任意の非公式参考値でETSは公式合計順位を提供せず、各科順位の平均・加算は不可。成績と順位は準備書類・試験成績の保護設定に従い未認証データから除外し原文保持。', 'Vorbereitung zeigt erfasste Gesamt-/Teilwerte und Perzentile je Termin; leer ist nicht null Punkte. GMAT-Versionen erlauben Gesamt-/Teilperzentile laut Bericht (0–100%, bis zwei Dezimalstellen), ohne Umrechnung. Optionales GRE-V+Q-Perzentil ist inoffiziell: ETS bietet kein Gesamtperzentil; Teilperzentile nie mitteln oder addieren. Punkte/Perzentile folgen dem Schutz für Unterlagen und Prüfungsergebnisse: vor Bestätigung entfernt, Originale bleiben.'],
]
PREPARATION_GUIDE.forEach((key, i) => { phase23Messages[key] = guide[i] })
