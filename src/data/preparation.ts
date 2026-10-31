import type { ExamType, PreparationStatus } from '../types'

export const PREPARATION_GUIDE = [
  '选择阶段汇总的“申请前”，下方会显示全账号共用的前期材料准备进度。护照、成绩单、WES、CV、工作证明、奖项、论文、学历证明、翻译公证、推荐人、作品集和资金规划等可分别记录进度、日期与备注；不上传原件。手机通过入口打开独立滚动窗口。',
  '语言及GRE/GMAT可多选，每类可记录多场考试、考试日期、版本或等级、总分及分项。空白不是0；切换版本或删除场次需要确认，不自动换分。GRE只显示V+Q参考合计，写作单列；纸考TestDaF记录各科TDN，没有数字总分。',
  'IELTS、TOEFL、DET、PTE参考2年，GRE/GMAT参考5年；TOPIK从成绩公布日起2年，未填公布日不猜期限。JLPT、TestDaF、DELF-DALF、DELE证书无固定失效期，但院校可要求近期成绩。临近90天或过期会提醒，不删除记录；以报告和院校要求为准。',
  '主要功能框右侧可平滑折叠或展开，支持键盘和减少动态；折叠保留内容与草稿，不更改申请数据或修改时间。日历定位和阶段筛选会展开任务规划。',
  '准备区直接显示每场已填总分、分项和百分位，空白不作0。GMAT各版本可填写总分及单科百分位（0–100%，最多两位小数），按报告记录，不自动换算。GRE可另填V+Q总分参考百分位，但ETS不提供官方合计百分位，不可将单科百分位平均或相加。成绩及百分位统一受“前期材料与考试成绩”隐藏项保护，未验证时从展示数据中移除，原文保留。',
] as const

export const PREPARATION_ITEMS = [
  { id: 'passport', label: '护照办理' }, { id: 'language', label: '语言标化考试成绩' },
  { id: 'graduate-exams', label: 'GRE/GMAT考试成绩' }, { id: 'transcript', label: '学校标准成绩单' },
  { id: 'wes', label: '（北美专用）WES分数转换单' }, { id: 'cv', label: '通用CV' },
  { id: 'employment', label: '工作/实习/在岗证明' }, { id: 'awards', label: '荣誉奖项/专业证书' },
  { id: 'publications', label: '论文会议期刊' }, { id: 'education', label: '毕业/学位/在读证明' },
  { id: 'translation', label: '材料翻译与公证' }, { id: 'referees', label: '推荐人联系与推荐信准备' },
  { id: 'portfolio', label: '作品集/写作样本' }, { id: 'statement', label: '个人陈述/研究计划初稿' },
  { id: 'funding', label: '资金证明与资助规划' }, { id: 'photo', label: '证件照片与扫描件整理' },
] as const
export const PREPARATION_STATUSES: { value: PreparationStatus; label: string }[] = [
  { value: 'unset', label: '未设置' }, { value: 'working', label: '准备中' }, { value: 'ready', label: '已备妥' }, { value: 'na', label: '不适用' },
]
export const EXAM_TYPES: { value: ExamType; label: string; graduate?: boolean }[] = [
  { value: 'ielts', label: '雅思 IELTS' }, { value: 'toefl', label: '托福 TOEFL iBT' },
  { value: 'det', label: '多邻国 DET' }, { value: 'pte', label: 'PTE Academic' },
  { value: 'jlpt', label: '日本语能力测试 JLPT' }, { value: 'testdaf', label: '德福 TestDaF' },
  { value: 'delf-dalf', label: '法语 DELF-DALF' }, { value: 'dele', label: '西班牙语 DELE' },
  { value: 'topik', label: '韩国语能力测试 TOPIK' }, { value: 'gre', label: 'GRE', graduate: true },
  { value: 'gmat', label: 'GMAT（旧版）', graduate: true }, { value: 'gmat-focus', label: 'GMAT Focus / 现行GMAT', graduate: true },
]
export interface ScoreField { id: string; label: string; min: number; max: number; step: number; choices?: string[]; unit?: '%' }
export interface ExamVariant { id: string; type: ExamType; label: string; fields: ScoreField[]; years: number | null; source: string }
const score = (id: string, label: string, min: number, max: number, step = 1): ScoreField => ({ id, label, min, max, step })
const skills = (min: number, max: number, step = 1) => ['听力', '阅读', '写作', '口语'].map((label, i) => score(['listening', 'reading', 'writing', 'speaking'][i], label, min, max, step))
const total = (min: number, max: number, step = 1) => score('total', '总分', min, max, step)
const percentile = (id: string, label: string): ScoreField => ({ ...score(id, label, 0, 100, .01), unit: '%' })
const withPercentiles = (fields: ScoreField[]) => fields.flatMap(f => [f, percentile(`${f.id}-percentile`, `${f.label}百分位排名`)])
const french = 'https://www.france-education-international.fr/diplome/dalf'
const spanish = 'https://examenes.cervantes.es/es/dele/preparar-prueba'
const gmat = 'https://www.gmac.com/gmat-other-assessments/about-the-gmat-exam'
export const EXAM_VARIANTS: ExamVariant[] = [
  { id: 'ielts', type: 'ielts', label: 'IELTS', fields: [total(0, 9, .5), ...skills(0, 9, .5)], years: 2, source: 'https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail' },
  { id: 'toefl-legacy', type: 'toefl', label: 'TOEFL iBT（2026-01-21前）', fields: [total(0, 120), ...skills(0, 30)], years: 2, source: 'https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html' },
  { id: 'toefl-2026', type: 'toefl', label: 'TOEFL iBT（2026-01-21起）', fields: [total(1, 6, .5), ...skills(1, 6, .5), score('comparison', '过渡期对照总分（按报告）', 0, 120)], years: 2, source: 'https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html' },
  { id: 'det', type: 'det', label: 'DET', fields: [total(10, 160, 5), ...skills(10, 160, 5), ...['Literacy', 'Comprehension', 'Conversation', 'Production'].map(label => score(label.toLowerCase(), label, 10, 160, 5))], years: 2, source: 'https://englishtest.duolingo.com/scores' },
  { id: 'pte', type: 'pte', label: 'PTE Academic', fields: [total(10, 90), ...skills(10, 90)], years: 2, source: 'https://www.pearsonpte.com/pte-academic' },
  ...['N1', 'N2', 'N3', 'N4', 'N5'].map(level => ({ id: `jlpt-${level}`, type: 'jlpt' as const, label: `JLPT ${level}`, fields: [total(0, 180), ...(Number(level[1]) <= 3 ? [score('knowledge', '语言知识', 0, 60), score('reading', '阅读', 0, 60)] : [score('knowledge-reading', '语言知识与阅读', 0, 120)]), score('listening', '听力', 0, 60)], years: null, source: 'https://www.jlpt.jp/e/guideline/results.html' })),
  { id: 'testdaf-paper', type: 'testdaf', label: 'TestDaF（纸考）', fields: skills(0, 3).map(f => ({ ...f, choices: ['低于TDN3', 'TDN3', 'TDN4', 'TDN5'] })), years: null, source: 'https://www.testdaf.de/de/teilnehmende/mein-testdaf/faq/faq-ergebnisse-und-zertifikat' },
  { id: 'testdaf-digital', type: 'testdaf', label: 'TestDaF（数字版）', fields: [total(0, 80), ...skills(0, 20)], years: null, source: 'https://www.testdaf.de/de/teilnehmende/der-digitale-testdaf/auswertung-des-digitalen-testdaf' },
  ...['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => ({ id: `french-${level}`, type: 'delf-dalf' as const, label: `${level.startsWith('C') ? 'DALF' : 'DELF'} ${level}`, fields: [total(0, 100, .01), ...(level === 'C2' ? [score('oral-integrated', '听说综合', 0, 50, .01), score('written-integrated', '读写综合', 0, 50, .01)] : skills(0, 25, .01))], years: null, source: french })),
  ...['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(level => ({ id: `dele-${level}`, type: 'dele' as const, label: `DELE ${level}`, fields: [total(0, 100, .01), ...(level === 'C2' ? [score('reception', '语言运用与听读理解', 0, 33.33, .01), score('written-integrated', '书面表达与互动', 0, 33.33, .01), score('oral-integrated', '口头表达与互动', 0, 33.34, .01)] : skills(0, 25, .01))], years: null, source: spanish })),
  ...(['pbt', 'ibt'] as const).flatMap(format => [1, 2].map(level => {
    const max = format === 'pbt' ? 100 : 200
    return { id: `topik-${level}-${format}`, type: 'topik' as const, label: `TOPIK ${level === 1 ? 'I' : 'II'} ${format.toUpperCase()}`, fields: [total(0, max * (level === 1 ? 2 : 3)), score('listening', '听力', 0, max), score('reading', '阅读', 0, max), ...(level === 2 ? [score('writing', '写作', 0, max)] : [])], years: 2, source: 'https://www.niied.go.kr/web/NIIED/contents/niiedEng/eng_topikOverview' }
  })),
  { id: 'gre', type: 'gre', label: 'GRE General', fields: [score('verbal', '语文 V', 130, 170), score('quant', '数学 Q', 130, 170), score('writing', '分析写作 AWA', 0, 6, .5), percentile('total-percentile', 'V+Q总分百分位（参考，非官方）')], years: 5, source: 'https://www.ets.org/gre/test-takers/general-test/scores/get-scores.html' },
  { id: 'gmat', type: 'gmat', label: 'GMAT（旧版）', fields: withPercentiles([total(200, 800, 10), score('quant', '数学 Q', 0, 60), score('verbal', '语文 V', 0, 60), score('ir', '综合推理 IR', 1, 8), score('writing', '分析写作 AWA', 0, 6, .5)]), years: 5, source: gmat },
  { id: 'gmat-focus', type: 'gmat-focus', label: 'GMAT Focus / 现行GMAT', fields: withPercentiles([total(205, 805, 10), score('quant', '数学 Q', 60, 90), score('verbal', '语文 V', 60, 90), score('di', '数据洞察 DI', 60, 90)]), years: 5, source: 'https://www.mba.com/exams/gmat-exam/scores' },
]
