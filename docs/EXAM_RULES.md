# 1.10.1 考试成绩规则与来源

核对日期：2026-10-30。仅作成绩记录与有效期提醒，不计算录取资格、跨考试换分或伪造官方总分。实际报告及接收院校要求优先；历史记录按用户选择的考试版本保存，不因当前版本更新擅自换算。

| 考试 | 成绩字段／范围 | 有效期口径 | 官方来源 |
|---|---|---|---|
| IELTS | 总分及听读写说0–9，0.5档 | 官方建议考试后2年，院校可另定 | [IELTS计分及有效期](https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail) |
| TOEFL iBT旧版 | 总分0–120，听读写说各0–30 | 考试后2年 | [ETS](https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html) |
| TOEFL iBT 2026版 | 2026-01-21起，总分及听读写说1–6，0.5档；过渡期0–120对照总分仅按报告另填，不自动换算 | 考试后2年 | [ETS新版量表](https://www.ets.org/toefl/institutions/ibt/score-scale-update.html) |
| DET | 总分及听读写说／综合分项10–160；按报告记录，不从旧版缺失分项猜测 | 考试后2年 | [量表](https://englishtest.duolingo.com/scores)、[官方2024指南含有效期](https://englishtest-static.duolingo.com/media/resources/test-taker-guide/DET%20Official%20Guide%202024%20English.pdf)、[2026指南](https://englishtest-static.duolingo.com/media/resources/DET_Scoring%20Guide%20for%20Teachers%20%282026%29.pdf) |
| PTE Academic | 总分及听读写说10–90，总分不是分科平均 | 考试后2年，院校可另定 | [Pearson](https://www.pearsonpte.com/pte-academic)、[成绩指南](https://www.pearsonpte.com/content/dam/ELL/pte/pearsonpte/resources/PTE-Academic-Test-Taker-Score-Guide.pdf) |
| JLPT | N1–N3总分0–180、语言知识／读／听各0–60；N4–N5语言知识与阅读合并0–120、听0–60；无口语或写作成绩 | 证书不失效，院校可要求近期成绩 | [分科](https://www.jlpt.jp/e/guideline/results.html)、[FAQ](https://www.jlpt.jp/e/faq/#anchor43) |
| TestDaF纸考 | 听读写说各TDN3／4／5或低于TDN3；没有官方单一数字总分 | 证书无期限，院校可要求近期 | [FAQ](https://www.testdaf.de/de/teilnehmende/mein-testdaf/faq/faq-ergebnisse-und-zertifikat) |
| TestDaF数字版 | 各科0–20、总分0–80，并有各科TDN；不与纸考直接相加换算 | 同上 | [数字版计分](https://www.testdaf.de/de/teilnehmende/der-digitale-testdaf/auswertung-des-digitalen-testdaf)、[考试章程](https://www.testdaf.de/fileadmin/testdaf/downloads/Dokumente/TestDaF-Pruefungsordnung_10-2020.pdf) |
| DELF／DALF | A1–B2为DELF，C1／C2为DALF；总分0–100；C2与其他等级的分科结构不同，不能统一四科模板 | 文凭终身有效，院校可另定时限 | [DELF](https://www.france-education-international.fr/diplome/delf-tout-public)、[DALF](https://www.france-education-international.fr/diplome/dalf) |
| DELE | A1–C2，总分0–100；A1–C1四科各25，C2整合三项结构需按官方指南核对，不能假装四科独立 | 文凭无限期，院校可另定 | [FAQ](https://examenes.cervantes.es/es/dele/preguntas-frecuentes)、[官方指南目录](https://examenes.cervantes.es/es/dele/preparar-prueba) |
| TOPIK | I PBT总分200，II PBT总分300；I IBT400、II IBT600，分科范围依形式，不进行PBT／IBT线性换算 | **成绩公布日起2年**，必须另有公布日期，不用考试日冒充 | [NIIED现行量表](https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview)、[官方考务机构2025 IBT指南](https://www.hkeaa.edu.hk/DocLibrary/ipe/TOPIK/TOPIK-ibt-Guideline-for-Candidates-HK-2025.pdf) |
| GRE General | V、Q各130–170，写作0–6、0.5档；V+Q可显示260–340参考合计，不称包含写作的官方总分 | 考试后5年可送分 | [ETS](https://www.ets.org/gre/test-takers/general-test/scores/get-scores.html) |
| GMAT旧版 | 总分200–800，Q／V、IR及AWA分别记录；不和Focus直接换分 | 考试后5年 | [GMAC旧／新版说明](https://www.mba.com/exams-and-exam-prep/gmat-exam/gmat-focus-evolving-score-scale) |
| GMAT Focus／现行GMAT | 总分205–805，间隔10且尾数5；Q／V／DI各60–90整数，不能简单相加成总分 | 考试后5年 | [GMAC计分及期限](https://www.mba.com/exams/gmat-exam/scores) |

## 实现边界

- 每场独立记录，允许尚未出分的空分项；空白不是0。已填数值须有限、符合所选版本的范围和步长。等级／版本改变时先提示不兼容分项，不静默丢成绩。
- 有效期以公历年计算，闰日落在非闰年时截止到2月底；临近90天时提示，不阻止留存过期记录。TOPIK未填公布日期时仅提示待补，不猜截止日。
- JLPT、TestDaF、DELF-DALF、DELE不显示伪造过期日；所有类型提示核对院校的近期要求。未报名、未来考试不冒称已取得有效成绩。
- 页面只展示静态指南／用户填写记录；不会自动调用考试平台、上传成绩或证件。可点击官方链接自行核对，来源不随业务备份泄露私人信息。
- 已补核：DALF C2为听说／读写两项各50（[官方示例首页](https://www.france-education-international.fr/document/dalf-c2sujet-demo2candidatcollpe)）；DELE C2三项上限33.33／33.33／33.34（[2024官方指南34–35页](https://examenes.cervantes.es/sites/default/files/Guia_examen_dele_C2_2024_2.pdf)）。法／西考试按报告允许两位小数，不声称固定半分档、不自动求总分。
- GMAT旧版Q／V现行回顾页称6–51，但[官方CSV规格](https://www.gmac.com/-/media/files/gmac/about-us/2023-score-reporting-portal/gmat-focus/data-file-layout-for-gmat-focus-edition-scores-csv-sep-2023.pdf?la=en)及早期官方材料允许0–60；为历史兼容按0–60校验并提示典型6–51，IR 1–8、AWA 0–6。新版总分尾数5且步长10。不得把典型区间强加给合法历史报告。

## 1.10.1 百分位与直接展示（补核：2026-10-31）

- [GMAC现行成绩解读](https://www.mba.com/exams/gmat-exam/scores/understanding-your-score)明确提供总分及Q／V／DI各科百分位。旧版总分／Q／V／IR／AWA亦允许按原报告记录；所有百分位均可选，0–100%，最多两位小数。百分位随参考人群／发布年份变化，不内置固定换算表，不从分数推算或跨版本换分。
- [ETS成绩解读](https://www.ets.org/gre/test-takers/general-test/scores/understand-scores.html)及其官方解释资料分别提供V／Q／AWA百分位，并不提供V+Q合计的官方百分位。按用户要求保留“V+Q总分百分位（参考，非官方）”自填项，不平均或相加单科百分位，不冒称官方排名。V+Q分数只在两科均填写时显示参考合计，写作独立。
- 准备区显示每场版本、日期及已填成绩／百分位，空白不作0、TDN显示等级而非内部索引；仅填百分位不视为已出分。所有摘要及原记录沿用preparation隐藏项，由服务端／本地边界移除，隐藏不会清除原始成绩或隐私选择。
