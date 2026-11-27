import { OVERVIEW_GUIDE } from './overviewGuide'
import { RANKING_GUIDE, RANKING_BACKUP_GUIDE, WAITING264_GUIDE } from './rankingGuide'
import { PREPARATION_GUIDE } from './preparation'
import { CURRENCY_GUIDE, UNIVERSITY_GUIDE } from './universityGuide'
import { ENGLISH_SCHOOL_GUIDE, EXPENSE_GUIDE, RECOMMENDER_GUIDE, WORKFLOW_PRIVACY_GUIDE } from './workflowGuide'
import { COPYRIGHT_GUIDE, LINKS_GUIDE, MOBILE_KNOWLEDGE_GUIDE, QUICK_GUIDE, SUPPORT_GUIDE, WAITING_COLOR_GUIDE } from './quickGuide'
import { APPLICATION_GUIDE, RECOMMENDATION_BOARD_GUIDE, RELEASE_POPUP_GUIDE } from './release230Guide'
import { ACCOUNT260_GUIDE, ACCESSIBILITY260_GUIDE, ART_RIGHTS260_GUIDE, AUTHOR260_GUIDE, CREST260_GUIDE, HISTORICAL_ART260_GUIDE, PERFORMANCE260_GUIDE, PRIVACY260_GUIDE, SAILING260_GUIDE, START260_GUIDE, TASK260_GUIDE, WAITING_NEW260_GUIDE } from './release260Guide'
import { CREST_PRIVACY_GUIDE, NEWS231_GUIDE, VISUAL_RECOMMENDATION_GUIDE } from './release231Guide'
import { NEWS240_GUIDE } from './release240Guide'
import { MOBILE250_GUIDE, NEWS250_GUIDE, WAITING250_GUIDE } from './release250Guide'
import { DIFFICULTY251_GUIDE, FINAL251_GUIDE, WAITING_SORT251_GUIDE } from './release251Guide'
import { ADMISSION261_GUIDE, LANGUAGE261_GUIDE, MAP261_GUIDE, NEWS261_GUIDE, RECOMMENDATION261_GUIDE, TAG261_GUIDE } from './release261Guide'
import { DASHBOARD262_GUIDE, EXPENSE262_GUIDE, FILTER262_GUIDE, INTERVIEW262_GUIDE } from './release262Guide'
/** Public, static help only: no account records, credentials or private source attachments. */
export const USER_MANUAL = [
  { id: 'start', title: '开始使用与语言', paragraphs: [
    START260_GUIDE,
    LANGUAGE261_GUIDE,
    PERFORMANCE260_GUIDE,
  ] },
  QUICK_GUIDE,
  ACCOUNT260_GUIDE,
  { id: 'views', title: '查看模式与只读分享', paragraphs: [
    '详细模式只读；账号工作台需登录，只读分享无需登录。院校、专业、难度、优先度、费用金额、备注、前期材料与考试成绩可分别隐藏；查看密码只授权完整只读，不授予编辑权限。',
    '完整只读时点击“关闭敏感信息”，确认后隐藏管理员指定字段并撤销本次查看授权。关闭状态记在当前标签页；云端同浏览器共用的查看授权会一并撤销，不改变全局保护设置或存档。已下载的副本无法收回，再次查看遵循当前密码保护规则。',
    '只读分享仅提供未隐藏内容。费用保护覆盖金额、币种、汇率与汇总；备注和材料／考试在未验证响应中移除但保留原文。自定义名称仍需自行检查。录取模式仅公开当前Offer安全字段，不公开费用、备注或准备记录。',
  ] },
  { id: 'programs', title: '专业、阶段与查看顺序', paragraphs: [
    '院校与专业可分别隐藏，等待卡片、阶段表、日历和详情保持一致；受限时相关简称、英文名和官网链接也会隐藏。可见的长名称持续向左滚动，悬停或键盘聚焦可暂停，减少动态时可手动横滚。',
    RECOMMENDER_GUIDE,
    '可按序号、优先度、难度、申请进度或已有自定义置顶顺序查看；被隐藏指标的相关排序暂不可用。进度排序优先最远阶段，同阶段比较档位；放弃和拒信仅在该排序置底。难度和优先度不是完成进度。',
    FILTER262_GUIDE,
    TAG261_GUIDE,
    MOBILE250_GUIDE,
    '网申“填表完成”替代旧“计划递交”，不等于已经递交。旧记录与自定义配色兼容，保留日期、备注及原修改时间；只有真实编辑并保存才写入业务存档。',
    APPLICATION_GUIDE,
    DIFFICULTY251_GUIDE,
    '大学、优先度、难度、查看顺序的标签统一在控件上方，尺寸一致；查看顺序用淡紫色区分。难度D兼容为D1稳妥，并新增D2稳妥偏保、D3保底，不改原序号或自定义颜色。',
    ...UNIVERSITY_GUIDE,
    ENGLISH_SCHOOL_GUIDE,
    TASK260_GUIDE,
    MOBILE_KNOWLEDGE_GUIDE,
    NEWS240_GUIDE,
    NEWS231_GUIDE,
    ...SAILING260_GUIDE,
    MAP261_GUIDE,
    NEWS250_GUIDE,
    NEWS261_GUIDE,
  ] },
  { id: 'overview', title: '总览、日历与等待', paragraphs: [
    '总览与阶段汇总统计全部专业；点击汇总状态可筛选列表，清除筛选可恢复全部。筛选和只读排序不改存档，也不改变全量统计。',
    '普通待办按计划日期显示；点击日期后可定位任务。计划日期不等于实际录取日期。',
    ADMISSION261_GUIDE,
    DASHBOARD262_GUIDE,
    ...OVERVIEW_GUIDE,
    INTERVIEW262_GUIDE,
    WAITING250_GUIDE,
    WAITING_SORT251_GUIDE,
    WAITING264_GUIDE,
    WAITING_NEW260_GUIDE,
    ...RANKING_GUIDE,
    RANKING_BACKUP_GUIDE,
    ...PREPARATION_GUIDE,
    WAITING_COLOR_GUIDE,
    CREST260_GUIDE,
    CREST_PRIVACY_GUIDE,
    ...FINAL251_GUIDE,
  ] },
  { id: 'money', title: '金额与入学准备', paragraphs: [
    CURRENCY_GUIDE,
    '宿舍、机票、存款、体检、Uncon/Firm和签证是6项全局任务，不按专业重复计算。详细模式可查看当前状态，需要更新内容时请联系存档所有者。',
    EXPENSE_GUIDE,
    EXPENSE262_GUIDE,
    RECOMMENDATION_BOARD_GUIDE,
    RECOMMENDATION261_GUIDE,
    VISUAL_RECOMMENDATION_GUIDE,
    WORKFLOW_PRIVACY_GUIDE,
    PRIVACY260_GUIDE,
  ] },
  { id: 'archives', title: '备份、同步与安全', paragraphs: [
    '受限详细模式不提供完整备份。验证查看密码或关闭保护后可导出JSON，含专业、进度、备注、金额、准备清单、全部考试场次及配置，不含密码或反馈。旧备份没有准备字段仍可读取；导入整份替换而非合并，请妥善保管。',
    '云端数据由Netlify服务承载；离线副本只在当前浏览器，同账号与不同账号、云端与本机均不要视为自动合并。网络错误不代表保存成功；不要清除浏览器存储或覆盖备份来排障。',
  ] },
  { id: 'account', title: '账号、反馈与退出', paragraphs: [
    '账号栏可修改本人的登录密码、发送意见反馈或退出账号。反馈会附发送者用户名和时间，仅供维护者处理，不进入申请备份或只读分享；请勿填写密码、证件或无关私人信息。',
    SUPPORT_GUIDE,
    '注销账号只需验证本人登录密码，再最终确认；窗口会显示当前账号，无需重复输入用户名或勾选。最终确认前可取消，请先备份；永久删除无法恢复。',
    '注销后本人档案与访问权限失效；已经提交的反馈可能保留，已下载或转发的副本无法远程收回。',
    '网站公告是面向所有访问者的公开消息，登录页、账号工作台和只读分享都可能弹出。在线页面约每30秒或重新聚焦时检查，未在线时下次访问云端再接收；正在编辑时等已有弹窗关闭后显示。纯离线副本不读取公告。',
    '点击“我知道了”、关闭或Esc会确认本次公告提醒；本浏览器按账号与公共访问身份记忆，换设备或清除存储可能再次提示。维护者主动再次提醒时仍会重新弹出；删除的公告在下次联网检查移除，已保存副本不能远程收回。公告与确认记录不进入申请备份。',
    RELEASE_POPUP_GUIDE,
  ] },
  ACCESSIBILITY260_GUIDE,
  { id: 'thanks', title: '技术支持与致谢', paragraphs: [
    '感谢OpenAI、DeepSeek、OpenCode与Netlify，以及React、TypeScript、Vite、Three.js、Playwright等技术生态的支持。此为技术致谢，不代表官方赞助或背书；本站没有因这些致谢而自动把申请资料发送给AI平台，云端托管的数据处理与AI开发工具应明确区分。',
    AUTHOR260_GUIDE,
  ] },
  COPYRIGHT_GUIDE,
  HISTORICAL_ART260_GUIDE,
  { id: 'terms', title: '使用条款、隐私与版权', paragraphs: [
    '本站的隐私保护与共享约定遵循《喬喀羅法則》的相关原则编撰。以下仅节录适用于本站的规则，不公开原文件或私人附录；这些私人规则不替代所在地适用法律，也不构成法律意见。',
    '《隐私保护法》第7条节录：“蒐集、記錄及使用個人資訊時，應以明確目的與必要範圍為限”。请只记录申请所需内容，不在备注、反馈或分享中放入密码、完整证件扫描件或无关的健康、家庭信息。',
    '《隐私保护法》第1、3、8条要旨：资料获取与公开须有合法依据或有效授权，依知悉必要原则设置访问权限，公开转发应删去或匿名化可识别个人信息。查看权不等于任意转发权，请勿绕过密码、冒用账号或传播未获授权的档案。',
    '《私人财产保护法》第3条节录：“共享帳號、課程資料、雲端檔案、電子裝置及付款憑證等數位財產或使用權益，應遵守權利人授權範圍”。只读分享不授予修改、转售资料或散布账号凭证的权利。',
    '《隐私保护法》第9至11条要旨：可对事实错误提出更正，对无必要资料申请删除或匿名化；发现泄露应采取合理措施防止扩散，密码和账号凭证等须严格保护。相关请求请向存档所有者或站点维护者提出；本站不承诺能撤回他人已经保存的副本。',
    '《法则修订、解释与适用程序法》第8条要旨：使用云端、人工智能或电子工具处理记录时，避免向未获授权的第三方提供姓名、隐私、完整通讯、账号凭证及秘密资料，并采取必要保护措施。请在使用外部工具前检查资料和授权范围。',
    ART_RIGHTS260_GUIDE,
    '请核对院校官方要求、截止日期、费用和真实录取信息，自行保存重要备份。本站是辅助规划工具，不保证录取、汇率准确性或第三方链接持续有效；任何责任边界均以适用法律为准。',
  ] },
  LINKS_GUIDE,
] as const
