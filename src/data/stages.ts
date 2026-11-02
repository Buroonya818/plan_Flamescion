import type { Currency, GlobalKey, SortMode, StageConfig, StatusOption } from '../types'

// Keep the stable `ps` archive key; normalize historical values only when reading.
export const LEGACY_PS_OPTIONS: readonly StatusOption[] = [
  { value: 'PS未完成', tone: 'orange', advances: true, complete: false },
  { value: 'PS待修改', tone: 'purple', advances: true, complete: false },
  { value: 'PS完成', tone: 'green', advances: true, complete: true },
]
export const MATERIAL_STATUS_MIGRATION: Readonly<Record<string, string>> = {
  PS未完成: '材料未准备', PS待修改: '材料欠缺', PS完成: '材料已备全',
}
export const materialStatus = (status: string | null) => status !== null && Object.hasOwn(MATERIAL_STATUS_MIGRATION, status) ? MATERIAL_STATUS_MIGRATION[status] : status
export const applicationStatus = (status: string | null) => status === '计划递交' ? '填表完成' : status
export const LEGACY_APPLICATION_OPTIONS: readonly StatusOption[] = [
  { value: '未开始', tone: 'darkgray', advances: false, complete: false },
  { value: '计划递交', tone: 'purple', advances: true, complete: false },
  { value: '已递交', tone: 'green', advances: true, complete: true },
]

export const STAGES: readonly StageConfig[] = [
  { key: 'ps', label: '材料进度', options: [
    { value: '材料未准备', tone: 'orange', advances: false, complete: false },
    { value: '材料欠缺', tone: 'purple', advances: true, complete: false },
    { value: '材料已备全', tone: 'green', advances: true, complete: true },
  ] },
  { key: 'application', label: '网申进度', options: [
    { value: '未开始', tone: 'darkgray', advances: false, complete: false },
    { value: '部分填表', tone: 'blue', advances: true, complete: false },
    { value: '填表完成', tone: 'purple', advances: true, complete: false },
    { value: '已递交', tone: 'green', advances: true, complete: true },
  ] },
  { key: 'fee', label: '报名进度', options: [
    { value: '已缴费', tone: 'green', advances: true, complete: true },
    { value: '待缴费', tone: 'orange', advances: true, complete: false },
  ] },
  { key: 'recommendation', label: '网推进度', options: [
    { value: '未开始', tone: 'gray', advances: false, complete: false },
    { value: '不需要·需二次确认', tone: 'yellow', advances: true, complete: false },
    { value: '全部提交', tone: 'green', advances: true, complete: true },
    { value: '部分提交', tone: 'blue', advances: true, complete: false },
    { value: '计划推荐人中', tone: 'purple', advances: true, complete: false },
  ] },
  { key: 'admission', label: '录取状态', options: [
    { value: '等待中', tone: 'purple', advances: true, complete: false },
    { value: '补充材料', tone: 'blue', advances: true, complete: false },
    { value: '笔试', tone: 'blue', advances: true, complete: false },
    { value: '面试', tone: 'blue', advances: true, complete: false },
    { value: 'WL', tone: 'orange', advances: true, complete: false },
    { value: 'Offer', tone: 'green', advances: true, complete: true },
    { value: '拒信', tone: 'red', advances: true, complete: true },
  ] },
  { key: 'decision', label: 'Offer决断', options: [
    { value: '未开始', tone: 'gray', advances: false, complete: false },
    { value: '计划决断', tone: 'purple', advances: true, complete: false },
    { value: '已接受', tone: 'green', advances: true, complete: true },
    { value: '已放弃', tone: 'orange', advances: true, complete: true },
  ] },
  { key: 'deposit', label: '押金进度', options: [
    { value: '未缴纳', tone: 'gray', advances: false, complete: false },
    { value: '计划缴纳', tone: 'purple', advances: true, complete: false },
    { value: '已缴纳', tone: 'green', advances: true, complete: true },
  ] },
]

export const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'serial', label: '按序号' }, { value: 'priority', label: '按优先度 A–E' },
  { value: 'difficulty', label: '按难度' }, { value: 'progress', label: '按申请进度' },
  { value: 'custom', label: '自定义' },
]

export const CURRENCIES: { value: Currency; label: string }[] = [
  { value: 'AED', label: 'AED د.إ 阿联酋迪拉姆' }, { value: 'AUD', label: 'AUD A$ 澳大利亚元' },
  { value: 'CAD', label: 'CAD C$ 加拿大元' }, { value: 'CHF', label: 'CHF Fr 瑞士法郎' },
  { value: 'CNY', label: 'CNY￥人民币' }, { value: 'DKK', label: 'DKK kr 丹麦克朗' },
  { value: 'EUR', label: 'EUR € 欧元' }, { value: 'GBP', label: 'GBP £ 英镑' },
  { value: 'HKD', label: 'HKD HK$ 港币' }, { value: 'JPY', label: 'JPY ¥ 日元' },
  { value: 'KRW', label: 'KRW ₩ 韩元' }, { value: 'MOP', label: 'MOP MOP$ 澳门元' },
  { value: 'MYR', label: 'MYR RM 马来西亚林吉特' }, { value: 'NZD', label: 'NZD NZ$ 新西兰元' },
  { value: 'QAR', label: 'QAR ر.ق 卡塔尔里亚尔' },
  { value: 'RUB', label: 'RUB ₽ 俄罗斯卢布' }, { value: 'SEK', label: 'SEK kr 瑞典克朗' },
  { value: 'SGD', label: 'SGD S$ 新加坡元' }, { value: 'THB', label: 'THB ฿ 泰铢' },
  { value: 'USD', label: 'USD US$ 美元' },
]

export const GLOBAL_TASKS: { key: GlobalKey; label: string; hint: string }[] = [
  { key: 'housing', label: '宿舍进度', hint: '给新的生活找一个落脚点' },
  { key: 'flight', label: '机票进度', hint: '下一站，即将出发' },
  { key: 'savings', label: '存款进度', hint: '准备好你的资金证明' },
  { key: 'medical', label: '体检进度', hint: '健康开启新的旅程' },
  { key: 'uncon', label: 'Uncon/Firm', hint: '确认最终入学资格' },
  { key: 'visa', label: '签证进度', hint: '为远行准备最后一张通行证' },
]
