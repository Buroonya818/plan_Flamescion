# 历史开发记录（截至 1.2.0；不代表当前进度）

> 此文件记录实际进展，不代替需求规格；完整功能以唯一规划 `PLAN.md` 为准。原始规划与增量方案已合并，历史记录中的旧文档名称仅表示当时操作；后续续接统一读取 PLAN、STATE、AGENT、AGENT_LIMITS。

## 1. 当前状态

| 项目 | 当前记录 |
|---|---|
| 最近更新 | 2026-10-25 |
| 当前阶段 | Phase13.8：1.2.0已发布（账号层默认关闭） |
| 阶段状态 | 用户已验收并授权；test／main已推送，Production部署完成并只读核验；真实账号迁移仍待所有者手动执行 |
| 当前断点 | 应用提交ab75782已推test→main；Netlify Production部署6ade14fefcefef4f46fc542c live。首页200、index-D-oI2pho.js、SHA256 3a13f...4478与本地一致；原库初始化／查看密码／保护均true，匿名data401；account-status enabled:false，账号层未启用，生产写入0 |
| 下一步骤 | 回填发布文档并同步两分支；用户刷新正式站点即可继续原单存档使用。账号启用／真实Kiana迁移须另行批准并手动初始化 |
| 是否已开始开发 | 是 |
| 是否已有可运行项目 | 有；完整应用、生产构建、单元测试、浏览器测试与文档齐备 |
| 当前阻塞 | 代码开发无阻塞；真实Kiana绑定、test副本和admin密码需用户在后续初始化向导手动执行，不在生产测试 |
| 当前本地预览 | 本轮测试临时服务均由脚本回收，不启停用户自管进程；无agent常驻预览 |

**执行边界：用户已明确授权 Phase 10 云端数据库与管理员密码上云，覆盖原「不新增后端」限制。保留已有素材／私人备份／旧浏览器存档；不向生产库写测试数据，不擅自创建收费资源。没有子 agent 委派授权，不启动子 agent。**

**Phase 11 最新需求覆盖：详细模式不再公开，需管理员设置的独立查看密码；云端 data 接口必须认证，查看会话只能读。大字仍公开，但 Offer 新增独立录取日期（未知显示未设置，不混用计划日期）。本轮已获直接开发授权，保留现有云库、进度和管理员密码。**

**当前授权覆盖：Phase13已获test设计／开发授权，覆盖历史账号暂停规则；上一轮“验证即main发布”不延伸到本次。大管理员功能不得进入网页版本说明／公网CHANGELOG；真实数据迁移和密码初始化需用户手动执行。禁止委派，无子agent。**

**云端基础规格：PLAN.md Phase 10（读取范围已由 Phase 11 修改）。** Netlify Functions + 站点级 Blobs，strong consistency、ETag 条件写入、服务端密码／不透明会话；公网强制云端，本机可切换同库或保留离线旧副本。所有者令牌保护首次迁移，保留当前管理密码；完整数据需查看／管理员会话，大字仅公开 Offer 安全投影。

**统一规格：`PLAN.md`。** 同阶段按状态档位比较，拒信比放弃更靠后；自定义手动置顶后剩余按 A–E；每次进入选模式，详细和管理员使用独立密码、大字仅公开 Offer 名称／录取日期／修改时间。旧四排序／详细无密码／置底同组仅为历史口径。旧数据安全兼容、时间不伪造、密码不进入备份、bg.jpg 淡化背景。

## 2. 已核对资料

- `PLAN.md`：统一完整需求，涵盖 22 个专业、7 个申请环节、金额、日历、全局任务、排序、备份、云端架构、两角色密码及录取日期；兼容旧完整 20 专业存档。
- `examples/1.png`：顶部风险图及日历；开发时风险图改为申请总览。
- `examples/2.png`：阶段汇总卡片和专业任务表格。
- `examples/3.png`：网申编辑弹窗。
- `examples/4.png`：网推编辑弹窗；状态选项使用本文规划，不照搬旧「计划邀请」。
- `examples/5.png`：录取状态编辑弹窗。
- `examples/6.png`：Offer 决断编辑弹窗。
- `examples/7.png`：押金编辑弹窗；开发时补全金额组件。
- `examples/8.png`：申请后 6 张卡片；不照搬逐专业表格或无 Offer 时禁用行为。
- `programs.xlsx`：工作表 `Sheet3`，现为 22 条专业数据；原 1–20 元数据未变，新增 21、22 的名称、序号、指标与填充色，以及 G 列官网链接已读取。

资料边界：原 1–20 的官网链接仍来自原规划，新 21、22 的链接来自 Excel G 列及其超链接；均未在本轮联网核验。优先度 E 无填充色，新专业难度 C0 的填充色为 `#92D050`。

## 3. 已确定的需求与决策

1. 使用 React + TypeScript + Vite；正式1.1.0仍是无用户名单存档。test账号版显式启用后使用用户名／登录密码进入独立账号，再验证模式权限；本机旧离线副本继续原localStorage，不自动合并，账号试用服务使用独立5175持久化库。
2. 当前初始化固定 22 个专业；7 个申请环节全部为「未设置」，不预置演示日期、进度、金额或汇率。旧存档保留已有进度，只追加空白新专业。
3. 表格固定为 11 列：序号、院校 / 专业、难度、优先度、PS进度、网申进度、报名进度、网推进度、录取状态、Offer决断、押金进度。
4. 序号使用 Excel 原始值，排序和筛选后不重新编号；左侧序号与院校 / 专业两列同时固定。
5. 优先度与难度保留 Excel 原文及填充色，完整映射见 `PLAN.md` 第二节；这些基础信息不可随清空进度删除。
6. 提供按序号、优先度、难度、申请进度、自定义五种排序，默认按序号；管理员保存偏好，详细模式只改变当前视图。自定义置顶按手动顺序，其余 A–E／同值原序号。
7. **最新需求：申请进度按最远阶段逐级降序；同阶段先比较当前阶段档位再向前，最后按序号。笔试=面试。不是仅最高组置顶，也不是统计已完成环节数。**
8. **拒信或已放弃仅在“按申请进度”时强制置底；正常 > 已放弃 > 拒信，双条件归拒信；各置底组内按序号。其他排序方式不额外置底。**
9. 最远阶段使用 0–7 的排序权重，具体有效状态与未开始状态的区别见 `PLAN.md` 第五、十一节；仅依据已保存状态，不自动补齐前置环节，不将权重显示为完成百分比。
10. 使用固定且唯一的专业 ID `program-001` 至 `program-022`；原有 ID 不变，禁止按排序后的数组下标保存、编辑或定位。
11. 排序和筛选只影响表格视图，不改变当前全部专业的汇总和日历统计；从日历定位被筛选隐藏的专业时需处理阻挡筛选。
12. 申请后阶段是 6 个全局任务，默认二态，高级模式可新增有完成语义的档位；与单个专业无关，没有 Offer 也可操作。
13. JSON备份：v1仅接受完整22／旧完整20集合，旧数据校验后补齐21、22；v2支持当前可变集合及标签／档位，严格引用校验且不补回删除种子。导入失败不覆盖，清空保留当前专业及配置。
14. 用户提供 `uv` 环境；如需 Python 辅助处理优先使用 `uv`，不使用系统 Python 3.7 作为后续依赖基础。
15. 子 agent 最大嵌套层级为 3：主 agent 为第 0 层，子 agent 为第 1–3 层，第 3 层禁止继续委派；不扩大工具原有权限。
16. GPT-6.1 Sol（`openai/gpt-6.1-sol`）委派链中的全部子 agent，只能显式使用 GPT-6 Luna Max（`openai/gpt-6-luna#max`）；此限制向后代继承，不允许模型继承默认值或静默降级。
17. 每次上下文快满时优先保存 `STATE.md`；每次新上下文／压缩后优先读取 `PLAN.md` 和 `STATE.md`，确认 Phase、Step 与授权后再继续。
18. OpenCode 自动识别 `AGENTS.md`（复数），通过它要求读取用户指定的 `AGENT.md` 及限制文件；本轮是 Markdown 行为约束，不宣称已实现引擎级深度或模型拦截。
19. 新专业为爱丁堡大学（UoE爱丁堡）人工智能理学硕士／Artificial Intelligence MSc，以及计算机科学理学硕士／Computer Science MSc，序号 21、22，优先度 E、难度 C0匹配+。
20. 保持存储键，普通旧存档继续schemaVersion1；旧20条读取规范化为22条，不在初始化时改写原文。高级实际修改转换schemaVersion2；旧v1仍拒绝21条或混入新ID的不完整旧集合，v2不强制固定数量。
21. 每次打开／刷新选择模式；启用账号层时需先登录本账号，登录密码独立且可与模式密码重复。公网初始化须所有者令牌及原管理密码，保留原档案／模式凭据，test独立复制；服务端私有派生值、不透明HttpOnly会话及改密／登出失效均实现。旧离线锁只防误操作，凭据不进入申请备份。真实账号初始化本轮未执行。
22. 详细模式需独立查看密码，完整只读且服务端完整接口拒绝匿名；管理员验证管理密码后设置／重设查看密码，两者不能相同。大字无需密码，只显示当前 Offer 大学、专业、独立录取日期及修改时间；未知录取日期不挪用计划日期。云端只读约 30 秒／获得焦点同步，离线接收同源更新。
23. 新增 pinnedIds 及全局／专业 updatedAt；旧字段缺失默认空列表／未知时间。成功的真实修改记录时间，排序／读取／导出／取消不记录，保存失败不生效。清空保留置顶设置。
24. 根目录 bg.jpg 原图保留，直接作为 opacity 0.14 的本地背景打包；网申未开始深灰白字，不改变其他环节的灰色语义。

## 4. Phase 总览

| Phase | 目标 | 状态 | 完成出口 |
|---|---|---|---|
| 0 | 素材核对、补全需求、建立阶段记录 | 已完成 | 两份规划文档完成，排序关键歧义已由用户确认 |
| 1 | 项目骨架、类型与初始化数据 | 已完成 | Vite 项目可启动，20 个专业与指标核对一致，基础构建通过 |
| 2 | 状态管理、纯逻辑、持久化与备份 | 已完成 | 排序、阶段、待办判定和数据恢复逻辑有测试覆盖 |
| 3 | 专业表格、进度弹窗与金额 | 已完成 | 11 列表格、7 类环节和金额编辑可用，不因排序串数据 |
| 4 | 申请总览、阶段汇总与任务日历 | 已完成 | 全量统计、状态筛选和日历定位联动准确 |
| 5 | 全局任务、视觉统一与多端适配 | 已完成 | 6 个全局任务可用，参考图风格和移动端操作满足要求 |
| 6 | 完整验收与交付说明 | 已完成 | 逐项验收、类型检查、测试及构建结果和运行说明完整 |
| 7 | 增加 21／22 专业、安全兼容与回归 | 已完成 | 22 条及 Excel 一致、旧进度无损、新专业独立编辑、所有回归通过 |
| 8 | Windows 双击启动与浏览器打开 | 已完成 | 固定地址、就绪后打开、已有服务复用、端口冲突保护及验证完成 |
| 9 | 模式、状态优先级、置顶、时间与背景 | 已完成 | 72 单测、36 浏览器、13 启动器、构建／生产持久化／Excel 均通过；手动操作见 README |
| 10 | Netlify 云端数据、认证与本地迁移 | 代码及隔离验收完成，待用户上线 | 90 单测、43 浏览器、13 启动器及打包／代理／预览／Excel 通过；真实部署／原存档迁移未执行 |
| 11 | 详细模式独立密码与 Offer 录取日期 | 代码及隔离验收完成，待用户更新 | 99 单测、46 浏览器、13 启动器、构建／打包／代理／生产预览／Excel 通过；真实部署未执行 |
| 12 | 五语言、高级管理员与可扩展存档 | 用户验收，已main发布 | c3852ca应用／b06f3ff发布文档已推main；Netlify deploy6addc885a0de37f9dabe494a，静态哈希／原库状态／匿名401核验通过 |
| 13 | 多账号注册登录及大管理员动态授权 | 代码及隔离验收完成，待用户试用 | 168单测、72浏览器及构建／两种重启持久化／打包／代理／启动器／Excel通过；仅test未提交，未发布／未真实迁移 |
| 14 | 管理员说明、模式名称、版本与密码权限完善 | 1.1.0验证完成并正式上线 | 应用f7b6471／发布提交5244010，部署6addf6949fbea6b21adba0b6；152单测、66浏览器、13启动器及其余检查通过；线上只读核验通过 |

## 5. 各阶段步骤

### Phase 0 — 素材核对与需求规划（已完成）

- [x] 0.1 阅读原 `pre-plan.md`，明确整体目标与不开发边界。
- [x] 0.2 阅读 `examples/1.png` 至 `examples/8.png`，记录可参考与不可照搬的部分。
- [x] 0.3 读取 Excel 的 20 条专业数据、指标原文与单元格填充色，确认官网链接不在 Excel 中。
- [x] 0.4 向用户确认申请进度逐级降序，以及拒信／已放弃只在进度排序下置底。
- [x] 0.5 更新 `pre-plan.md`，建立 `STATE.md`，明确阶段判定、排序、稳定 ID、持久化及验收规则，并完成文档与 Excel 的一致性复核。
- [x] 0.6 按用户要求建立 agent 层级／模型限制、OpenCode 规则入口、上下文快满优先存档及新上下文优先读取规划与进度的规则，并完成规则一致性复核。

### Phase 1 — 项目骨架与基础数据（已完成）

- [x] 1.1 用户已明确启动；已检查 Node.js v24.21.0、npm 11.19.0 及原有目录，采用手动新增项目文件，保留全部素材与规划。
- [x] 1.2 新增 React / TypeScript / Vite 配置及 Vitest、Playwright 测试工具，`npm install` 成功，审计 0 漏洞。
- [x] 1.3 `src/types.ts` 定义专业、7 类进度、金额、币种、全局任务、排序与版本数据类型。
- [x] 1.4 `src/data/programs.ts` 建立 20 条稳定 ID 种子与指标颜色；uv 自动核对 Excel 全部字段及规划链接一致。
- [x] 1.5 `src/data/stages.ts` 建立共享状态配置，骨架 `npm run build`（含类型检查）通过；空白初始化逻辑在 Phase 2 补齐并验证。

### Phase 2 — 状态、排序与本地数据（已完成）

- [x] 2.1 `useApplicationData.ts` 实现统一持久化、异常存档保护、写入失败草稿保留和跨标签页冲突保护，全部通过浏览器回归。
- [x] 2.2 `domain.ts` 实现环节完成判定、日历待办生成与全量汇总。
- [x] 2.3 实现四种排序、自然难度、最远阶段、双条件置底和同值原序，固定样例测试通过。
- [x] 2.4 实现排序偏好恢复与筛选组合，按稳定 ID 写入，不改变原数组。
- [x] 2.5 `App.tsx` 接入全量 JSON 导入导出、先校验再确认覆盖与清空；有效导入、错误文件不覆盖与清空确认的浏览器测试通过。
- [x] 2.6 初版 `npm test` 27 项通过，覆盖排序、日期、金额、备份错误、存储异常等；Phase 7 扩充后为 40 项通过，最新结果见后文。

### Phase 3 — 专业表格与编辑（已完成）

- [x] 3.1 11 列表格、双固定列、Excel 标签、详情弹窗和官网链接已实现；横滚固定列不重叠及链接浏览器验证通过。
- [x] 3.2 四选一排序、筛选、清除与稳定 ID 渲染已实现，排序后编辑不串数据及刷新偏好验证通过。
- [x] 3.3 通用弹窗、状态、可选日期、备注、保存、取消、确认清除和回显已实现；7 组测试覆盖全部状态的保存及刷新回显。
- [x] 3.4 7 类环节配置与状态色完整；网推多选、切换状态保留和刷新回显的浏览器测试通过。
- [x] 3.5 报名／押金共用金额组件，实际金额必填、独立币种、手填汇率和 CNY 参考金额回显测试通过。
- [x] 3.6 已验证金额校验、排序后编辑、取消不生效、清除只影响目标、刷新恢复与取消拒信后的恢复排序。

### Phase 4 — 总览、汇总与日历（已完成）

- [x] 4.1 申请总览从全部真实状态动态计算，空白初始状态为 0，未使用截图演示数字。
- [x] 4.2 三个阶段标签、7 类卡片、比例与点击筛选已接通；左右键切换与空筛选恢复测试通过。
- [x] 4.3 月历、月份切换、返回今天、逐日未完成任务计数与日期任务列表均已通过浏览器测试。
- [x] 4.4 日期任务列表、隐藏目标清除筛选、稳定 ID 定位并打开正确环节，真实浏览器测试通过。
- [x] 4.5 同日逐环节计数、完成后减少、无日期排除和筛选不改变全量统计均有测试覆盖。

### Phase 5 — 全局任务与视觉适配（已完成）

- [x] 5.1 6 个全局二态任务及完成总数可用；无 Offer 操作与刷新保留测试通过。
- [x] 5.2 参考图的白／浅灰底、浅蓝边框、圆角、语义色和双栏弹窗已实现，已查看桌面／手机截图。
- [x] 5.3 悬停、空状态、中文表单校验、确认、Escape 和键盘焦点已实现，原生 dialog 提供焦点约束。
- [x] 5.4 桌面 1440px、平板 820px、手机 390px 与 320px 均无页面横溢；桌面双固定列和手机金额弹窗测试通过。

### Phase 6 — 验收与交付（已完成）

- [x] 6.1 `ACCEPTANCE.md` 记录全部 23 条验收结果、依据、额外安全回归与验证边界。
- [x] 6.2 完整 `npm run build`、27 项单测、22 项浏览器测试全部通过；生产预览辅助脚本的 ANSI 日志匹配问题已修复并重跑通过。
- [x] 6.3 22 项 Edge 真实浏览器测试通过；另以独立持久化 profile 验证生产构建和完全关闭／重开浏览器后的恢复。
- [x] 6.4 `scripts/verify-excel.py` 全部种子、配色与链接复核通过，排序与空白初始数据的单测及浏览器测试通过。
- [x] 6.5 `README.md` 提供启动、构建、备份、同源隔离、异常处理、测试和源码目录说明。
- [x] 6.6 汇总完成情况、浏览器验证边界与备份注意事项，更新最终阶段及续接状态。

### Phase 7 — 增加第 21、22 个专业（已完成）

- [x] 7.1 核对更新的 Excel：新增爱丁堡大学 2 个专业，确认原 20 条未变；同步 `pre-plan.md` 的数量、配色、排序样例、旧数据兼容和新增验收项。
- [x] 7.2 `src/data/programs.ts` 追加 21、22 与学校全称；`parseBackup` 严格区分完整旧 20／新 22 集合，补空白新条目；界面确认／提示按实际数量显示。
- [x] 7.3 更新既有数量与排序样例，Excel 脚本复核 G 列官网；新增旧存档无损、非法集合拒绝、新专业编辑／日历／完整备份用例，已实际执行并通过。
- [x] 7.4 构建、40 项单测、26 项浏览器用例、22 条 Excel 元数据／配色及生产预览全部通过；README、25 条验收记录及本断点已同步。

### Phase 8 — Windows 双击启动（已完成）

- [x] 8.1 核对现有运行入口及端口，规划双击 CMD 入口与固定地址；保留用户当前 5173 服务，不为测试停止它。
- [x] 8.2 新增 `启动留学申请网站.cmd`、`scripts/start-site.mjs`，实现 Node／依赖检查、服务识别复用、冷启动与就绪检测、默认浏览器打开、失败暂停和只停止自建进程的保护。
- [x] 8.3 启动器 13 项、应用单测 40 项与构建通过；CMD 带／不带 `--no-browser` 的复用入口已实测，真实 Vite 冷启动在隔离端口测试；README、26 项验收及阶段记录已同步。

### Phase 9 — 模式、精细排序与自定义置顶（已完成）

- [x] 9.1 先新增 PLAN.md，同步 pre-plan 与 STATE，明确状态优先级、三种模式、本地密码及手动操作边界，再按用户授权直接开发。
- [x] 9.2 精细状态排序、拒信最后、置顶列表、全局／专业时间及旧字段兼容实现；72 项单测通过。
- [x] 9.3 模式选择、首次密码设置／登录、详细只读、大字 Offer、登出与本地背景完整实现；浏览器及生产回归通过。
- [x] 9.4 自定义置顶／取消、上下移动、筛选不破坏完整顺序、备份／刷新恢复、只读弹窗与实时更新通过；原有全部功能回归通过。
- [x] 9.5 构建、72 单测、36 浏览器、13 启动器、生产持久化及 Excel 一致性全部通过；README 与 33 项验收记录同步，无待验证步骤。

### Phase 10 — 公网共享数据与服务端认证

- [x] 10.1 先更新 PLAN／STATE／pre-plan，核查用户网站与 Netlify 官方 Functions／Blobs API。
- [x] 10.2 服务端只创建一次、密码派生与会话、登录限速、Origin／JSON／体积保护、强一致读取／ETag 原子写、服务端时间与 Offer 安全投影；后端单测通过。
- [x] 10.3 公网强制云端、本机同库代理与保留离线副本、完整迁移原数据／密码、公开范围确认、异步保存失败与冲突草稿、改密／登出实现。
- [x] 10.4 90 单测、36 原浏览器、7 隔离云端浏览器、13 启动器、真实回环代理及移动大字验证通过。
- [x] 10.5 本地代码交付：构建／类型检查、Functions 单独打包、静态包安全边界、生产持久化、Excel 复核与部署文档完成。
- [ ] 用户在 Netlify 配置 CLOUD_SETUP_TOKEN、部署正式 Functions／Blobs、从原浏览器执行迁移并核验真实数据。无账户权限，不标已上线／已上云。

### Phase 11 — 详细模式查看密码与 Offer 录取日期

- [x] 11.1 先更新 PLAN／STATE／pre-plan，并将用户补充的录取时间纳入同一任务。
- [x] 11.2 服务端查看角色／独立凭据／旧库安全锁定，完整 data 鉴权，查看只能读；offerDate 独立保存、日期校验、备份与安全投影。
- [x] 11.3 本地／云端入口、管理员设置查看密码、本地查看密码迁移、重置失效处理，以及录取日期编辑／表格／大字显示。
- [x] 11.4 99 单测、38 本地浏览器、8 云端浏览器、13 启动器与原功能回归通过。
- [x] 11.5 构建、Functions 打包、真实回环代理、生产持久化、Excel 复核及文档完成。
- [ ] 用户重新部署完整前后端，并在管理员中设置查看密码／补录日期；不重新初始化已有云库。

### Phase13 — 多账号与受限平台管理（test完成）

- [x] 13.1 重设计：账号／模式分层、激活CAS、旧档案Kiana保留／test独立、平台只读／删除、60秒用户主动授权；PLAN记录新授权边界。
- [x] 13.2 服务端账号核心、Function显式开关、作用域／epoch隔离、动态授权和存储失败边界；15项账号单测通过。
- [x] 13.3 登录注册／所有者向导、空清单添加、平台控制台、动态码／改登录密码、账号Offer分享、五语言及手动维护说明。
- [x] 13.4 168单测、53＋13＋6浏览器、独立账号服务／浏览器重启、旧dist持久化、构建／打包／代理／启动器／Excel均通过；非生产隔离验证。
- [x] 13.5 README／ACCEPTANCE／CLOUD_DEPLOY／CHANGELOG／PLAN收口，截图与Git安全审计、生产静态资产／状态只读核验完成，未提交／推送／部署。
- [ ] 用户隔离试用并验收；未来另行批准发布后，亲自配置生产账号令牌／开关及初始密码，执行真实Kiana绑定和test复制。本项不自动推进。

## 6. 变更与验证记录

### 2026-10-26 — README技术栈徽章

- 在README标题下新增居中的9个徽章：Netlify部署状态、React 19、TypeScript 7、Vite 8、Node.js 24、Netlify Functions+Blobs、Vitest 5、Playwright E2E、npm+package-lock，并链接到各自官网或Netlify部署页。
- 逐一请求9个徽章图片URL，均返回200 `image/svg+xml`（其中Playwright一次网络超时，重试通过）。仅改README，不改版本、依赖、应用代码或部署配置；文档改动将同步到test与main，不重新部署应用。

### 2026-10-25 — Phase13.8 / 1.2.0 验收发布

- 用户确认当前版本过关，要求加新版号提交test并推main开始部署。版本从1.2.0-beta.2提升为正式1.2.0；保留beta.2历史测试记录，新增已验收版本记录与CHANGELOG。
- 本次部署只更新代码，账号层由`FLAMESCION_ACCOUNTS=1`显式启用；默认不设置该变量，现有1.1.0云库、模式入口及查看保护继续按原单存档逻辑运行。真实Kiana绑定、test复制、admin及其余密码仍未执行。
- 发布前最终验证：npm test **172/172**、build/typecheck通过（index-D-oI2pho.js 536.22kB／gzip171.70kB）；版本元数据变更前已通过53/53本地、13/13云端、9/9账号浏览器与cloud-build／preview／账号重启持久化。
- 待执行：暂存审计、commit、推test、main快进、Netlify Production部署与只读核验；结果将回填。
- 已完成：发布提交**ab75782**（44 files，+2069/−128）先推test，再main快进并推送成功；无force push。Netlify CLI目标项目与siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`核对一致，Production部署**6ade14fefcefef4f46fc542c**成功live。
- 线上只读核验：首页200、入口index-D-oI2pho.js、SHA256 `3a13f79993b9847ab187f977cae4b7465f1bf6ad20f5115052d2836434184478`与本地dist一致；initialized／detailPasswordSet／detailPasswordRequired均true，匿名data401；account-status `enabled:false`，账号层未启用。没有读取业务明细、没有登录生产管理员、没有写入或迁移真实数据、没有设置密码。
- 线上继续为1.1.0单存档行为，但界面版本为1.2.0；启用账号须在Netlify设置`FLAMESCION_ACCOUNTS=1`与`ACCOUNT_SETUP_TOKEN`，再执行所有者初始化。本次刻意未设置这两个变量，避免未迁移档案被锁定或误建空账号。
- 已知部署渠道问题：main推送触发的Netlify Git自动构建被平台以“Unrecognized Git contributor / 仅允许已验证账户成员推送私有仓库”阻止，不是应用构建失败；本次改用CLI Production部署成功。后续如依赖Git自动构建，需先在GitHub／Netlify验证提交邮箱或调整提交身份，再重新触发。
- 最终本地验证：npm test **172/172**、build/typecheck通过（index-D-oI2pho.js 536.22kB／gzip171.70kB）、test:cloud-build通过；版本变更前已通过53本地／13云端／9账号浏览器及preview／账号重启。保留既有包体警告。

### 2026-10-25 — Phase13.7 / 查看密码设置修复

- 用户报告“保存查看密码”不可用，并要求未勾选“详细模式需要密码”时隐藏密码设置。已拍照复核确认真实错误为：保存密码后立即写访问开关，但前端仍使用旧revision，服务端返回“访问设置已变化”，密码已保存但弹窗不关闭。
- ViewerPassword改为单一“保存设置”：同一保存流程中先保存密码，再用刚返回的新revision保存访问开关；取消勾选隐藏新密码／确认密码及密码区，勾选恢复；保护开启但尚未设密码时禁止只保存开关。界面不再有“保存查看密码”“保存访问设置”两个按钮。
- 本地逻辑同步：只改密码不再无意义写入访问键；关闭保护按原有detail-access语义保存。原有错误提示、密码不与管理密码相同、查看会话失效等行为保留。
- 已实际执行：typecheck；npm test **172/172**；test:e2e **53/53**；test:cloud **13/13**；test:accounts **9/9**（新增查看设置隐藏／单按钮／密码即时生效与重新开启保护用例）。最终build含typecheck通过，index-ChJ5Lz64.js 532.15kB／gzip171.11kB（保留既有>500kB非阻塞警告）；test:cloud-build、test:preview、test:accounts-preview（真实服务／浏览器重启）均通过。未降低测试强度。
- 修复过程中首轮账号测试发现真实revision竞态：保存密码后访问设置使用旧状态revision，导致服务端409、弹窗不关闭；已改为使用currentRevision()返回值并复测通过。另修复测试随机端口落在Chromium不安全端口5060导致冒烟误失败，改为20000–29999可用端口重试；非应用故障。
- README已将实际技术栈列为表格：React 19、TypeScript 7、Vite 8、Netlify Functions/Blobs、Node crypto/PBKDF2、localStorage、五语言、Vitest/Playwright/esbuild、npm及Windows启动器。版本仍为1.2.0-beta.2，公网保持1.1.0。
- 最终审计：107个Git候选路径、94个文本文件不含私人／环境／产物路径，高置信凭据模式未匹配；公开RELEASE_NOTES／CHANGELOG仍排除平台维护细节；`git diff --check`通过。远程main与test仍为f83a97cef28bfe71a437d2566160b81c2338b0cf；生产只读核验仍index-BlavOMMr.js及已接受1.1.0哈希，initialized／detailPasswordSet／detailPasswordRequired均true，匿名data401，本轮生产写入0。

### 2026-10-25 — Phase13.6 / 增量设计

- 用户要求动态码／空清单添加与高级模式同行、详细密码文字与checkbox同行；分享链接支持不登账号的详细／录取模式，保护开启时仍验证查看密码，分享页无管理入口；README补技术栈。
- 新链接采用?view=用户名，与旧?share Offer兼容。后端仅白名单分享只读／查看登录退出，不把账户Cookie或管理员Cookie当查看授权，独立分享Cookie／会话作用域，防跨用户和提权；关闭密码提示同步说明链接匿名读取范围。
- 已核对test保留上轮所有未提交改动，没有重置／提交／推送／部署、无子agent或后台任务。下一步应用实现，本轮尚无新测试结果。
- 已编写分享API白名单及独立Cookie／sharing会话命名空间，复用原查看密码／epoch／限速，过滤所有正常账号／管理Cookie。前端新增ShareModeSelector，App复用共享只读工作台、隐藏管理升级，useCloudData共享分支禁止commit；新?view链接，旧?share保留。工具栏已合行、checkbox加同行高优先级样式；关闭保护风险改为链接匿名可读。
- README增加实际技术栈表；版本／lock／公开说明及五语言更新1.2.0-beta.2，内部维护仍排除在公开条目外。新增4项分享核心回归（密码与Cookie隔离、白名单／来源／预览、保护切换／重设、登出／过期／删除），刚编写未执行；下一步typecheck／单测，再补浏览器分享与排版回归。
- 已实际执行typecheck、npm test **172/172**（26.17s）、test:accounts **8/8**（42.8s），含新增2项分享浏览器与空清单3按钮桌面同行断言、checkbox1440／320同行、匿名完整详细只读／Offer投影、开启保护移除敏感DOM／备份、异账号已登录仍按链接目标、五语言窄屏。所有断言未降低强度；原正常管理升级入口仍保留，仅分享隐藏。下一步旧流程／build及文档收口，当前无后台任务／子agent。

### 2026-10-25 — Phase13 / Step13.5 最终验收收口

- 最终安全小修后已重新实际执行npm test：**168/168**（17.92s）；test:accounts **6/6**（32.0s）；test:accounts-preview通过；build/typecheck及独立Function打包／静态边界通过。最终静态仍index-DCCwHqzw.js（518.26kB／gzip167.44kB），此前同一dist的生产预览持久化通过。53本地／13原云端无后续前端修改，保留最近全通过结果。
- 只读生产核验：HTTP200、仍index-BlavOMMr.js，SHA256仍209fe2bcc6e0993e6db2bc6a467cc39d0263b52a4b9b5d76036c6facff672be7；initialized／detailPasswordSet／detailPasswordRequired均true，匿名data401，未读明细、未登录／写生产。远程main与test均仍f83a97cef28bfe71a437d2566160b81c2338b0cf，本轮未提交或推送。
- 审计106个Git候选路径、93个文本文件：不含私人／环境值／产物路径，高置信凭据模式未匹配（非绝对无秘密保证），公开RELEASE_NOTES／CHANGELOG排除平台维护细节；私人JSON／环境文件／.netlify／账号测试结果忽略探针通过，diff --check通过。只扫描已跟踪／候选源码，不读取私人备份或真实数据库。
- 已实际查看Kiana桌面／德语320px截图；ACCEPTANCE、CLOUD_DEPLOY与PLAN当前规则收口。最后端口检查仅5173用户原PID47328监听，5174／5175／5176／4173均无监听，未启停用户服务。无子agent／后台任务。
- 交付停点：本轮已实现并隔离验收，但真实Kiana账号绑定、真实test复制、admin及另外两账号初始密码尚未在生产执行。用户按ACCOUNT_MAINTENANCE自行5175试用；后续发布／真实初始化需另行授权及用户手动操作，不自动提交或部署。

- 已核查三套Playwright最新.last-run.json均为passed；实际最新执行53/53本地、13/13原云端、6/6账号全部通过。繁中测试期望已按现有OpenCC真实输出改为“賬號登錄”，不是改应用绕过测试。
- npm test独立重跑166/166通过；test:accounts-preview实际重启服务与全新浏览器，凭据／Kiana修改保留，test保持独立初始快照，脚本独立临时目录已回收。test:launcher13/13、Excel22条、test:cloud-build和真实test:cloud-proxy均通过。
- README／CHANGELOG／PLAN已更新1.2.0-beta.1的普通用户账号说明与未发布边界；ACCOUNT_MAINTENANCE写所有者手动设置及内部维护，公开RELEASE_NOTES不含大管理员／动态授权说明。
- 当前待做：最后Gateway／样式后的build、cloud-build、preview；实际查看account-test-results/kiana-workspace.png与account-de-mobile.png；ACCEPTANCE和CLOUD_DEPLOY收口、Git私人路径／秘密审计、只读生产资产／状态核验。无子agent／后台任务，常规5175服务未替用户启动，未设真实密码，全部本轮改动仍在test未提交。
- 最新build含typecheck通过，index-DCCwHqzw.js 518.26kB／gzip167.44kB；该dist的cloud-build及preview通过。已实际查看Kiana桌面与德语320px截图，布局清晰，无页面横溢。安全审阅发现注册CAS响应丢失后catch删除预写档案可能损伤已提交账号，已取消这种不确定自动清理（允许私有孤立草稿）；并在密码派生后再次检查激活到期。新增两项存储确认丢失／跨到期边界回归，尚待运行；后端变动后需重验单测／账号浏览器／Function构建。

### 2026-10-25 — Phase13 / Step13.2 安全核心编写

- 新增server/accounts.ts：显式enabled开关，关闭保留legacy；私有控制文档校验、作用域Repository、账号登录／登出／独立改密、所有者初始化Kiana与test副本、CAS激活码注册与撤销、平台账号只读／确认删除、60秒一次性会话绑定动态码及受限档案保存。
- handler.ts仅为复用导出Document／Options／HttpError与密码／请求／响应助手，原逻辑未改。新模块尚未接入netlify/functions/planner.ts，故现有运行路径仍1.1.0，生产完全未动。
- 新增server/accounts.test.ts共10项安全场景，覆盖原文／凭据保留、test副本独立、账号／模式分层、作用域伪造、保留名、原子注册并发、激活撤销、平台只读／删除、动态码有效边界／重发作废／五次锁定、登出过期；刚编写未跑，不能标通过。
- 未完成：核心编译／测试、真实Function开关接入、独立本地账号预览／持久化（不能使用生产代理）、初始化与注册／登录／平台UI、Workspace重用和验证码UI、五语言及发布条目保密检查、手动密码文档与全量回归。package仍1.1.0，尚未加账号版本条目。
- 当前test未提交改动：PLAN／STATE、server/handler.ts、server/accounts.ts及accounts.test.ts；无子agent／新后台任务。真实Kiana归属和test复制只是实现流程，尚未对实际云库执行。恢复先读PLAN、STATE、AGENT、AGENT_LIMITS，再跑核心测试。
- 已实际运行npm run typecheck与npm test -- server/accounts.test.ts：均通过，10/10核心测试通过。随后将Function改为显式FLAMESCION_ACCOUNTS=1才启用、ACCOUNT_SETUP_TOKEN初始化；未设置时legacy行为不变。test-plugin支持隔离账号模式／传入Repository，本机专用allowEmptySetup可生成无进度的默认种子，真实Function不启用该选项；cloudRequest新增独立query参数。上述接入改动尚待再次验证。
- 随后已编写src/components/AccountGateway（账号登录／激活注册／所有者初始化／账号改密及退出）、OperatorConsole（只读用户表／确认删除／激活码管理／验证码兑换与档案编辑）、AccountTools（60秒码／登录改密），App按云端开关接入，用户管理员有动态码／空清单添加入口。授权到期保留编辑草稿只读，不销毁；AdvancedAdmin新增disabled可选属性，旧行为不变。
- 新scripts/accounts-dev.mjs提供127.0.0.1:5175专用隔离持久化库，数据与初始化令牌在批准Temp/opencode/flamescion-accounts-dev，仅用户手动运行时打印令牌；API强制本机拦截，代理fallback指127.0.0.1:1，不能接生产。package仅加dev:accounts脚本，版本暂仍1.1.0。未启动该脚本，未生成真实秘密。
- 刚完成的这些UI／脚本／接入尚未typecheck或浏览器运行，下一步先编译与全部单测。需要后续增加独立账号5176测试配置／cloud-plugin开关、UI流程和安全回归、五语言以及维护手动初始化文档（不要把大管理员写入公开发布条目）。当前无子agent／后台任务，用户原5173服务不启停。
- 上述首轮UI／接入已实际运行typecheck与npm test，均通过，全162/162单测通过（原152＋账号10）。随后新增PublicOffers（?share=用户名，仅公开Offer）、账号toolbar分享链接，补后端有无当前登录均能显式访问安全投影。
- 新增playwright.accounts.config.ts（5176、account-test-results、双测试开关隔离内存库）及e2e-accounts/accounts.spec.ts四项：初始化Kiana/test独立、激活注册空清单直接新增、动态码授权／重发撤销并保留只读草稿、确认删除后会话失效且其他用户保留。package加test:accounts、Vite仅test+两个flag启用账号plugin，输出忽略规则已加；这些新测试还未跑。
- 已实际运行最新typecheck与test:accounts，全部通过：4/4账号浏览器流程通过（27.9s）。随后安全复核把模式session命名空间再绑定账号epoch，确保更改账号登录密码后即使重登并粘贴旧模式Cookie也无法恢复旧模式权限；该小改待回归。当前仍未改版本号／补翻译／维护文档／跑旧53+13回归或完整构建，不能标交付完成。
- 最新编写：补3项核心测试（改登录密码后模式epoch失效、模式免密不绕过账号、并发兑换唯一赢家／过期未兑换码拒绝）；src/locales/accounts.ts补账号／平台UI与主要错误英日德，繁中构建生成。ViewerPassword在账号层提示仅本账号登录者可读而非匿名公开。
- package／lock改1.2.0-beta.1；information仅列普通用户注册、账号隔离、独立登录改密与录取分享，不包含平台／动态授权内部功能；新增单测防止公开RELEASE_NOTES出现大管理员／平台／验证码说明。旧账号暂停提示已替换为“是否启用以部署设置为准”。对应单测及旧information浏览器断言已调整，待运行。
- 新ACCOUNT_MAINTENANCE.md为仅仓库维护文档，写明用户手动5175试用、初始化令牌及三个自设密码、Kiana旧键绑定／test副本、激活码／临时授权／删除边界、未来正式迁移与回退步骤。真实迁移尚未执行；本机dev脚本支持测试专用目录／端口覆盖，不用日常持久化目录做测试。当前无子agent／后台任务，所有新改动未提交。
- 首轮大并行回归实际：build/typecheck通过（主JS517.96kB／gzip167.34kB，首次出现500kB包警告）；账号4/4浏览器通过；单测163/166（3项真实PBKDF2在同时6浏览器worker下超时，无断言错误），旧本地51/53（版本测试has locator作用域错误已修；另一本地密码登录截图仍“正在验证”CPU拥塞待独立重跑），旧云端12/13（新Gateway先阻止账号状态失败，缺少回本地入口，已补仅回环可见的显式按钮，服务不可用测试改为断言两模式均不出现，防止假空库）。这些均未标全通过，下一步分批重跑避免密码测试与多套浏览器争CPU，不降低迭代／限速／安全断言。
- 单独重跑npm test实际166/166通过（15.70s），未改测试超时或PBKDF2迭代。已补AccountGateway仅回环可见的显式回本地入口（云端不可用不回退／不显假模式），旧服务不可用测试适配新安全入口；版本has locator作用域已修。
- 新增e2e-accounts两项：五语言320px账号登录布局及验证码客户端60秒清除，不把码写localStorage；原授权用例增加一次真实成功保存后再测重发撤销／只读草稿保留。新增scripts/smoke-accounts.mjs和test:accounts-preview，使用批准Temp下新建的独立目录／随机空闲端口，实际重启服务及浏览器验证Kiana凭据／进度持久化且test不变；不使用用户常规5175持久化库，该脚本尚未执行。
- .env.example加入默认关闭的账号开关和空ACCOUNT_SETUP_TOKEN；cloud-build安全扫描追加排除账号测试凭据／测试原文。仍须补README／ACCEPTANCE／CHANGELOG新版本说明（只写普通用户账号，不写大管理员），PLAN旧“暂停”当前段落收口，实际核验生产未变与Git范围。无子agent／新常驻服务，未提交／推送／部署。

### 2026-10-25 — Phase13 / Step13.1 重设计与边界

- 最新用户明确要求重设计后直接test开发：账号登录密码独立且允许重复；Kiana绑定既有存档、test独立副本、admin可查看／删除但修改需用户管理员模式生成的60秒六位码。大管理员相关不写公网更新说明，密码等手动操作须告知用户。
- 已完整实际读PLAN／STATE／AGENT／AGENT_LIMITS，核对test分支干净，基点f83a97c（main与test已同步的1.1.0）。未读取真实进度或私人JSON，未调Netlify写接口，未启子agent或新后台服务。
- 新设计在PLAN顶部：3–32ASCII用户名大小写不敏感、三保留名；账号与模式分层、注册初始管理密码用本人登录密码、详细默认保护；Kiana直接绑定旧planner键、test深拷贝、单控制文档CAS提交用户名／激活次数、旧handler按账号作用域复用。
- 动态码一次性、会话／目标绑定、60秒原窗口内编辑、重发作废、限速；只授权业务档案编辑，不重置身份／安全凭据。大管理员删除需明确目标及二次确认，禁用后旧会话立即拒绝。
- 本轮仅test代码与隔离验证，不推main／部署。需要用户手动设置新的账号初始化令牌及三账号登录密码；真实初始化时校验旧管理密码并保留原库／原模式凭据，本轮不直接执行。当前无本轮应用代码或新测试结果，下一步账号安全核心。

### 2026-10-25 — Phase14.4 / 正式发布及线上只读核验

- 应用提交f7b6471首次推test，隔离记录提交5244010再次推test；确认两次均未更改生产后，main从b06f3ff快进至5244010并推送成功，包含此前beta.1三项与本轮全部请求。没有force push或覆盖用户历史。
- Netlify CLI使用既有站点、Production context构建完整前端和planner Function，部署6addf6949fbea6b21adba0b6成功live，API确认context=production、state=ready，生产分支main／allowed=[main]不变。未新建site／环境变量，未重复迁移、初始化、改密或写业务数据。
- 线上首页200，入口index-BlavOMMr.js，SHA256为209fe2bcc6e0993e6db2bc6a467cc39d0263b52a4b9b5d76036c6facff672be7，与已验证dist逐字节一致；status initialized=true、detailPasswordSet=true、detailPasswordRequired=true，匿名data仍401。原库状态及保护保持，未读取真实明细。
- 独立Edge390px只读检查：v1.1.0版本记录可打开，主页指定两段文字均不存在，管理员／查看输入框眼睛切换与输入保留正常，无pageerror／页面横溢。浏览器拦截所有非GET／HEAD，实际应用POST／PUT为0，未真实管理员登录或触发业务／凭据修改。截图test-results/phase14-live-home.png仅含公开首页。
- README／CHANGELOG／CLOUD_DEPLOY／PLAN／ACCEPTANCE及本文件记录已上线结果，正保存最终文档并同步main／test。无活跃子agent／agent常驻服务；用户自管5173进程47328未停止。
- 发布核验文档提交2badbc6已实际推送main，并将test快进至同提交后推送；当前已回test。最后diff空白检查通过，实际查看公开首页截图；5173仍为用户原47328，5174／4173无监听。本STATE最终断点提交同样同步两分支；无未完成开发／发布动作，不再启动新功能。

### 2026-10-25 — Phase14.4 / 最终验证与发布准备

- 发布准备已完成：33个暂存源码／测试／文档文件通过私人路径和高置信凭据扫描，git diff空白检查通过；应用提交f7b6471，首次push -u origin test成功（含此前d6f06bc／ff50741更新）。无force或历史覆盖。
- test推送后真实只读核验：远程test=f7b6471、main仍b06f3ff；Netlify published deploy仍6addc885a0de37f9dabe494a，生产分支main／allowed=[main]；公网200，旧入口index-Cq7N_wPL.js及SHA256 a54564fba0f26f9837757c48464660cf1215537c059a82bff706906557feab53未变，匿名data仍401。证明本次推test未更新生产；下一步按授权推main并部署。

- 最后实际验证：build含typecheck通过，index-BlavOMMr.js 471.80kB／gzip153.28kB；152/152单测、53/53本地浏览器、13/13隔离云端浏览器；13/13启动器、Functions独立打包／静态安全、真实回环双Cookie代理、最终dist生产预览持久化、Excel22条全通过。未降低密码强度或权限断言。
- 实际查看password-eye-mobile.png及1.1.0英文更新记录截图。云端降级网络失败在dialog内有错误，保持管理模式；成功后真实撤销原管理令牌。关闭／重新开启保护跨设备验证，生产从未关闭访问保护。
- README／CLOUD_DEPLOY／PLAN／CHANGELOG／ACCEPTANCE已更新最新规则、授权及结果；旧beta.1保留历史。Netlify CLI身份／siteId／URL重新匹配；远程main仍b06f3ff，无远程test，准备审计并首次推test。
- 变更范围：src/components/{PasswordInput,AdminLogin,ViewerPassword,ModeSelector,CloudModeSelector,CloudTools,Icon,Information}、App／styles、auth／cloud、data/information及locales/access/messages；server/handler、单测／e2e／双Cookie代理脚本及版本／文档。无用户素材、私人备份或真实业务数据改动，无子agent。用户5173服务47328保留。

### 2026-10-25 — Phase14.4 / 实现与首轮验证

- 新增PasswordInput／AdminLogin／locales/access及access单测／本地e2e；入口／查看密码／改密／迁移共用眼睛控件（不读已存明文）。App新增详细升级、管理登出选择及只读降级，设置弹窗可开关保护并要求管理密码和公开确认，主页两段指定文字已删除。
- server/handler新增detail-access和switch-to-detail；旧库缺detailPasswordRequired默认true，非法字段拒绝；设置CAS保留数据／凭据／时间，降级签独立只读令牌并撤销管理令牌，主页登出也撤销已有查看令牌。新增5项服务端安全回归及6项本地设置／眼睛单测。
- 本地访问设置单独DETAIL_ACCESS_KEY，不进备份；原application键与密码不变。cloudStatus带保护状态，只有管理status返回设置revision。版本准备1.1.0（当前testing），含beta.1旧条目及累计功能，五语言指南同步。
- 实际首轮：build/typecheck通过（471.62kB／gzip153.19kB），152/152单测，12/12隔离云端浏览器，13/13启动器；本地52项51通过，唯一德语旧测试未适配新登出弹窗，不是权限断言失败，已补“Zur Startseite”待重跑。
- 检测到用户自管5173进程47328，保留并由Playwright独立上下文复用；测试5174临时服务已回收。无子agent，未读取私人备份／日常profile，无真实业务库写入。尚未推test或main／未部署。
- 后续专项实际通过：advanced7/7、access4/4（含五语言320px真实眼睛／设置／升降级）、云端13/13（新增两入口眼睛不提交／不授予权限），启动器及Excel22条、Functions打包、生产预览持久化均通过。增强真实代理冒烟验证两个Set-Cookie独立传递、原管理令牌撤销、只读登出失效，通过。
- 版本1.1.0改为已验证状态，保留beta.1测试历史；package／lock及指南／翻译／CHANGELOG同步。补降级网络失败在弹窗内显示且不假切模式，追加云端失败用例待最终跑。README／CLOUD_DEPLOY／PLAN最新权限与授权已更新，ACCEPTANCE待最终结果。

### 2026-10-25 — Phase14.4 / 授权与架构

- 用户追加详细转管理（重新管理密码验证）、管理登出主页／详细选择（免查看密码但撤销管理权限）、管理员可开关查看密码、删除主页指定两段文字；连同眼睛及上一轮三项一起验证后直接上线。
- 已实际读取PLAN全文／STATE全文／AGENT／AGENT_LIMITS；核查入口、密码表单、App、cloud hook、auth、server与测试。无子agent；尚无本轮应用修改或验证结果。
- Netlify只读API核对siteId、仓库和生产分支：github Buroonya818/plan_Flamescion，repo_branch=main、allowed_branches=[main]，stop_builds=false；test推送不触发此站生产构建。只过滤输出配置，不输出环境值／令牌。Git fetch成功，原生产deploy未变。
- 采用私有文档detailPasswordRequired缺失默认true；设置不进申请JSON／不改业务时间。关闭须管理员确认公开完整详细信息，开启需既有查看密码并轮换查看epoch。管理员降级服务端签只读会话并撤销原管理令牌，所有写接口仍管理鉴权。

### 2026-10-25 — Phase14 / 最终测试完成

- 仅test实现三项：管理员9节只读指南、仅展示名改为录取模式、1.1.0-beta.1当前版本及两条版本记录。CHANGELOG记录后续更新约定，五语言齐全，注册／登录／激活码未实现。
- 最终实际结果：build含typecheck通过，JS454.30kB／gzip148.06kB；141/141单测、49/49本地浏览器、10/10隔离云端浏览器、13/13启动器；cloud-build／cloud-proxy／preview与uv Excel22条全部通过。已有npm home／Vite未来loader警告不影响结果。
- 已实际查看中文说明、英文版本记录、德文320px说明截图。新增说明不写业务数据或revision，原文未改；名称更改不动large／排序／Offer投影。Modal焦点返回和德语工作台长词精确适配已回归，没有改录取卡片布局。
- README／ACCEPTANCE／PLAN／CHANGELOG及本状态同步。main仍为b06f3ff（应用c3852ca已上线），beta尚未合并或部署。下一步只做Git与线上静态边界核验并本地test保存，随后用户验收；无子agent／常驻服务。
- 最终核对已完成：远程main为b06f3ff；生产入口仍index-Cq7N_wPL.js且SHA256仍a54564fba0f26f9837757c48464660cf1215537c059a82bff706906557feab53，beta未上线；云库status仍已初始化／已设查看密码。git diff空白检查通过，25个暂存feature/test/doc文件的私人路径／高置信秘密扫描通过，beta已仅本地test提交d6f06bc，未推远程test或main。最后保存本状态后交用户验收，5173／5174／4173均无监听。

### 2026-10-25 — Phase14 / 实现与专项测试编写

- 新增src/data/information.ts集中管理员9节指南及两条真实版本记录，版本从package读取；package与lock根版本改1.1.0-beta.1，新增CHANGELOG约定后续版本更新，不伪造更早阶段版号。
- Information.tsx提供管理员独有使用说明、全模式版本更新弹窗，目录可定位、原生dialog支持键盘／Escape；main接入版本与语言栏，App管理员入口接入帮助，styles补只读信息排版。新增locales/information.ts英／日／德说明，繁中沿用构建期词典。
- 本机／云端入口、Offer页标题、录取日期提示及分享同意文案改为录取模式；server仅更改一条同意提示字符串，large内部标识／API／权限／布局不变。旧浏览器选择器改新名称，私人备注中的旧名字保留。
- 首次新实现 `npm run build`通过（JS453.13kB／gzip147.50kB），原133单测通过。随后新增information元数据／翻译／五语言更名单测、本地4项说明／版本／原文／手机浏览器、云端只读帮助及公开接口用例，尚未执行这些专项，不标通过。
- 当前test未提交新改动，main保持b06f3ff、线上应用c3852ca；无子agent／后台服务。注册登录未推进，未写真实业务库。
- 首轮专项：141/141单测、10/10云端浏览器、13/13启动器通过；本地浏览器因Playwright的Node ESM直接导入package.json缺JSON import attribute，在收集测试阶段停止，未运行49项。已将版本来源改为标准默认JSON import并带type属性，待重跑；不是应用数据或权限断言失败。
- 修正JSON后，新4项本地测试首轮2通过／2失败：关闭说明后焦点未回入口，及德语320px工作台原有长词溢出。Modal改为layout effect在移除前关闭并还原焦点；隔离临时Vite／Edge诊断定位brand标题、排序器、全局任务和汇总标题，补精确换行／最小宽度样式，不用隐藏溢出规避。第二轮专项3/4通过，最后汇总计数溢出已修复，待完整重跑。

### 2026-10-25 — Phase12发布／Phase14规划

- 最新用户明确验收上轮，授权提交main与部署；下一轮管理员说明、更名为录取模式（仅名称）和版本更新记录仍先在test测试，账号继续暂停。
- 已依序读取完整PLAN／STATE及AGENT／AGENT_LIMITS；git status/log/remote/fetch核对上一轮改动尚未提交，test/main/origin-main基点6284933，无新增远程提交。保留全部用户素材及忽略文件。
- 已读取Netlify链接的siteId（非秘密），只读公开status返回initialized=true、detailPasswordSet=true；没有读取业务明细、密码或私人JSON，没有调用生产写接口。尚未部署，身份待CLI确认。
- PLAN已写发布／测试分离和Phase14细则；不将新三项夹带进本次已验收发布。当前无子agent或后台服务。
- 已通过现有Netlify CLI登录确认目标项目名／URL／siteId均匹配既有站点；未输出或写入令牌，未新增site。重新执行Phase12 `npm run build`、`npm test`133/133与diff空白检查通过；构建hash仍为index-Cq7N_wPL.js，应用源码未夹带本轮新功能。
- 已审计36个暂存源码／测试／文档文件，未含私人路径或高置信令牌模式；提交c3852ca，main快进合并并推送，远程哈希一致。Netlify CLI按Production构建并上传完整前端与planner Function，部署6addc885a0de37f9dabe494a已live，没有新增site、初始化、改密或业务写入。
- 生产只读核验：首页200，入口index-Cq7N_wPL.js，SHA256为a54564fba0f26f9837757c48464660cf1215537c059a82bff706906557feab53，与本地一致；status仍initialized=true、detailPasswordSet=true；匿名data为401。未获取申请明细。当前补发布文档，随后切test开发，不夹带新增功能上线。
- 发布文档b06f3ff已推main，未改应用产物；已切test并快进。新三项仅在test开发，不推main／不部署；账号继续暂停。当前无子agent／后台服务。

### 2026-10-25 — Phase 12 / Step 12.6 最终交付

- 本轮请求的1／2项均完成：五语言（保留原文）、确认进入高级管理员、院校／专业增删及删除确认、优先度／难度标签增改与颜色、7申请环节和6全局任务新增档位与颜色。现有默认标签／专业和原密码不主动改写；第3项账号仅规划。
- 当前实现文件：types/domain/customization、AdvancedAdmin/CustomizationContext及各工作台组件、App/main/styles、i18n/messages/locales声明、构建期i18n-plugin、server/handler；依赖仅新增devDependency opencc-js。测试新增customization28项、i18n5项、服务端v2、advanced7浏览器、云端高级配置用例；代理测试根目录及单个真实密码限速超时预算已修正。
- 最终实际验证：`npm run build`含类型检查通过（JS412.95kB／gzip132.77kB）；`npm test`133/133；`test:e2e`45/45；`test:cloud`9/9。`test:launcher`13/13、`test:cloud-build`、`test:cloud-proxy`（修正后重跑）、`test:preview`及uv Excel22条全部通过。原有npm home／未来Vite native loader警告仍在；未降低密码迭代或安全断言。
- 已实际查看英文桌面、高级配置与德文390px截图；多语言布局、备份、旧数据、零专业及只读安全回归通过。ACCEPTANCE、README、CLOUD_DEPLOY、PLAN及本文件同步。没有运行真实Netlify部署、浏览器私人存档迁移或账号实现。
- 试用：先保留v1备份，优先独立浏览器离线副本。分支不隔离云库；实际高级保存生成v2，旧main不能读，回退必须受控恢复旧v1。配置采用草稿统一保存，取消不落盘，失败保留草稿。
- 当前分支test，改动尚未提交／推送／合并；保留用户素材和私人备份，无子agent或常驻服务。下次依次先读PLAN／STATE／AGENT／AGENT_LIMITS，再按用户反馈处理；不要自动开发Phase13或部署生产。

### 2026-10-25 — Phase 12 / Step 12.1 规划

- 用户授权新建 `test`，实现繁中／英／日／德及二次确认进入的高级管理员，增删院校／专业、自定义指标标签与进度档位颜色；账号注册登录仅规划。
- `git status --short --branch` 确认原 main 干净，`git switch -c test` 成功；没有提交／推送或生产操作。已核查 types、domain、App、stages、后端、cloud hook、表格／汇总／编辑器。
- PLAN 新增 v2 严格兼容、空集合、稳定标签与状态语义、全局任务扩展、安全测试及未来账号隔离／激活码规划；默认数据和标签不主动改动。
- 本轮尚未改应用源码或运行测试；无子 agent、后台服务。下一步 12.2 数据模型与兼容逻辑。

### 2026-10-25 — Phase 12 / Step 12.2–12.3 编写

- 新增 customization.ts、CustomizationContext、AdvancedAdmin；修改 types、domain、App、Badges、ProgramTable、ProgressEditor、Dashboard、styles 及 server/handler。v1 仍按旧完整集合校验；v2 支持 0–1000 专业、唯一序号／ID、标签及状态引用严格检查，清空保留自定义集合。高级配置使用统一草稿，删除需确认，保存才生效。
- 7 申请环节及 6 全局任务支持新增档位／颜色，新增状态有完成／推进语义；内置语义不可改。高级模式需管理登录后二次确认，刷新不记忆，无额外密码。云端继续原管理员 + ETag 写入；公开 v2 投影仅包含 Offer 专业，不暴露自定义标签／其他学校。
- 实际执行 `npm run build`（类型／构建）和 `npm test` 原 99/99 全通过。仅已有 npm home 及 Vite native loader 未来兼容警告；新功能尚无专项测试，不能标验收完成。
- 下一步多语言与专项验收。未提交／推送／部署，未读取私人 JSON／浏览器，未启动子 agent 或常驻服务。

### 2026-10-25 — Phase 12 / Step 12.4 多语言编写中

- 新增 src/lib/i18n.tsx（声明式 JSX 翻译边界、显式 data-verbatim 原文保护、语言偏好／selector）、locales/messages.ts（英／日／德静态词典）、opencc.d.ts；安装 opencc-js（npm 审计 0 漏洞），仅繁中时懒加载转换器，不调用在线翻译服务。main/App、模式入口、Modal、MoneyFields、OfferView、Badges、Dashboard／ProgramTable／ProgressEditor 接入，时间和金额随 locale 格式化。
- 第二轮 build 首次因3个尚未用到的 import 失败，补齐 locale 日期及汇总标签后 build 通过。该次构建主包 1.47 MB，已改繁中转换器动态导入，尚待重跑。原99单测为此前结果，多语言后尚未重跑；新功能单测／e2e 尚待编写。
- 待核查：高级标签预览及选择项的原文保护、内置档位名称显示翻译、模式外／弹窗确认翻译、catalog未覆盖提示、公开v2校验和新旧回归。须运行全套实际测试，不能标完成。
- 临时安装 TypeScript 5.9 编译器 API 于批准的 Temp/opencode/flamescion-i18n-tools，仅用于只读提取源码字串；localize.mjs 生成器试验未用于批量改源码，未加入项目依赖。不要依赖临时工具作为应用运行前提。
- 当前无子 agent／后台服务；已查询5173／5174／4173无监听。未读私人JSON、未操作真实云库，分支仍test，未提交／推送。

### 2026-10-25 — Phase 12 / Step 12.5 首轮验收与修复

- 新增 customization.test.ts（28项）与 i18n.test.tsx（5项）、advanced.spec.ts（初版6项、后追加至7项）及服务端v2测试；Vitest include扩展到tsx，防止遗漏翻译测试。
- 首轮实际结果：128单测通过（当时尚未纳入tsx）；本地44浏览器42通过／2失败；原云端8/8通过。失败分别为繁中异步转换完成但locale snapshot不变而未刷新、专业指标select隐式label包含全部选项导致精确定位失败；已修复订阅版本和显式aria-label，重跑133单测全部通过、advanced6浏览器全部通过。
- 为避免浏览器下载完整OpenCC字典（约1.1MB），新增 scripts/i18n-plugin.ts，仅在Vite构建／开发编译界面词典为繁中；opencc-js移至devDependencies，src/locales.d.ts声明虚拟模块。当前该优化后待build和完整测试，上一版动态拆包结果只作为历史，不冒称优化后已验证。
- 追加第9云端浏览器用例（高级配置跨设备、冲突保留草稿、动态Offer投影）待执行；修复自定义完成状态进入总览、配置无变化编辑不更新时间、表格无障碍进度标签／网推缺项翻译。最后全套回归与README／ACCEPTANCE仍待做。
- 无子agent、用户服务／数据或生产库操作；测试使用隔离上下文及内存库，自动服务已随各测试命令回收。

### 2026-10-25 — Phase 12 / 最终回归前

- 构建期繁中词典验证通过，前端包约413kB（gzip133kB），不再发送1.1MB OpenCC；build／44本地浏览器／9云端浏览器／13启动器／Excel22条全部通过。Functions独立打包、真实代理、生产预览持久化也通过。
- 高并发回归时真实20次600k PBKDF2限速单测两次超过原5s（132/133，非断言失败）；仅该用例加15s预算，密码迭代数、20次限速和所有断言不变，随后133/133实际通过。代理的API-only临时Vite原先扫描前端但缺虚拟词典插件产生警告，改root为隔离临时目录后重新代理冒烟通过，不再误扫前端。
- 新增第7本地浏览器用例：高级无改动保存不写库、英文编辑／金额错误提示／确认、用户“保存”原文；专项7/7通过。已生成并实际查看英文桌面、英文高级配置、德文手机截图（test-results/phase12-*），布局清晰且无页面横溢。
- README补齐入口、草稿保存、完成语义、v2回退备份、分支不等于隔离数据库及账号仅规划；CLOUD_DEPLOY补测试分支边界。细化译文插值不解释用户文本中的美元替换标记；大字自定义排序传入配置。待最后重跑45本地+9云端、单测／构建及最终ACCEPTANCE／STATE收口。
- 当前无子agent、常驻预览或生产操作；test本地分支尚未提交／推送，无需自动提交。当前授权已完成实现，账号仍禁止开发。

### 2026-10-25 — GitHub 私有仓库与自动构建准备

- 用户选择 Git 自动构建，明确要求代为上传并排除不应提交的文件；通过问题工具确认在凭据管理器账号 Buroonya818 下新建私有 `plan_Flamescion`。没有授权新增 Netlify site、清空数据库或上传私人进度。
- 已检查 Git 2.50.0、现有提交身份／凭据 helper 均已配置；目录尚不是 Git 仓库，GitHub CLI 未安装，GCM 列出账号 Buroonya818。尚未取用凭据、访问 GitHub API、创建远程库或推送。
- `.gitignore` 增加根 JSON 白名单、私人备份／密钥／环境值、浏览器会话和测试产物、缓存／编辑器临时文件、本机 opencode2.ps1；保留 .env.example。发现旧 pnpm-lock 缺少 Netlify／Node／esbuild 新依赖，保留原文件但忽略，以 package-lock 为唯一上传依赖锁。
- 已同步 PLAN 的用户选择及 CLOUD_DEPLOY 的 Git 方式、npm 锁与既有 Netlify 项目连接步骤。下一步仅通过 Git 凭据管理器在内存中认证 GitHub，不向日志／项目文件写凭据；核查候选文件后再提交／推送。
- 本轮未改应用源码，未运行应用测试、构建或部署；无子 agent／后台服务，私人 JSON 只核对文件名不读取内容。
- 后续已通过 GCM 在内存中获取认证并只向 api.github.com 发送，身份确认为 Buroonya818，目标仓库 GET 返回不存在；凭据未输出／写入项目，未安装 GitHub CLI。已 `git init -b main`，不改全局配置。
- `git ls-files --others --exclude-standard` 候选 73 文件、约 1.86 MB；包括源码、测试、文档、bg.jpg、原始 Excel 与参考图，不含私人申请 JSON、环境秘密、.netlify、依赖／构建／测试产物或本机脚本／旧 pnpm 锁。20 个真实／虚拟忽略路径通过；高置信 GitHub／AWS 令牌、私钥、带凭据 URL 与 npm 凭据模式未匹配（不等同于绝对无秘密保证）。
- 当前下一步：重跑本地构建／单测与打包、Excel，创建已获批准的私有远程库；尚无提交、推送或 Netlify 部署。
- 后续实际验证：`npm run build`（含类型检查）、`npm test` 99/99、`npm run test:cloud-build`、`uv ... scripts/verify-excel.py` 22 条全部通过。已有 npm home／Vite 未来 native loader 警告仍在，不影响本轮结果；未重跑 46 浏览器／13 启动器，不冒称已重复验证。
- 已通过 GitHub 官方 API 创建 `https://github.com/Buroonya818/plan_Flamescion`，返回 owner／name 匹配且 private=true；未自动初始化文件。已添加 HTTPS origin，凭据仅在内存使用，不写 remote URL 或项目文件。准备审计暂存并首次提交／推送 main，尚未操作 Netlify。
- 已审计暂存区全部 73 文件和实际 staged blob，必要源码／配置／资产完整，私人路径与高置信凭据模式检查通过；首次提交 `2dcd1b9`（Initial Flamescion planner with Netlify cloud support）已推送 main，建立 origin/main 跟踪，没有 force push 或覆盖旧历史。
- 已通过 `git ls-remote` 对比完整提交哈希，并用 GitHub API 再确认 owner=Buroonya818、private=true、default_branch=main；远程树未截断，73 文件不含私人备份、环境秘密、.netlify、依赖／产物、本机脚本或旧 pnpm 锁。首次上传后工作区干净；本段及交付文档作为后续文档提交同步，未改应用实现。
- 用户接手：在现有 `kiana-planflamescion-applymaster` 的 Build & deploy / Continuous deployment 连接该私有仓库并授权 GitHub 应用，生产分支 main；Build `npm run build`、Publish `dist`、Functions `netlify/functions`、Node 24。不要新建 Netlify site 或重新初始化既有云库。GitHub 上传不代表 Netlify 已连接／部署，真实状态仍待用户确认。

### 2026-10-25 — Phase 11 交付后 / 规划合并与重新部署指引

- 用户要求先合并两份规划、只保留 PLAN，再说明完整项目重新部署；本轮仅文档及其校验脚本维护，不新增应用功能，不执行真实部署。
- 已将原始完整需求与 Phase 9–11 规格合并到 `PLAN.md`，移除原始规划文件；保留 22 专业清单／官网、Excel 指标配色、日历、金额、6 全局任务、排序、旧存档兼容和验收，统一修正旧「仅本地／无后端／详细公开」口径。
- 已同步 `AGENTS.md`、`AGENT.md`、`AGENT_LIMITS.md`、README、ACCEPTANCE 及本文件的当前引用，后续统一先读 PLAN 再读 STATE。`scripts/verify-excel.py` 改读 PLAN，仍只在专业清单区提取链接。
- `CLOUD_DEPLOY.md` 新增已有云库的 CLI 重新部署快速路径、链接目标核对、状态结果分支及上新后核验；首次初始化令牌和原浏览器迁移明确标为条件步骤。
- 文档检查：合并前后专业清单／指标表、日历、汇总、金额及全局任务章节 SHA-256 一致。临时静态检查先后因误查英文 detail 字面量、将 TOML build.environment 忽略后整表比较而失败；已修正为中文需求语义检查及逐字段比较，最终重跑通过，未修改应用逻辑。
- 已只读核查 Netlify 官方 CLI deploy／link 文档：最新版默认构建并上传 Functions，使用 `@latest deploy --prod --context production`，不沿用旧 `--build` 参数；按 `link --name` 链接既有站点并先核对 status。未登录账户或执行部署。
- 最终静态检查通过：原始规划文件已不存在，仅保留 PLAN；当前规则／README／ACCEPTANCE／部署文档／Excel 脚本无旧文件依赖；权限／日期语义、Python 语法、Node 24、build／publish／Functions 路径和最新 CLI 指令均一致。
- 实际运行 `uv run --no-project --no-config --offline --python 3.12 python -X utf8 scripts/verify-excel.py`：22 条专业的序号、缩写、中英文名、指标、官网链接及 Excel 填充色全部通过，包含 E 无填充。
- 本轮未改应用源码、未重跑构建或应用测试，上一轮 99 单测／46 浏览器等仅为历史结果；未安装依赖、读取私人 JSON、生成秘密或操作生产库，无子 agent／后台服务。未完成仅为用户的真实部署／首次迁移及线上核验；下一上下文先读 PLAN、STATE，再读 AGENT、AGENT_LIMITS。

### 2026-10-25 — Phase 11 / Step 11.1

- 已依序读取 pre-plan、STATE、AGENT、AGENT_LIMITS，核查服务端 handler、两种模式入口、迁移／改密、App、云端 hook、凭据与后端测试。
- 用户后续补充大字显示录取时间，作为同一任务继续；规划采用独立 offerDate，不把原计划日期或保存时间冒认为录取日期。
- 已更新 PLAN、pre-plan 与本断点，下一步直接开发；没有读取私人 JSON、没有操作真实 Netlify，无子 agent／后台任务。本轮尚无应用变更或测试结果。

### 2026-10-25 — Phase 11 / 实现与测试编写

- 服务端 handler 新增 viewerCredential／viewerEpoch、独立 Cookie／role、detail-login／detail-logout／detail-password；完整 data 拒绝匿名，查看 Cookie 改名也不能提权，旧库缺配置默认锁定；仅管理员设置且两种密码不能相同。Offer 安全投影带独立 offerDate。
- 前端新增 ViewerPassword，改两种模式入口／App／cloud hook／auth，查看密码可由管理员设置，本机查看凭据可迁移；查看会话失效后清掉详细 DOM／导出入口。日期在 types／domain／ProgressEditor／ProgramTable／OfferView 中完整保存、校验和展示。
- 已调整旧只读测试使其真实设置／登录查看密码，新增后端角色与旧库用例、日期兼容、离线独立密码／日期、云端会话重置和移动 Offer 日期断言；本轮测试尚未执行，不能标通过。
- 无子 agent／新常驻服务，无生产数据库操作，旧私人备份与浏览器存档未修改。下一步运行完整验证，再同步 README、CLOUD_DEPLOY 与 ACCEPTANCE。

### 2026-10-25 — Phase 11 / 首轮验证

- `npm run build`、`npm test` 98/98、`test:e2e` 38/38、`test:cloud` 8/8 全通过。新增查看密码角色、旧库锁定、只读不能提权、重置／过期失效、迁移保留查看密码和 Offer 日期用例实际通过。
- 本地测试日志出现 Windows 对另一套 Playwright 临时 trace 的 EBUSY watcher 警告（测试未失败）；已在 Vite watcher 中忽略测试产物目录，避免无关锁文件扫描。
- 追加一项「管理改密不改变查看角色」单测，待重跑；README、CLOUD_DEPLOY、pre-plan 已改为详细受密码保护，大字仅公开 Offer 名称／录取日期等安全投影，尚待 ACCEPTANCE 与最终 STATE 收口。
- 没有生产库写入、用户浏览器数据变更、子 agent 或新常驻后台服务。

### 2026-10-25 — Phase 10 / Step 10.1

- 已依序实际读取 pre-plan、STATE、AGENT、AGENT_LIMITS；核查 App、持久化、密码／模式组件、配置与启动器，保留私人 JSON 和素材。
- 已只读访问用户提供的 Netlify URL，当前返回既有 Vite 静态应用。未调用任何生产写入接口。
- 已查阅 Netlify 官方 Blobs 与 Functions 文档，确认站点级存储跨部署保留、strong consistency、onlyIfNew／onlyIfMatch 原子条件写入、Context.ip 和现代 Request／Response 接口。
- 已更新 PLAN、pre-plan 和本断点，后续按授权直接开发。云端首次迁移需要原浏览器、所有者初始化令牌及用户 Netlify 部署；不具备这些操作权限，不宣称已上线或已迁移。
- 当前无活跃子 agent／新后台任务；本轮尚未运行应用测试。下一步 10.2 后端与隔离测试。

### 2026-10-25 — Phase 10 / Step 10.2–10.3（编写中）

- 已安装 `@netlify/blobs`、`@netlify/functions`、`@types/node`，npm 审计 0 漏洞；保留其余依赖与素材。
- 新增 server/repository.ts、handler.ts 及 netlify/functions/planner.ts：数据白名单校验、强一致／ETag、只创建一次的迁移、PBKDF2 凭据、随机不透明会话、登录限速、同源保护、服务端时间、大字数据脱敏、登出与改密。
- 新增 netlify.toml、.env.example、cloud.ts、useCloudData、CloudModeSelector、CloudTools；修改 App、模式选择、进度弹窗、Offer 视图、样式、Vite 代理和类型检查范围。公网强制云端，本机可切换并保留原离线副本，迁移向导需要初始化令牌与公开读取确认。
- 首次 build 因 SDK ETag 可选类型、loadEnv 导入位置与 Vite 代理类型失败；单测同样因配置导入未启动。已修正这些配置／类型，尚待重跑，不能标通过。
- 后端测试、云端浏览器测试、部署文档／令牌脚本尚未编写；原本地回归待重跑。没有部署／上传用户数据，没有读取私人 JSON，没有子 agent／新后台任务。

### 2026-10-25 — Phase 10 / Step 10.4 首轮验证

- 已新增 server/handler.test.ts、MemoryRepository、仅测试环境启用的 cloud-test-plugin、playwright.cloud.config.ts 和 e2e-cloud/cloud.spec.ts；测试实际调用同一后端 handler，使用隔离内存库，不连接 Netlify。
- 已新增 `cloud:setup-token` 脚本（仅由用户手动运行时打印令牌，不写文件）；尚未生成或保存真实秘密。
- `npm run build` 通过。`npm run test:cloud` 6/6 通过，涵盖本地数据／原密码迁移、独立设备共享、条件写冲突、离线保留草稿、服务端改密及不可用不假保存。
- `npm test` 86/87，唯一失败因测试第二个 handler 使用真实时钟，而第一个固定在当天 00:00，导致 15 分钟窗口自然过期；已统一测试时钟，不修改限速实现，待重跑。
- 本地浏览器 34/36；两项在关闭上下文收集 trace 时 ENOENT，因两套 Playwright 同时使用并清理 test-results。已将云端测试输出独立为 cloud-test-results，待完整重跑；功能断言未报错，不冒称已全通过。
- 仍待部署文档、前后端打包检查、生产／启动器／Excel 回归。无子 agent／常驻服务，未对真实云端数据库操作。

### 2026-10-25 — Phase 10 / 最终回归前断点

- 修正测试时钟和产物目录后，构建、90/90 单测、36/36 原浏览器、6/6 云端浏览器、13/13 启动器全部实际通过。
- `test:cloud-build` 独立编译 Functions 与静态泄漏边界通过；`test:preview` 生产离线持久化通过；Excel 22 条完整核对通过。
- 新增 CLOUD_DEPLOY.md，明确先配置 CLOUD_SETUP_TOKEN、部署完整项目（不能拖 dist）、再在原浏览器点迁移；原密码／本地原文保留。已同步 README 与初步验收记录，尚未收口为最终完成。
- 已新增第 7 个云端用例（320px 初始化／Offer 安全投影）、`test:cloud-proxy`（真实回环 Vite 同源代理）以及移动表单按钮换行；这些增量待运行。改密成功后主动刷新版本，避免旧 ETag 导致紧接着保存冲突。
- 当前无子 agent／常驻服务，没有对生产网站执行写操作，没有生成真实初始化秘密。下一步：运行 cloud-proxy／cloud 全套及最后 build、单测；以实际结果更新最终 STATE／ACCEPTANCE。

- 最后一轮 build、90 单测及新增后的 7/7 云端浏览器已通过。真实代理脚本首次在 Node 24 undici 连接关闭阶段触发 paused-parser 断言，并非服务端数据断言失败；已将测试客户端改为 node:http，完整读取响应后才关闭服务，待重跑。不掩盖此首次失败。

### 2026-10-25 — Phase 9 / Step 9.1

- 已依序阅读 pre-plan、STATE、AGENT、AGENT_LIMITS，核查数据逻辑、持久化、组件、单测、浏览器测试与生产冒烟入口。
- 已新增 `PLAN.md` 并同步 `pre-plan.md` 顶部与本断点；用户已要求规划完成后直接开发。
- 已发现用户根目录 `bg.jpg` 和手动 JSON 备份，保留原文；本轮无需读取私人备份来开发。
- 尚未修改应用实现或执行本轮测试。下一步：9.2 数据逻辑与兼容；无活跃子 agent／新增后台任务。

### 2026-10-25 — Phase 9 / Step 9.2–9.4（实现已编写，验收中）

- 已修改 `types`、`stages`、`domain`、`useApplicationData`：新增 custom、pinnedIds、全局／专业 updatedAt、深灰语义色、状态排序及拒信最后；兼容旧字段缺失并严格校验。只读 hook 拒绝写入，后台只读页面自动接收新数据，管理员保留冲突保护；卸载后异步导入不允许提交。
- 新增 `auth.ts`、`ModeSelector`、`OfferView`；修改 App、表格、编辑弹窗、日历、全局任务及样式；实现入口选择、本地 PBKDF2 密码、只读、大字 Offer、登出、置顶手动调整与 bg.jpg。
- 首次 `npm run build` 通过。首次 `npm test` 为 38/40，失败是新需求覆盖的两项旧排序预期，已按状态档位及拒信最后修订，待重跑，不标通过。
- 新增 `features.test.ts`、`e2e/helpers.ts`；原浏览器回归改为真实 UI 设置／登录管理员，生产冒烟已适配入口及新字段。新功能浏览器用例尚待编写／执行；无子 agent／新增常驻后台任务。

### 2026-10-25 — Phase 9 / 首轮验收与复核

- `npm test` 70/70、`npm run test:e2e` 35/35、`npm run test:launcher` 13/13 实际通过。浏览器用例包括入口、密码错误／损坏／写入失败、全部只读控件、Offer 实时更新、置顶／备份／清空、时间不误更新、深灰标签及三种视口。
- 已查看模式选择、大字、320px 自定义截图；背景淡化生效且文字清晰，没有页面横溢。
- 复核追加：同最远阶段先比较当前阶段再向前，防止未来「未开始」压过 Offer；清空实际改变的专业记录时间；只读打开的弹窗／专业详情实时跟随数据；密码跨页变动仅让管理员登出，不打断只读模式。新增两项单测，待最终重跑。
- 文档与生产持久化验证尚未完成。无子 agent；Playwright 自动服务已随测试结束，不启停用户自管服务。

### 2026-10-25 — 规划文档（Step 0.5）

#### 变更文件

- `pre-plan.md`：更正素材文件名；增加原始序号、难度、优先度、Excel 配色、四种排序、阶段判定、置底范围、稳定 ID、备份要求与新增验收项；明确截图使用边界和开发前暂停点。
- `STATE.md`：新增阶段总览、完成步骤、已确认决策、后续步骤及更新约定。

#### 验证记录

- 已实际阅读 8 张参考图并核对与需求的差异。
- 已实际读取 Excel，确认 20 条记录、原始序号 1–20、全部优先度与难度值，以及指标填充色；E 无填充色。
- 已确认环境中可用 `uv`，且其已安装的 Python 包含 3.12 和 3.11；后续辅助校验无需依赖系统 Python 3.7。
- 文档与 Excel 的自动一致性复核：已通过。通过 `uv run --no-project --no-config --offline --python 3.12 python -` 执行标准库内联校验，未安装第三方依赖或创建项目虚拟环境。
  - 20 条原始序号、学校缩写、中文名、优先度、难度逐项一致；全部英文名与原文档的 20 个官网链接保留。
  - 优先度与难度颜色映射均与 Excel 填充色一致，包括 E 无填充色。
  - 优先度、自然难度和申请阶段排序的文档样例正确；表格为 11 列，两个置底条件的恢复规则已写明。
  - 8 张参考图保留，Phase 1–6 无已完成标记，目录内未创建 `package.json` 或 `.venv`。
- 以上为文档和数据一致性校验，不代表应用功能已经实现或应用测试已通过。
- 未执行应用功能测试、TypeScript 检查或 npm 构建：原因是尚未开始开发，并非这些检查已通过。

### 2026-10-25 — Agent 规则（Step 0.6）

#### 变更文件

- `AGENT_LIMITS.md`：新增最大子 agent 层级 3、Sol 委派链强制 Luna Max、层级传递、调用前检查与失败时禁止降级的规则。
- `AGENT.md`：新增上下文快满优先保存 `STATE.md`、新上下文先读 `pre-plan.md`／`STATE.md`、实际步骤记录和续接格式。
- `AGENTS.md`：新增 OpenCode 自动识别的项目规则入口，保留核心约束并要求实际读取另外两份文件。
- `STATE.md`：更新当前断点、已确认约束、执行范围和续接信息；应用开发仍未开始。

#### 验证记录

- 已查阅 OpenCode V2 的 Instructions、Agents 和 Compaction 文档，确认自动发现文件名为 `AGENTS.md`，子 agent 可使用 `provider/model#variant` 选择模型。
- 已查询当前 OpenCode 模型目录，确认 `openai/gpt-6.1-sol` 可用，且 `openai/gpt-6-luna` 支持 `max` 变体。
- 规则文件与引用的一致性检查：已通过。使用 `uv` 的 Python 3.12 标准库内联检查引用文件存在、启动读取顺序、优先存档、3 层限制、强制模型与失败时禁止降级、当前 Step 0.6 和开发未启动状态，全部通过。
- 新增 `AGENTS.md` 已被当前 OpenCode 会话作为项目指令实际加载；也已实际读取 `AGENT.md` 与 `AGENT_LIMITS.md`，不只建立未读取的文档链接。
- 未发起实际子 agent，未验证运行时硬性拦截，未修改全局 OpenCode 配置、插件或隐藏维护 agent 模型。

#### 当时续接断点（历史，已被用户启动授权取代）

- 当前 Phase / Step：Phase 0 / Step 0.6，规则文档已建立，仍等待用户确认启动开发。
- 应用源码、依赖和构建：均未创建；Phase 1–6 保持未开始。
- 活跃子 agent／后台任务：无；当前主 agent 为 GPT-6.1 Sol，第 0 层。
- 下次优先读取（文档合并后路径）：`PLAN.md`、`STATE.md`，然后读取 `AGENT.md`、`AGENT_LIMITS.md`；OpenCode 入口为 `AGENTS.md`。
- 下一步第一个动作：核对最新用户指令是否已授权启动开发；未授权则保持暂停，授权后再执行 Step 1.1。

### 2026-10-25 — 正式开发与第一版交付（Phase 1–6）

#### 授权与变更

- 用户已明确表示「正式开始开发工作」，规划顶部与当前授权状态已同步更新，不再停留在开发前。
- 新增 `package.json`、`package-lock.json`、Vite／TypeScript／Playwright 配置、`index.html`、`.gitignore`、本地图标。
- `src/types.ts`、`src/data/`：稳定 ID、Excel 20 条种子、只读指标及完整状态配置。
- `src/lib/`、`src/hooks/`：排序、阶段、日历、金额、备份校验、异常存档及跨页写入保护。
- `src/components/`、`App.tsx`、`styles.css`：完整表格、编辑、金额、总览、汇总、日历、全局任务及响应式界面。
- `src/lib/domain.test.ts`、`e2e/application.spec.ts`：27 项业务测试及 22 项真实浏览器用例。
- `scripts/verify-excel.py`、`scripts/smoke-preview.mjs`：离线 Excel 核对和生产预览／重开浏览器验证。
- `README.md`、`ACCEPTANCE.md`：运行、备份、目录及 23 条验收记录。
- 原有 `programs.xlsx`、`examples/`、`opencode2.ps1` 及 agent 规则均保留，未覆盖用户素材。

#### 最终验证结果

- `npm install`：成功，审计 0 漏洞。
- `npm run build`：TypeScript 检查及 Vite 生产构建通过（JS 约 263 kB，gzip 约 83 kB）。
- `npm test`：27 / 27 通过。
- `npm run test:e2e`：22 / 22 通过，含所有环节状态、金额、备份、损坏存档、跨页冲突、写入失败、键盘和 4 种视口。
- `npm run test:preview`：通过；生产构建可用，独立浏览器完全关闭／重开后状态、全局任务和排序保留。首次辅助脚本未剥离 ANSI 导致启动检测超时，修正后已重跑通过，并非应用功能故障。
- `uv run --no-project --no-config --offline --python 3.12 python scripts/verify-excel.py`：20 条全部元数据与指标配色一致。
- 已查看 `test-results/desktop.png`、`test-results/mobile.png`；测试数据只存在于隔离的浏览器测试环境，不写入用户日常浏览器。

#### 当前续接断点

- Phase 0–6 均完成，当前没有未完成的开发步骤或已知功能阻塞。
- 下次优先读取 `PLAN.md` 与本文件，再读 `AGENT.md`、`AGENT_LIMITS.md`，按用户反馈核查对应源码和测试，不要重新初始化项目。
- 当前无活跃子 agent，主 agent 为 GPT-6.1 Sol，第 0 层；未启动任何子 agent。后台服务状态另见本文件最新运行记录。
- 不默认扩展功能；后续按新需求或实际问题修订，同时维护验证记录。
- 验证边界：官网链接未联网核验；未测试 Safari／Firefox 或实体移动设备，移动端是 Edge 视口测试；Markdown agent 约束非引擎硬拦截。

### 历史运行记录 — 本地试用服务（现已停止）

- 已启动后台 `npm run dev`，仅绑定 `127.0.0.1:5173`，供用户立即试用；已用 HTTP 请求确认返回 200 和应用入口。
- OpenCode 后台 shell 标识：`sh_16ee7558a001uLLY1W7TtEYlOc`。这是开发预览服务，不是子 agent；当前无活跃子 agent 或未收回的测试任务。
- 前述生产预览冒烟服务已自行停止，独立临时浏览器 profile 已清理；不使用或修改用户日常浏览器 profile。
- 如会话结束后服务未继续运行，按 `README.md` 在项目根目录重新执行 `npm run dev`，继续使用同一地址以读取相同 localStorage。

### 最新运行记录 — 处理用户的 5173 端口占用

- 用户自行执行 `npm run dev` 报 `Port 5173 is already in use`，原因是上述 agent 后台预览仍在运行，并非应用安装或代码错误。
- 已核实监听进程 PID 40348 的完整命令行属于本项目 `node_modules/.../vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort`，仅停止该已确认的旧预览进程，未结束其他 Node.js 程序。
- 对应后台 shell `sh_16ee7558a001uLLY1W7TtEYlOc` 已退出；再次查询确认 5173 无监听。未重新启动后台服务，以便用户在自己的终端控制运行。
- `README.md` 补充端口占用和 npm `home` 警告说明；未修改全局 npm 配置、应用源码、端口或用户浏览器数据。
- 本轮未重跑功能测试或构建：没有修改应用实现；实际验证为进程归属核实、定向停止和端口释放检查。
- 当前无活跃子 agent 或 agent 后台预览。下一步是用户重新执行 `npm run dev` 并访问同一地址 http://127.0.0.1:5173。

### 2026-10-25 — 第 21、22 个专业扩充交付（Phase 7）

#### 变更与兼容

- `pre-plan.md`：当前专业总数、默认序号、清单、链接来源、配色、排序样例和验收统一为 22；增加旧 20 → 22 的严格兼容要求。
- `src/data/programs.ts`：追加爱丁堡大学（UoE爱丁堡）人工智能理学硕士／Artificial Intelligence MSc（21）和计算机科学理学硕士／Computer Science MSc（22）。两者 E、C0匹配+，沿用 E 无填充和 C0 `#92D050`。
- `src/lib/domain.ts`：保留存储键与 schemaVersion 1，校验后按稳定 ID 规范化完整旧 20 条为 22；旧环节、金额、全局任务及偏好不变，仅补空白新条目。完整当前 22 条不重置；残缺／混入新 ID 的旧集合拒绝。
- `src/App.tsx`、`src/components/ProgramTable.tsx`：导入／清空提示使用实际数量，说明新链接来源。所有现有统计按专业数组自动更新为 22 条／8 所学校。
- 单元、浏览器和生产预览测试、Excel 脚本均已更新；`README.md` 说明刷新升级与旧备份替换语义；`ACCEPTANCE.md` 更新为当前 25 条验收。

#### 实际验证

- `npm run build`：通过（含 TypeScript），JS 约 263.5 kB／gzip 83.2 kB。
- `npm test`：40 / 40 通过，包含 13 项新增专业／迁移相关用例。
- `npm run test:e2e`：26 / 26 通过，新增 4 项真实浏览器场景：新专业名称配色／链接／编辑／日历、旧 localStorage 保留并首次保存写回、旧 JSON 兼容与 21 条拒绝、隐藏新专业的全量备份及金额恢复。
- `uv run --no-project --no-config --offline --python 3.12 python -X utf8 scripts/verify-excel.py`：22 条元数据、原始序号、链接及全部指标填充色一致，新链接与 Excel G 列一致。
- `npm run test:preview`：通过，生产构建渲染 22 条，完全关闭／重开隔离浏览器 profile 后进度、全局任务及排序恢复。
- 原始 Excel、参考图和用户浏览器数据未被修改；原 1–20 的专业元数据逐条核对未变。

#### 当前续接与运行状态

- Phase 7 已完成，无待验证步骤或已知功能阻塞。用户先保存编辑后刷新原地址即可；不清空、不换地址或存储键、不重新安装依赖。
- 运行浏览器测试前已发现用户的 127.0.0.1:5173 服务（PID 19780），测试复用服务但使用独立浏览器上下文；未停止／重启该用户进程。
- 生产冒烟的临时 4173 服务与临时浏览器 profile 由脚本自行回收；无活跃子 agent，agent 未留下新的常驻预览服务。
- 下次仍优先读取 `PLAN.md` 与 `STATE.md`，再读取 agent 规则及相关源码，按实际反馈修订，不重新初始化应用。

### 2026-10-25 — Windows 一键启动交付（Phase 8）

#### 变更文件

- `启动留学申请网站.cmd`：资源管理器双击入口，按自身路径定位项目，检查 Node.js，启动器失败时保留窗口提示；不需要 PowerShell 执行策略或管理员权限。
- `scripts/start-site.mjs`：固定 127.0.0.1:5173；识别本应用并复用，其他端口服务不打开、不结束；缺依赖时执行项目 npm install；冷启动直启 Vite，就绪后通过 Windows 默认浏览器打开。新启动时保留日志窗口，支持 Ctrl+C 停止自己创建的服务。
- `scripts/start-site.test.mjs`、`package.json`：增加 `npm run test:launcher`，不增加第三方依赖。
- `scripts/verify-excel.py`：链接提取限定为专业清单章节，避免新增的本地启动 URL 被误算为专业官网链接。
- `pre-plan.md`、`README.md`、`ACCEPTANCE.md`：补充双击启动、浏览器／同源提示、失败保护与第 26 项验收。

#### 实际验证与边界

- `npm run test:launcher`：13 / 13 通过；含匹配／无关网站、重定向拒绝、旧服务复用、依赖失败、就绪顺序、启动失败／超时及浏览器失败回退。
- 隔离端口、独立临时缓存目录（含空格和中文）中的真实 Vite 服务启动通过，HTTP 就绪后才触发浏览器回调，结束后服务和临时目录自行回收。
- 已实际运行中文文件名 CMD 的 `--no-browser` 分支和默认分支，均识别用户已有服务并正常返回；默认分支的 Windows 浏览器打开命令成功，未重复创建 5173 服务。
- `npm test`：40 / 40 通过；`npm run build`：类型检查和生产构建通过。
- 从项目外的批准临时目录调用中文 CMD 也可正确定位并复用网站；最终检查 5173 仍为用户原进程 PID 19780，未遗留 4173 服务。
- 修改链接提取范围后，已重跑 `scripts/verify-excel.py`，22 条元数据、链接与配色复核通过。
- 首次联网 npm install 未在已安装依赖的环境中重复执行；安装失败分支为模拟测试。默认浏览器未做自动化点击或写入测试数据。
- 本轮未修改应用界面或申请数据；26 项应用浏览器用例及生产持久化测试沿用 Phase 7 的已通过记录，不冒称本轮重新执行。
- 当前无活跃子 agent；保留用户原有 5173 服务，未留下额外的常驻测试服务。

### 2026-10-25 — Phase 9 / Step 9.5 最终交付

#### 实际变更

- 规划／文档：新增 `PLAN.md`，同步 `pre-plan.md`、`STATE.md`、`README.md`、`ACCEPTANCE.md`，验收现为 33 项。
- 类型／状态／逻辑：`src/types.ts`、`src/data/stages.ts`、`src/lib/domain.ts`、`src/hooks/useApplicationData.ts`；新增 `src/lib/auth.ts`。保留 schemaVersion 1 与原存储键；凭据独立，不涉及后端或依赖变化。
- UI：`src/App.tsx`、`src/components/ProgramTable.tsx`、`ProgressEditor.tsx`、`Dashboard.tsx`、`src/styles.css`；新增 `ModeSelector.tsx`、`OfferView.tsx`。直接引用原 `bg.jpg`，未修改用户素材或私人 JSON。
- 验证：修订 `src/lib/domain.test.ts`、`e2e/application.spec.ts`、`scripts/smoke-preview.mjs`；新增 `src/lib/features.test.ts`、`e2e/helpers.ts`、`e2e/features.spec.ts`。应用无硬编码默认密码，测试密码仅存在于测试代码。

#### 最终实际结果

- `npm run build`：类型检查及生产构建通过，JS 约 275.6 kB／gzip 86.7 kB，背景资源约 390.4 kB。
- `npm test`：72/72 通过；`npm run test:e2e`：36/36 通过；`npm run test:launcher`：13/13 通过。
- `npm run test:preview`：真实关闭／重开独立浏览器 profile 后，密码、进度、全局任务、排序、置顶、时间恢复；再次要求模式选择，生产图片请求成功。
- `uv run --no-project --no-config --offline --python 3.12 python -X utf8 scripts/verify-excel.py`：22 条元数据、指标填充色及对应链接全部一致。
- 已查看模式选择、大字、320px 自定义截图；新版桌面／390px 截图已生成。未接触用户日常浏览器存档，不清空／改写手动 JSON，不启停用户自管进程。
- 无未通过或待验证步骤，无活跃子 agent，无新增常驻后台服务。测试自动启动的 Vite／生产预览均由测试回收；最终端口查询未发现 5173／4173 监听。

#### 用户操作与续接

- 用户双击 CMD 或在原地址打开网站，先选模式；管理员首次自行设置密码，无需用户名或任何服务端配置。
- 手动置顶：管理员选「自定义」，专业名称下点「置顶」，上方列表上移／下移。详细模式只读；大字仅显示当前 Offer 名称与时间。
- 密码仅本地防误操作锁，不是服务器认证；不同浏览器／电脑不同源存档，需 JSON 手动迁移。忘记密码只删除 `flamescion.admin.v1`，不可清空站点数据，详见 README。
- 下次仍依序读取 PLAN、STATE、AGENT、AGENT_LIMITS；Phase 9 已完成，按用户反馈继续，不重新初始化。当前无新开发请求或等待确认事项。

## 7. 下一步与记录维护

### 2026-10-25 — Phase 10 / 最终交付与用户接手

- 当前授权范围内的代码开发／隔离测试已完成，未部署／写入真实 Netlify。用户无需提供秘密给 agent；请在自己的终端与 Netlify 账户操作。
- 实现文件：`server/{handler,repository}.ts`、`netlify/functions/planner.ts`、`netlify.toml`、`src/lib/cloud.ts`、`src/hooks/useCloudData.ts`、`CloudModeSelector.tsx`、`CloudTools.tsx`，以及 App／ModeSelector／ProgressEditor／OfferView／styles／Vite／类型检查更新。
- 验证文件：server 后端测试、测试 MemoryRepository／plugin、cloud.test.ts、e2e-cloud 及独立 Playwright 配置、cloud-build／cloud-proxy 辅助脚本。Node／Netlify SDK／esbuild 及依赖锁已更新，安装审计 0 漏洞。
- 用户操作：先导出本地申请 JSON；本机运行 `npm run cloud:setup-token` 并把值设为 Netlify Production 的 Functions 环境变量 CLOUD_SETUP_TOKEN；通过 Git 构建或 CLI 部署完整项目；重启原 Vite，在原浏览器的离线管理员中点「迁移到云端」。原密码与全部数据保留，成功后本机和公网同库。不能仅拖 dist。
- 最终实际验证：`npm run build` 通过（JS 约 290.6 kB／gzip 90.7 kB）；`npm test` 90/90；`test:e2e` 36/36；`test:cloud` 7/7；`test:launcher` 13/13；`test:cloud-build`、`test:cloud-proxy`、`test:preview` 全通过；Excel 22 条元数据／配色／链接核对通过。已查看 cloud-test-results/offer-cloud-mobile.png，320px 无页面横溢。
- 早期失败已记录并修正：首次类型／Vite 导入错误、测试固定时钟不一致、两套浏览器产物目录相互清理，以及代理辅助脚本 Node undici 关闭断言；最终均重跑通过。当前 Vite 提示未来 native config loader 的扩展名兼容警告，不影响现有 Vite 8 构建；未修改全局配置。
- 文档：CLOUD_DEPLOY.md 包含完整手动步骤、Netlify 路径、环境变量、原密码迁移、已有云库导入、公网读取范围、计费边界及故障说明；README、PLAN、pre-plan、ACCEPTANCE 和本断点同步。
- 安全／数据边界：详细只读无密码意味着备注金额公开，迁移需勾选确认；云端凭据仅服务端，申请 JSON 无密码。没有读取／改写根目录私人 JSON，没有删除旧 localStorage，没有向真实站点写测试数据，没有生成真实秘密。没有子 agent 或新增常驻预览。
- 未完成的仅为外部手动部署／真实迁移与线上账户核验，不把隔离内存测试等同于已验证真实 Netlify 账户。下次依序先读 PLAN、STATE、AGENT、AGENT_LIMITS，再按用户部署反馈排查，不重新初始化现有云库。

### 2026-10-25 — Phase 11 / Step 11.5 最终交付

- 两项用户需求均已实现：详细模式独立密码与只读权限分离，大字显示独立录取日期。管理员／查看密码不能相同，管理员验证管理密码设置／重设查看密码，两个角色的会话／改密相互独立。
- 主要变更：server/handler.ts、src/lib/{auth,domain,cloud}.ts、types、useCloudData、App、ModeSelector、CloudModeSelector、CloudTools、ProgressEditor、ProgramTable、OfferView；新增 ViewerPassword.tsx。迁移可携带已设置的本地查看凭据，JSON 仍不包含任何密码。
- 验证变更：后端角色／日期测试、本地 helpers 与 features、云端浏览器及日期兼容单测；Vite watcher 忽略测试产物目录。首次浏览器全部通过，仅出现 Windows watcher EBUSY 警告，已用忽略规则处理；未隐藏失败或降低安全断言。
- 最终实际结果：build／类型检查通过，JS 约 295.9 kB／gzip 91.7 kB；99/99 单测、38/38 本地浏览器、8/8 云端浏览器、13/13 启动器通过；cloud-build、cloud-proxy、preview 与 22 条 Excel 核对通过。已查看 320px 云端 Offer 截图，录取日期 2026-10-21 正常显示（仅隔离测试样例）。
- 新增字段兼容旧库，不清除原数据或原管理密码；未设置查看密码时详细信息保持锁定。日期默认未知，不根据计划日期、保存时间或今天生成录取日期。
- README、CLOUD_DEPLOY、PLAN、pre-plan、ACCEPTANCE 已同步。用户操作：重新部署完整前后端，管理员「设置查看密码」；编辑录取状态 Offer 的「录取日期」。无新环境变量，不需要重建／清空云库；未上线者继续按原部署指引操作。
- 未部署真实 Netlify、未生成真实秘密、未读取／修改私人 JSON 或日常浏览器存档；无子 agent／新增常驻服务。真实部署与真实数据核验仍待用户，不能把隔离测试视为已上线。

**当前下一步：Phase13代码及隔离验收完成，用户自行运行npm run dev:accounts在5175试用，按ACCOUNT_MAINTENANCE手动选择本机密码。真实Kiana绑定／test复制及初始账号密码尚未执行；不自动提交／推送／main合并／部署或迁移生产。1.1.0公网已只读核验保持不变。**

维护本文件时必须：

1. 只勾选已经实际完成的步骤，记录当前 Phase 与具体 Step；未实际执行的验证不得标为通过。
2. 每次阶段推进记录日期、变更文件、验证命令／结果、已知问题和下一步骤；有部分完成或阻塞时如实说明。
3. 需求有变化时同步修改 `PLAN.md` 与这里的已确认决策，避免实现依据不一致；新歧义先确认，不擅自扩展功能。
4. 不因切换排序或调整界面而更改专业 ID；不删除或覆盖用户已有素材及其他工作。
