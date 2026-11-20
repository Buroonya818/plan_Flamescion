import packageInfo from '../../package.json' with { type: 'json' }

/** Keep startup/version checks independent of the full manual and release history. */
export const APP_VERSION = packageInfo.version
export interface ReleaseNote { version: string; date: string; status: 'testing' | 'accepted'; title: string; changes: readonly string[] }
export const CURRENT_RELEASE: ReleaseNote = { version: '2.6.1', date: '2026-11-20', status: 'accepted', title: '双层录取状态与工作台便捷操作', changes: [
  '首次访问按系统语言匹配五种界面，不支持的语言使用英语；记住手动选择。登录按钮和下方三个入口整行对齐。',
  '最新动向可单选或多选发布语言，默认当前界面，简体和繁体互通。正文与红点按语言显示，利好、正常、不利用绿、蓝、红区分。',
  '启航地图按账号在本浏览器记住出发城市，切换账号不会继承上个账号的出发地。',
  '直接点击阶段任务中的难度或优先度即可更换；大学、优先度、难度均支持多选。全部专业的网推为“全部提交”时，推荐人看板显示祝贺。',
  '录取主状态与补充材料、笔试、面试等跟进事项分开。已安排的面试在日历和等待区醒目提醒并保留可用校徽；等待排列移入操作栏，“庆祝”右侧可刷新状态。',
  '在“网推多选项”设置实际费用结算币种，支持现有全部20种货币，跨币沿用手动汇率。两本说明书与五语言同步，无新依赖。',
] }
