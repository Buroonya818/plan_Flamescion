import packageInfo from '../../package.json' with { type: 'json' }

/** Keep startup/version checks independent of the full manual and release history. */
export const APP_VERSION = packageInfo.version
export interface ReleaseNote { version: string; date: string; status: 'testing' | 'accepted'; title: string; changes: readonly string[] }
export const CURRENT_RELEASE: ReleaseNote = { version: '2.6.0', date: '2026-11-16', status: 'accepted', title: '轻快交互、免费扩容与启航地图重整', changes: [
  '界面采用系统字体与短过渡，手册和历史记录按需加载，相同轮询结果减少重复渲染，离屏走马灯暂停；不降低密码、授权或数据校验。',
  '新建等待只列尚无卡片的专业；阶段任务右侧加入淡校标。新增六校准确素材，校标覆盖221所，其余37所不借用相近学校图案。',
  '新增直接注册，最多5所院校和合计15个专业；使用原管理员激活码可免费扩为不限额，经“反馈与充电”的官方账号或群聊索取，不要求捐款。',
  '新增免密码体验共享test账号；管理员模式仍须原管理密码，原敏感信息查看保护保持，请勿填写个人隐私。',
  '启航地图默认轻量路线总览，可搜索、选择院校；3D按需加载，平滑定位和触控缩放，路线动画只播一遍、空闲停止绘制，城市按国家加载且无外站地图请求。',
  '移除小小舞台与公开模型资源，保留历史作者署名和用户原件；两本说明书、README与五语言同步，无新增运行时依赖。',
] }
