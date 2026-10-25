import type { Currency, GlobalKey, SortMode, StageConfig } from '../types'

export const STAGES: readonly StageConfig[] = [
  { key: 'ps', label: 'PS进度', options: [
    { value: 'PS未完成', tone: 'orange', advances: true, complete: false },
    { value: 'PS待修改', tone: 'purple', advances: true, complete: false },
    { value: 'PS完成', tone: 'green', advances: true, complete: true },
  ] },
  { key: 'application', label: '网申进度', options: [
    { value: '未开始', tone: 'darkgray', advances: false, complete: false },
    { value: '计划递交', tone: 'purple', advances: true, complete: false },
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
  ] },
  { key: 'admission', label: '录取状态', options: [
    { value: '等待中', tone: 'gray', advances: true, complete: false },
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
  { value: 'CNY', label: 'CNY 人民币' }, { value: 'HKD', label: 'HKD 港币' },
  { value: 'SGD', label: 'SGD 新加坡元' }, { value: 'GBP', label: 'GBP 英镑' }, { value: 'USD', label: 'USD 美元' },
]

export const GLOBAL_TASKS: { key: GlobalKey; label: string; hint: string }[] = [
  { key: 'housing', label: '宿舍进度', hint: '给新的生活找一个落脚点' },
  { key: 'flight', label: '机票进度', hint: '下一站，即将出发' },
  { key: 'savings', label: '存款进度', hint: '准备好你的资金证明' },
  { key: 'medical', label: '体检进度', hint: '健康开启新的旅程' },
  { key: 'uncon', label: 'Uncon/Firm', hint: '确认最终入学资格' },
  { key: 'visa', label: '签证进度', hint: '为远行准备最后一张通行证' },
]
