import packageInfo from '../../package.json' with { type: 'json' }

/** Keep startup/version checks independent of the full manual and release history. */
export const APP_VERSION = packageInfo.version
export interface ReleaseNote { version: string; date: string; status: 'testing' | 'accepted'; title: string; changes: readonly string[] }
export const CURRENT_RELEASE: ReleaseNote = { version: '2.6.2', date: '2026-11-20', status: 'accepted', title: '下拉筛选与等待计时', changes: [
  '大学、优先度和难度可在下拉列表中单选或多选。难度与优先度标签去掉笔图标，仍可直接点标签更换。',
  '“美好即将抵达......”恢复显示等待天数，不再显示面试强提醒。录取跟进、面试时间和任务日历提醒保留。',
  '管理配置页签改名为“网推多选项与交易货币设置”，推荐人选项及实际费用结算规则不变。',
  '申请总览与任务日历并排展开时等高，窄屏依旧上下排列。五语言与两本说明书同步，无新增技术栈。',
] }
