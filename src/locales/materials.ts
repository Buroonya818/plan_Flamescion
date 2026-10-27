const rows = `
材料进度|Material progress|書類の準備状況|Unterlagenfortschritt
材料未准备|Materials not prepared|書類未準備|Unterlagen nicht vorbereitet
材料欠缺|Materials missing|書類不足|Unterlagen unvollständig
材料已备全|All materials ready|書類準備完了|Alle Unterlagen bereit
材料已备全与缺少项管理|Material readiness and missing items|書類の準備と不足項目の管理|Unterlagen und fehlende Dokumente verwalten
材料 已备全|Materials ready|書類準備完了|Unterlagen bereit
份材料清单| material sets|件の書類一式| Unterlagensätze
材料缺少|Missing materials|不足書類|Fehlende Unterlagen
材料多选项|Material items|書類の複数選択項目|Unterlagenelemente
CV|CV|履歴書（CV）|Lebenslauf (CV)
PS|Personal statement (PS)|志望理由書（PS）|Motivationsschreiben (PS)
实习证明|Internship certificate|インターンシップ証明書|Praktikumsnachweis
资产证明|Proof of assets|資産証明書|Vermögensnachweis
白底照片|White-background photo|白背景の写真|Foto mit weißem Hintergrund
身份证/护照扫描件|ID/passport scan|身分証明書・パスポートのスキャン|Ausweis-/Passkopie
可在“高级管理员配置 → 材料多选项”中新增、改名或删除选项。|Add, rename or delete items under Advanced settings → Material items.|高度な管理者設定 → 書類の複数選択項目で追加・改名・削除できます。|Elemente unter Erweiterte Einstellungen → Unterlagenelemente hinzufügen, umbenennen oder löschen.
配置“材料缺少”的多选项。改名会同步已有选择；删除会从全部专业移除该项。保存后统一生效，取消不修改存档。|Configure missing-material items. Renaming updates existing selections; deleting removes the item from all programs. Save applies all changes; Cancel leaves the archive unchanged.|不足書類の選択肢を設定します。改名は既存の選択に反映され、削除は全専攻の該当項目を解除します。保存で一括反映し、キャンセルでは変更しません。|Fehlende Unterlagen konfigurieren. Umbenennen aktualisiert bestehende Auswahlen; Löschen entfernt das Element aus allen Studiengängen. Speichern übernimmt alles; Abbrechen ändert nichts.
添加材料选项|Add material item|書類項目を追加|Unterlagenelement hinzufügen
材料选项引用无效。|Invalid material-item reference.|書類項目の参照が無効です。|Ungültiger Unterlagenverweis.
材料选项需唯一且为1–60字，最多50项。|Material items must be unique, 1–60 characters each, up to 50 items.|書類項目は重複不可、各1〜60文字、最大50件です。|Unterlagenelemente müssen eindeutig sein: je 1–60 Zeichen, höchstens 50 Elemente.
材料缺少项目无效。|Invalid missing-material item.|不足書類の項目が無効です。|Ungültiger Eintrag für fehlende Unterlagen.
该环节不支持缺少项目。|This stage does not support missing items.|この段階は不足項目に対応していません。|Diese Phase unterstützt keine fehlenden Elemente.
PS进度改为材料进度，提供材料未准备、材料欠缺、材料已备全三档，并兼容旧存档。|Personal-statement progress is now material progress, with not prepared, missing and all ready levels; older archives remain compatible.|PS進捗を書類の準備状況に変更し、未準備・不足・準備完了の3段階を追加。旧データにも対応します。|Der PS-Fortschritt wird zum Unterlagenfortschritt mit den Stufen nicht vorbereitet, unvollständig und vollständig; ältere Archive bleiben kompatibel.
材料欠缺支持多选缺少项；高级管理员可增删改材料选项，与其他配置统一保存或取消。|Select missing materials when incomplete; advanced administrators can add, rename or delete items in the shared save/cancel draft.|書類不足時に不足項目を複数選択でき、高度な管理者設定で追加・改名・削除し、他の設定と一括保存・キャンセルできます。|Fehlende Unterlagen mehrfach auswählen; erweiterte Administratoren können Elemente im gemeinsamen Entwurf hinzufügen, umbenennen oder löschen.
材料欠缺时可勾选“材料缺少”，默认CV、PS、实习证明、资产证明、白底照片及身份证/护照扫描件；材料已备全结束该环节待办。|For incomplete materials, select missing items: CV, PS, internship certificate, proof of assets, white-background photo and ID/passport scan. All materials ready completes this stage's tasks.|書類不足時はCV、PS、インターンシップ証明書、資産証明書、白背景写真、身分証明書・パスポートのスキャンから選択します。準備完了でこの段階のタスクを終了します。|Bei unvollständigen Unterlagen fehlende Elemente auswählen: CV, PS, Praktikums- und Vermögensnachweis, weißes Hintergrundfoto und Ausweis-/Passkopie. Vollständige Unterlagen beenden die Aufgaben dieser Phase.
高级管理员配置的“材料多选项”可增删改材料缺少项，改名同步已有选择，删除须确认；与网推等页签共用保存配置／取消。|Manage missing-material items in Advanced settings → Material items. Renaming updates selections; deletion requires confirmation. All tabs share Save settings/Cancel.|高度な管理者設定の書類項目で追加・改名・削除できます。改名は選択に反映され、削除は確認が必要です。他タブと保存・キャンセルを共用します。|Fehlende Unterlagen unter Erweiterte Einstellungen → Unterlagenelemente verwalten. Umbenennen aktualisiert Auswahlen; Löschen erfordert Bestätigung. Alle Tabs teilen Speichern/Abbrechen.
`

export const materialMessages: Record<string, readonly [string, string, string]> = Object.fromEntries(rows.trim().split('\n').map(line => {
  const [key, en, ja, de] = line.split('|')
  return [key, [en, ja, de]]
}))
