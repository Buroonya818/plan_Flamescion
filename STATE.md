# 当前进度与续接断点

更新时间：2026-12-10。

## 当前 Phase43 / 2.8.0（已上线，公网只读核验通过）

- 导图关联线改为平滑贝塞尔插值，拖哪段就调整哪段，可连续调多处。兼容旧 bend 及颜色，保留触屏、键盘、取消、恢复和显式保存。等待新建默认报名进度；不改已有起点。录取跟进可完成／恢复并从同一待办来源同步至总览与日历；保留记录、主状态、日期和访问投影。
- 两种注册必填三个不同的安保问题（示例或自定义）。旧账号含平台账号须先登记；体验访客不代设。限时挑战加来源／账号限速，答案独立加盐派生；找回验证任一题后原子轮换凭据和会话。多账号登录／档案管理使用同一凭据，查看密码仍独立。旧登录与查看密码相同的特例还需验证原档案管理员密码并选择不同的新登录密码。申请数据、查看保护、离线／单档入口不重建。按钮按前两列／第三列对齐。
- package／lock、2.8.0 历史、五语、双手册、README／CHANGELOG 与维护文档已同步。新增 rankingCurve、AccountRecovery、securityQuestions、server/recovery 及 2.8.0 定向回归；保留 2.7.1 历史和已有维护差异，无新依赖。
- 实测：既有账号 54/54；专项两处拖线／320px 真触摸／默认起点／跟进往返，直接与激活注册、全自定义、旧账号门禁及找回、五语对齐均过，实看德语 320px。首轮找回下拉的隐式 label 导致精确查询超时，增加显式可访问名称后找回和激活注册 2/2 复验通过。
- pwsh-f65333aaabb74577：npm run test:release（2 workers）通过，50 文件 418/418 单测、类型／构建／两 Function 隔离及 8 本地＋4 账号关键浏览器全部通过。npm run test:accounts-preview 的隔离服务和浏览器重启通过：找回后的密码仍可登录和管理，旧会话失效，档案、独立查看设置及激活码次数正确。
- 最后一处编辑边界只在首次新增跟进时默认等待中。pwsh-029c5c10e327400b 最终构建／类型、Function、2 项跟进浏览器（含主状态为空保持、反勾选无变化不写档）及 2 项五语账号引导、diff-check 均通过。Vite 保留既有体积提示；临时文档 watcher EBUSY 提示未影响结果。
- 用户已补充授权：更新两本说明书与 README，有新技术才增加徽章；验收后直接正常推 main 上线。已 fetch 核实原 GitHub 仓库 test／本机 main／origin/main 起点同为 fd6346b，main 工作树干净，包与锁文件仅版本变化，无新技术栈。仅纳入 2.8.0，不推 test、不夹带旧维护差异／用户素材，不更改生产账号、数据或站点设置。
- 已复核双手册共享的曲线、等待与跟进段落；把密保说明细化为登记→获取问题→重设→重新登录的实际操作，管理手册另写旧查看／登录密码冲突的处理；同步五语、README、正式版本状态与匿名核验脚本。已用 Netlify getSite 确认原站 b4ce07ff-8563-4765-8e88-077edea2cff1、原 GitHub 仓库、main/allowed=[main]，生产基线 6b0949f518a7a617f5585034 / 6e8eebf 为 production/ready。正式版发布门禁 pwsh-3c33844a1c714771 成功：418/418 单测、类型／构建、两 Function 与静态隔离、8＋4 关键浏览器，另两项管理员手册／五语正式版本浏览器均过。最终入口 index-DvO-aXgK.js／index-CnX-iISO.css；双手册 InformationDialogs-BXU12Zso.js。已逐项核对 58 个路径，仅纳入本轮文档段落，保留无关差异和用户原件。应用 11906571b047bcb37c3cbdc7676cb2aa6c4f9894 已从干净 main 工作树快进并正常推送 origin/main，未推 test。pwsh-656be6cca534492f 成功：原站生产部署 6b1981bb3ba661caf234d11c 于 2026-12-09T16:29:02.970Z 发布，production/ready、commit 精确匹配。公网入口、排序／知识库／双手册模块 SHA、窄屏对齐和 2.8.0 公开手册、账号和接口方法保护通过；独立匿名浏览器也看到中文 v2.8.0 公告。未登录或写入生产账号。无后台、无子 agent、无待验收项。本轮仅以 [skip netlify] 同步发布记录，不重新发布应用；其它维护差异及素材保持。

## Phase42 / 2.7.1（已上线，公网只读核验通过）

- 已完成可自由调走向／七色的导图关联、去组合计数、独立简明说明、普通滚轮浏览和 Ctrl＋滚轮缩放、浅薄荷「已拿不去」与深浅灰标记、绿色保存弹窗和仅脏草稿可保存。旧边与私有备份兼容，实际申请和业务时间不变。说明可在队列列表及编辑器中打开。
- 总览六卡三列两行；材料／网申看未完成、网推共用推荐人看板、真实 Offer 按获得先后、未出结果按等待长短、待办共用日历；无计时也列入，不猜时间。网申全递交后绿色流动，尊重减少动态；非空才祝贺全完成。保留最终专业大卡与其它项目的保护。五语、双手册、README 与历史同步，无新增依赖。
- 初测发现分组内外同排高度差、触摸 SVG 被浏览器平移取消及轻点换色的问题，已修正并用 Edge 320px 触摸模拟和桌面实测。pwsh-08668dad1cae4c64 定向 8/8 通过（五语、保存失败重试、限制及解锁后仍只读、无起点与全完成等）。实看桌面／窄屏。最终发布门禁 pwsh-f8d250934f2246c4：类型／构建、48 文件 400 单测、两项 Function／静态隔离、8 本地＋3 隔离账号浏览器全过。
- 49 个精确发布路径及本轮文档块；应用 6e8eebf7b2c01117363046063619eeb916a794a6 已从干净 main 工作树直接正常推送。原站 Netlify 6b0949f518a7a617f5585034 对应该提交，2026-11-27T09:14:50.147Z production/ready，main/allowed=[main]。pwsh-8c4909313af3468d 已收成功：verify-live --match-dist 验入口 index-DYFgW9k4.js / index-C0S_oaVP.css、知识库、RankingStudio-J5072qKM.js / RankingStudio-4LRZpePn.css 与本地构建一致；匿名账号保护、五语动向、320px 公开手册及版本正确。独立浏览器也看到 v2.7.1「可调关联线与申请总览详情」。未登录或写入生产档案。
- 无后台／子 agent，无待验收项。仅同步本轮文档发布记录，不重发应用、不推 test。原维护差异、独立审查与用户素材保持。

## Phase41 / 2.6.5（已上线，公网只读核验通过）

- 模拟排序默认浏览，显式编辑直接拖动，无长按；完整带标记／校徽的浮卡、组合整体移动、列表／金字塔实时占位让位、导图落点及循环保护。支持键盘、触屏、Esc 取消、减少动态和显式保存。排序区原生全屏或页面全屏，按钮／定点滚轮 50%–200%，可复位，不改变存档。
- 导图右键删除／关联、同父 2～n 框 Shift 多选合并与分裂、手机替代入口和键盘菜单。各专业保持横排、独立身份／徽标／标记与关系；子分支归最左专业，分裂保留。删除／整组拖回抽屉需确认，不删申请。组合与无向关联是队列可选字段，沿用服务端严格校验、并发与只读隔离，旧备份兼容。双手册、README、五语及版本历史同步，无新增依赖。
- 首轮新浏览器发现有关联的队列重载时 SVG 父元素 ref 尚未挂载，已定位并改用 SVG 自身定位；缩放后首卡部分滚出视口的测试改先定位可见卡。复验通过，实际对照截图改进虚线行间走向，核对左侧分支接点和组合横排。
- 发布门禁 pwsh-45f62e29c7674f1c：类型／构建、47 文件 395 单测、Function 与静态隔离、8 本地＋3 隔离账号浏览器全过；另外 4 条全屏、触屏、五语、取消与缩放定向通过。最后整组放回抽屉统一确认后，最终构建、Function 与对应浏览器 pwsh-9adb20261e6a404e 再次通过。
- 34 项精确暂存，应用 699cb4a2fd85062db47f7dd7aca84456818b40be 已从干净 main 工作树直接推送。原站 Netlify 6b0842da0d4baecb8f5faa58，2026-11-26T14:32:15.031Z production/ready、commit 正确、main/allowed=[main]。pwsh-5e3346ca0a1a4c4f 已收：verify-live --match-dist 通过，入口 index-CKNP3ber.js / index-Bjs6KZr9.css、知识库及排序模块 RankingStudio-Bj9G__O0.js / RankingStudio-D2W5uM1-.css 与最终构建一致；匿名权限、动向、320px 版本与公开手册正确，独立浏览器看到 v2.6.5。没有生产登录或档案写入。
- 无活动后台／子 agent，无待验收项。此后只同步发布记录，不重发应用。原远程 test、用户原件及先前未提交的维护差异保持。

## Phase40 / 2.6.4（已上线，公网只读核验通过）

- 已先设计再实现：等待工具栏「庆祝」右侧的个人模拟排序，支持多队列命名／改名／二次确认删除、共享顺序的列表与金字塔、独立多层分支／并列导图、四标记和可用校徽。桌面长按拖入和换位，手机可收起抽屉，点选、移动和设关系均不依赖拖放。
- 排名独立于真实业务时间、录取与等待／最终顺序，保存在管理档案和备份，严格校验旧档、成员与树，不进入只读或解锁分享。等待编辑无摇晃，指定文案及闲置译文已去掉，刷新成功改可关闭的限时提示。双手册、五语、README 及版本记录已同步，无新增依赖。
- 首轮浏览器发现选择器的隐式标签包含候选项、德语断言混入院校原文；补显式可访问名称，将界面文案与明确保留原文的字段分开验，3 条新浏览器复验通过。已实看桌面和 320px 分支／标记／校徽截图。
- 最终发布门禁 pwsh-fced3ae6ec5342dd：类型、构建、46 文件 391 单测、Function 和静态隔离、7 本地＋3 隔离账号浏览器通过；最终 320px 真触控及五语另 2 条通过，语法／diff-check 通过。
- 应用 a7389c0a13aed92e7a223b3450b689c3a1205909 从干净 main 工作树快进并正常推送，42 个精确暂存文件。原站 Netlify 6b08368a2a25ccca0cff5727，2026-11-26T13:39:40.596Z production/ready、commit 匹配、main/allowed=[main]。pwsh-dd3aeabe135148d9 已收：匿名 verify-live --match-dist 通过，入口／知识库／排序 JS 和 CSS 与构建逐字节一致，320px 公开手册、五语动向、账号保护正确；独立浏览器看见中文 v2.6.4 更新弹窗。无生产登录或业务写入。
- 无后台／子 agent、无待验收项。发布记录仅文档收尾，不重新发布应用。未推 test，原有未提交的维护差异、审查与用户素材均保留。

## Phase39 / 2.6.3（已上线，公网只读核验通过）

- 已实现知识库多地区并集与跨地区最多 5 校对比。搜索、排序、翻页独立于所选名单；原五榜和适用的全美榜保留并列、区间、NA，不借用关联院校排名。不写入存档或账号，资料编辑仍单选所属地区。
- 两本网页说明书、五语、README 和版本记录已同步，保留 2.6.2 历史，无新依赖。构建／类型、45 文件 384 单测、Function／静态隔离和 6 条本地＋3 条账号发布浏览器均通过；另实测五语 320px、键盘／触控、原单选与关联排名。旧尺寸用例改为等入场动画结束，等待用例在挂载前固定日期；原断言未弱化，两项均复验通过。
- 应用 `897d77d10b502a586202066887c04fbbbae9cbf2` 已从干净 main 工作树快进并正常推送 `origin/main`。33 个本轮文件、文档分段与 diff-check 通过；未推 test，原维护工作与素材未夹带。
- `pwsh-735033b075344e89` 已收成功：原站 Netlify 部署 `6b06a661d5c50ed21bd9bc2c`，对应上述应用，`2026-11-25T09:12:20.091Z` 发布，production/ready。匿名 `verify-live --match-dist` 通过：入口及知识库代码与构建逐字节一致，账号访问保护、动向、320px 版本与公开说明书正确，无生产登录、写请求或第三方请求。
- 无待验收项、活跃后台或子 agent。只同步本轮发布结果，不重发应用或更改原站设置。

## Phase38 / 2.6.2（已上线，公网只读核验通过）

- 已按顺序恢复规则，核实本机 `test`、本机 `main` 与 `origin/main` 起点 `5942379`，`origin/test` 保持旧版。既有未提交 PLAN／STATE／ACCEPTANCE、两个维护文档及原素材保留，暂存时只选本轮改动。
- ProgramTable、WaitingPanel、AdvancedAdmin 与样式已实现点击标签去笔、三组下拉复选、恢复等待计时并保留适用校徽、配置页签更名和并排等高；日历面试信息不变。双手册、README、五语与 2.6.1 历史同步。
- 构建及类型通过；首轮未改动的 27,063 城市核对在原 5 秒阈值超时（5016ms），2 worker 按原阈值全套复验 **381/381** 过。Function 打包／静态隔离、6 个本地＋3 个账号发布流程通过；五语配置／推荐人另有定向复验，实看桌面等高和 320px 下拉、计时。未重复构建相同产物。
- 应用 `0b1077c4fc95c22f4898a26aa3d4f0e52f37271f` 已从干净 main 工作树快进并正常推送 `origin/main`，未推 `test`。39 项精确索引、文档段落隔离及 diff-check 通过；无关工作保留。
- 发布核验 `sh_1f7be2d280016MRqNVkbKIjtBY` 已收成功：原站 Netlify **`6affef1a5323c121579b862a`** 匹配该应用，`2026-11-20T06:56:46.868Z` 发布，production/ready，main/allowed=[main]。`verify-live --match-dist` 通过（入口 JS/CSS、匿名接口保护、五语动向、英语回退及 320px 版本／说明书）；未登录、写生产数据或改站点。无子 agent、无功能／发布阻塞；只同步本轮文档结果，不重发应用。

## Phase37 / 2.6.1（已发布，公网只读核验通过）

- 用户本轮授权开发、两本说明书／README、精简验证与 main 公网发布。已读四份规则并查源码。初始 test/main 同为 `f1a6f8b`，原有未提交 2.6.0 收尾、独立审查和原素材保留，不混入。未启动后台或子 agent。
- 各项应用首版已落盘：系统语言／按钮、动向语言／红点、地图账号隔离、表格标签和多选、两级录取和敏感投影、日历／等待（面试颜色＋手动只读刷新）、推荐人全提交祝贺、费用币种与手动结算。首轮类型检查与 6 文件 92 单测通过（版本／词典收尾前）。
- 五语、两本网页说明书、2.6.1 元数据、README／CHANGELOG／云部署说明已更新并保留 2.6.0 历史。删除舞台 smoke 与专用浏览器用例，保留双手册与历史作者；新增 `test:release` 精简门禁及公网只读抽查。
- 已补兼容／权限单测与 320px 登录、同浏览器地图账号／分享、动向语言投稿审核红点、标签与筛选、录取日历与刷新、全提交和币种浏览器。首轮精简门禁 `sh_1f71d94ca001Q2uUnHD3LGoM4c` 构建/类型通过，381单测377过、4未过；尚未跑到打包及浏览器。查明是旧公开动向白名单未计语言、旧自定义录取主状态断言、费用时间对比用非规范初始化数据、以及原固定日期测试在重启时切到真实时钟造成合法会话过期，均已修正对应断言／夹具，不改安全规则。下一步复验。本轮无子 agent。
- 4项失败单测按名复验已过；首轮构建的 Function打包/原子写和静态隔离亦通过。首轮浏览器 `sh_1f71fc022001M8QSPTJNjOyKKb` 本地5/6过（筛选、手册、版本、面试刷新、手机标签/结算）；首次语言测试错继承测试浏览器的简中偏好，已显式新档并核验 `navigator.language`。另给面试日期徽章和校徽分配独立空间，补320px实测；需复验这两条和5条账号浏览器，再做最终构建。
- 本地定向 `sh_1f7215df5001sRRVFd8t7ho5rl` 2/2 过，含三种系统语言与保存偏好、320px面试日期/校徽独立位置；实看截图后进一步减小徽章留位并把移动操作栏改成两列，需最终复验。账号首轮实际 `sh_1f72241cb001Ec5goNy6OaCU0L` 3/5过（地图、投稿审批/简繁/红点、登录五语）。另外2条是测试断言：PUT/GET信封字段本就不同、语言名按原文显示不应按中文漏译计；已针对修正，保留数据与权限验证。目前后台无，待复验。`verify-live.mjs`语法已通过。main 计划按用户要求直接正常推送，不重写分支、不改 Netlify/Blobs 配置。
- 完整精简门禁 `sh_1f724e958001Ulumrmb25R88ih` 已收成功：构建／类型、45文件381单测、两Function打包安全边界、6本地＋5多账号浏览器全通过。实看320px登录／等待截图，最后仅微调窄屏德文换行和排列控件列宽；仅重做构建与两个受影响浏览器检查。旧舞台、全图片网络核对等不再跑。
- 窄屏CSS最终复验均已过：构建与Function `sh_1f729271a001JDJQFHwu13JNbC`、面试等待 `sh_1f729273a001QJmoKUQfIGLofS`、登录五语 `sh_1f7292743001teJT2BTlJg2xQ5`；最终入口 `index-BvYR-Eky.js`／`index-H8FLOuOv.css`。无后台。提交前 `diff --cached --check` 提示改名手册测试尾行空白，已删该空行，未改断言；复查后从干净 main 工作树快进推送。不推 test、不改站点设置。
- `git fetch origin` 成功；发布前 Netlify GET 核实既有原 site `b4ce07ff-8563-4765-8e88-077edea2cff1`、main/allowed=[main]、2.6.0 `f1a6f8b`/`6af9fbf9243c385250faef3c` ready。73项精确暂存和diff-check通过，PLAN/STATE/ACCEPTANCE只取本轮块，保留独立审查、用户原件和未提交历史规划段。
- 应用 **`9010783d06490b6ad12cf269f563374b2fad732d`** 已从干净 `.netlify/release260-main` main 工作树正常快进并 `git push origin main` 成功；未推 test。
- `sh_1f72add76001RZSeMUbhDvo8PW` 已收成功：原 Netlify Production **`6affc9658a1258ed3619c08d`** 匹配应用提交，main/allowed=[main]、production/ready，`2026-11-20T04:15:53.427Z` 发布。公网 `verify-live --match-dist` 通过：入口 JS/CSS 精确匹配，账号/匿名权限、五语动向/简繁共用、英语回退、320px登录＋公开手册和版本通过；未登录生产，写请求、第三方请求和页面错误均为0。
- 无后台／子 agent、无待开工或部署阻塞。仅更新本轮验证记录，不重发应用或修改站点。原素材、独立安全审查、旧维护工作保留。

## 当前Phase36 / 2.6.0（完整隔离验收通过，待最终构建与发布）

### 最新有效摘要（覆盖下方过程记录）

- 最终全套pwsh-5259060718c24ae8已收成功：**371单测、154local＋15cloud＋29accounts＝198浏览器**，四preview／跨服务浏览器重启、221图／13国／地形静态、diff-check全通过；含任务表memo与同country预取的最后源码，未弱化任何安全断言。旧舞台19单测/14浏览器退役、新增21单测/13浏览器，计数可核。
- CURRENT_RELEASE现在accepted；README/CHANGELOG/CLOUD_DEPLOY及本记录准确标“已验收，待发布”，不是已上线。原性能5s失败保留，完成同机ABBA与点击/布局诊断，再据瀑布消除2.15s挂载等待；原5s测量已过3878ms总览/4072ms可选3D/idle0/errors0，体积约减13%不等于固定时延提速。
- 已再次fetch核HEAD＝origin/test＝origin/main＝e8ec942，Netlify listSiteDeploys仅原生产e922dbb/6aef5383303b82711a6836e7 ready，e8ec942两文档[skip netlify]未触发新deploy；没有生产登录/注册/体验/兑换或业务写入。旧独立安全审查/原素材仍未动。暂存清单只读预审134任务路径（44新增）＋PLAN/STATE仅本轮块，index原为空；明确排除docs/README、安全报告、Pets/Schools/qq/group，未实际暂存。
- **最终accepted产物已经复验成功**：pwsh-d1b72ac25fed42e9已收：build/typecheck→22文档单测→10版本/手册浏览器→preview/stage-removed重启→原首屏三次/地图单次测量→静态/Function/语法/diff全过。主index-BR50lx8m581672/gzip160493/SHA577338bfac2b1989536b55404be4a4e1b0d55b6bf6634e07a73801784b4043a0；首屏总626518/gzip176352。最终三次中位654/889/658ms，地图1798/1731ms（overview/optional3D）、idle0/errors0/档案不变。明确设备负载变化很大，不能抹去慢测/超时或用最终快值硬比历史算速度提升；带宽体积约−13%是可复核的。
- **下一步即精确提交与发布**：应用源码冻结；再最终秘密/索引审查→134任务路径＋PLAN/STATE仅本轮前缀（HEAD历史合成index，不夹带原审查）→提交/test推送→确认生产未变→独立main工作树正常快进/构建比对/推送→现站Netlify ready及匿名GET核验→文档[skip netlify]收尾与goal complete。没有提交或推送，当前无后台/无子agent；下面旧“待测”均为过程。

### 过程记录

- 用户授权九项开发、完整隔离验收后test→main→原Netlify公网；无子agent。旧安全审查独立报告与无关加固不混入；仅与本轮公开体验直接相关的notes投影缺口已修（见下），原账号／密码／申请／隐私选择／计费／素材保留。
- 已顺序读取PLAN／STATE和工作规则，核Git：主目录test，HEAD e8ec942，origin/test同提交，仅本机此工作树。已有未提交PLAN／STATE安全审查段、docs/README及安全报告，原Pets／Schools／qq.jpg／group.jpg保留，发布不得夹带。此次新规格记PLAN Phase36。
- 开发前基线实查：账号Gateway／accounts／handler、App／入口、AdvancedAdmin、等待／任务表及地图。原实现注册必填激活码、无限额／test体验端点，等待候选全量、主入口挂舞台；以下记录已实施替代行为，地图仍待重整。
- **基线已测**：旧dist、本机1440×1080、冷浏览器、CPU4倍降速3次，中位首屏887ms／知识库2412ms／旗选择2719ms，首屏692728原字节／gzip202653；pageError0。不是公网SLA。pwsh-cdfc7edafd344fd5已收集成功。
- **账号首版已落盘**：server/accounts新增固定test体验会话与登录/注销/授权/投稿保护；原管理认证不绕过，清除及撤销传入test模式会话。直接注册plan=limited（旧缺plan兼容unlimited），5校15专业由server handler validateSave及平台operator-save实际校验；同一原invite CAS扩容并消费一次，重复不再消费。新src/lib/accountCapacity、AccountUpgrade，Gateway三入口／共享test提示、限额提示与官方入口，AdvancedAdmin／导入前置提示、体验隐藏账号破坏性操作，AccountFeedback官方索码与体验只看联系；phase36词典简繁英日德接入。未动任何真实账号。
- **验证实测**：初次typecheck及新增server/accounts260的9/9通过（限额边界／导入和API绕过／平台代编／原码扩容／竞争最后一次／丢响应重试／test固定身份与管理密码／预览同源等）。初轮3个浏览器2过1失败：体验与五语320px过；直接注册流程在管理入口后立即count输入框导致异步加载前误跳过填密码，实读error-context后修成等待fill，不改超时或安全断言。Gateway另修成功注册后回登录表单状态。
- **账号复验已过**：pwsh-882909f8c70a48fe已收，typecheck＋原43/43账号单测＋新增9/9＋phase36三浏览器3/3成功；已实际看260-entry-de-320及260-experience-320截图，登录动作可读／无横向溢出。跨真实服务浏览器重启验证和全量门禁待做。
- **等待／任务徽已实现并定向验证**：waitingCandidates只取!waiting，新建仅未记录专业，编辑锁定原项目，全已有明确提示／禁新建，删除后可选。ProgramTable原始身份memo解析、桌面与手机右侧独立淡徽空间opacity.2，隐藏学校不恢复图；styles／phase36词典同步。新增release260单测2项与e2e/phase36两项，原phase29请求断言调整为“任务标志按需＋等待非校色卡无图”，不弱化隐私。首轮15/15单测＋16浏览器15过1失败（新用例写错既有label），实读WaitingPanel后更正计时起点／保存等待设置／带编号aria-label；最终两新浏览器2/2过。pwsh-ef7fbe2b29f14282、pwsh-9b7595e0c04341bd均已收。已看桌面/320任务徽截图，无遮字。
- **舞台下架及首屏减重已落盘，定向结果见下**：删除src/pets、PetCompanion两文件、public/pet-assets、舞台专属两e2e与smoke、舞台词典及mmd-parser依赖（npm uninstall成功），未动用户Pets原件。main无入口；Information拆出按需InformationDialogs，currentRelease仅承载最新公告与版本（目前仍2.5.1，2.6发布文案待写），手册credits不再引用运行时registry。旧manual-stage保留两手册测试并用“旧偏好无法恢复舞台”替换两个退役拖拽测试；新增smoke-stage-removed验证dist无模型代码/公开模型、浏览器与服务重启无入口、不改存档。package脚本改test:stage-removed，Three仍为地图保留。
- **UI性能首版**：Marquee共享IntersectionObserver在屏外／后台暂停装饰动画，不触发滚动React渲染；useCloudData相同轮询数据/策略保留引用（仍比较载荷，不因同revision忽略隐私变化）；Gateway同状态不重新挂载，文档Provider值稳定；按钮140–160ms短反馈／弹窗170ms入场、减少动态适配、去除全屏背景模糊、系统字体优先。需完整视觉/认证回归。
- **舞台/首屏定向验证已过**：pwsh-441aa7e28d534aba的typecheck/build成功，smoke业务断言成功但清理时重复等待已退出子进程导致Node13（不是应用错误）；已修smoke的stop为幂等，识别signalCode并先清server引用。复跑pwsh-08ef4e2c0165439a成功：stage-removed实dist＋浏览器与服务双重启通过，性能复测成功，manual-stage/presentation/phase28-performance合计10/10过；均已收集。旧第一次失败残留的临时浏览器目录可能仍在系统TEMP，未猜路径删除。
- **性能中间结果**：新dist主index-NJ_VUCg7、CSS-Dp_aDncY，首屏624668原字节／gzip175862，较基线分别约-9.8%／-13.2%；4倍CPU同法三次中位首屏855ms／知识库2316ms／旗2634ms，pageError0。耗时下降小、存在波动，不能宣传绝对流畅保证。地图大包1.59MB+城市1.69MB尚未优化；手册已从首屏分离，首次新版本公告仅读currentRelease。当前无后台／子agent。
- **补图调查**：新增scripts/discover-branding260.mjs，43缺图学校Commons公开查询成功，36有候选但大量不是本校logo，结果scripts/data/university-branding260-discovery.json仅未审候选，未采用任何新图。pwsh-76e9259ec7634e6a已收成功。web_search失败；web_fetch因多provider配置失败；PowerShell HTTPS EOF但Node fetch公开Commons可正常200，后续用Node采集，不伪称来源已确认。需要更精确native/quoted-logo查询并逐图授权身份核验。
- 补图第二次精确模式（--precise，文件university-branding260-precise.json，pwsh-fd9feedbf6754c2b已收）43条均0，可能查询过严，**不能当成学校没有logo**；首轮已知Khalifa等存在候选。后续应针对具体native/标题/官网品牌页核验，不复跑重复43条泛查。Node fetch仍正常，无网络阻塞。
- **地图重整首版已实现，定向验证运行中**：SailingMap默认二维总览、可选3D、可搜索院校编号列表与选中路线；SailingOverview以出发经线居中／经线接缝分段，全部目的地可见，sailingOverview纯函数。SailingOriginPicker／sailingPlaceLoader／sailingPlaceNames与sailing-ui-plugin将27063城市切成13国按需模块，保留原cityId偏好与全部别名（旧完整sailingPlaces只作维护/测试）；sailingRoutes支持schoolReferenceId轻量解析，UI不读完整排名库。
- **3D性能实现**：SailingGlobe改共享本地纹理／有限2600ms动画默认关／按需RAF／阻尼／420ms平滑定位／按钮缩放遵守自适应maxDistance／仅相机变时更新防碰撞标签／选中路线淡化其它。离屏后台暂停，恢复不推进丢失时间，语义列表和WebGL失败重试保留；phase30/31原回归改明确点击可选3D，不删原隐私/输入/五语/精细度断言。新增sailing260单测4及浏览器3（总览按需/分国/有限动画空闲绘制/320缩放/真触摸/城市失败恢复）。
- 纹理由同一1421多边形预生成3072×1536 PNG，128色、190876bytes，src/assets/sailing-earth.png＋scripts/data/sailing-texture.json记录SHA，public/sailing/ATTRIBUTION同步；生成脚本首次缺src/assets目录失败已修mkdir。用户uv离线无Pillow，未改用户环境，改用DSH捆绑Pillow执行优化；不增加应用依赖。源geometry/城市内容没变。地图新文案已进phase36五语，CSS桌面地图＋侧列表／手机上下排。
- **地图定向验证已过**：pwsh-d2970a85a67048e7的typecheck／12单测／12浏览器全部成功；后续修桌面宽度被modal-wide覆盖、移动可用宽度与侧列表高度，补总览五语320测试。pwsh-34478d80fb1c4fc6的build和10浏览器全过，但新measure-sailing脚本错误按exact管理员模式匹配带说明的卡片而超时；实查ModeSelector后改前缀正则。复跑pwsh-daec0e9142074ada成功：真实dist/CPU4×冷地图总览3040ms，可选3D2533ms；总览脚本gzip179261bytes（两块：地图＋CN城市）+190876bytes共享PNG，不加载Three/全城市/完整校库；3D额外gzip约142KB。600ms空闲额外绘制0、页面error0、存档不变。性能为单次隔离本机自动化，不是公网承诺。已看桌面/中文320总览、德语320地球截图；新德语总览及实dist桌面截图还待查看。
- **补图最新进展**：第3轮native查询36校、28有候选，pwsh-db24b8723af84ccd成功已收；明确查到LSHTM.Logo.png／Unimi-logo.png／Auckland arms，结合首轮Khalifa new logo／Wollongong logotype／McMaster wordmark／Rutgers New Brunswick logotype选7个准确候选。其它体育/系统/医学院/旧徽/近名及照片未采用；不要因搜得到同名当本校logo。
- **补图已落地并定向通过**：首下载pwsh-3897ba70f2c146b8因API现用thumb.wikimedia.org而被只许upload主机校验拒绝；实读URL后将两个明确Wikimedia主机列白名单。复跑pwsh-4bb1158487f54a9a七图下载成功，已实看260-branding-contact.png。奥克兰虽身份正确，但溯源至Paladium／Bluebear2书本元件为CC BY-SA4、下游声称CC BY4，许可链不一致暂拒，不盲用扁平API声明。该链证据与审图结论见scripts/data/university-branding260-review.json、components/book-source；采用其余六校（Khalifa、Wollongong、McMaster、LSHTM、Milan、Rutgers New Brunswick）且logo优先，LSHTM双作者署名保留。
- scripts/apply-branding260.py仅规范六个明确接受项为≤192px PNG、保留本地原件，downloads/review清单＋六public图＋universityBranding/Count/ATTRIBUTION重建。**当前221/258，37校无可靠适合图，25用户原提供图不改**；Rutgers旧体育排除理由移入retiredExclusions，不套系统logo。原品牌浅底min229规则保持，主题色本身不动。phase29计数／六图许可ID／奥克兰拒发单测与check-release240-assets更新221；verify-live仍待改215。
- **体验相关隐私缺口已最小修复并验证**：PLAN明确限本轮公开体验直接相关范围，不实施其余安全审查建议。detailAccess的notes投影清空recommendationItems/materialItems候选和全部旧missing，保留原档；cloud.parseSnapshot拒收这些泄露字段。detailAccess128组合矩阵补敏感标记、accounts260新增真实体验→受限→原查看密码解锁完整→管理原档不变，cloud加四种拒收。pwsh-9f4c43f3e88d4180 typecheck＋53单测全部过。
- **后续回归结果**：pwsh-c19d30dd4e4b44d5 22/23过，旧phase28故意把missing=['WM']当公开类目，断言已按新隐私规则改为清空、看板空，原档仍保留WM；不是弱化校验。pwsh-4a0f1b678fb942f1复跑**23/23单测＋六新增图四处展示1浏览器＋账号phase36 3浏览器全部通过**，均已收。新e2e/branding260覆盖任务/等待/320知识库/3D选中六校路径、图片解码、无外站/错误/存档写入。Pillow弃用提示已用兼容get_flattened_data处理。
- **版本与网页说明书首版已落盘（11-16）**：npm version 2.6.0 --no-git-tag-version --ignore-scripts同步package/lock，currentRelease日期2026-11-16、status仍testing，原2.5.1四条完整补回information历史。新release260Guide统一三入口、5/15总额/空院校、原码免费扩容、共享test原管理密码、候选/任务淡标/221图、总览+可选3D/本地分国/性能与notes保护。userManual/ADMIN_GUIDE同步，新增registration/historical-art，旧stage换accessibility；旧2.4.1指南冻结215/43且只保留历史，当前指南用221/37。phase36提供所有新文字英日德，繁体仍构建期转换；base manual删除stage类型键。
- **历史署名已恢复但不恢复运行时**：InformationDialogs在两手册historical-art节显示独立data-verbatim作者原名，含miHoYo/HoYoverse、给你柠檬椰果养乐多你会跟我玩吗、INTERNET Co., Ltd.／拉米(Poka Poka P)／神帝宇。quickGuide版权与userManual条款改为退休素材，不再引导“关于这位伙伴”。原1.4历史译文原在被删pets词典，完整release翻译测试发现漏11条；从HEAD原字典只抽11个历史title/change进historicalStage.ts，已实读核对，无舞台操作字符串或代码恢复。
- **文档定向测试**：pwsh-774fa82c86eb4a40 typecheck过、21/22单测过，缺上述历史译文后已修；pwsh-98fca6d1412e40f4 typecheck＋22/22单测过，8浏览器6过2失败：information旧215断言改221；320布局在延迟加载占位dialog与真实dialog交替时提前量boundingBox=null，已据Deferred源码和截图加等待.information-body（不删布局断言）。两本手册追加test/原密码/5-15/免费/单遍/历史作者实际内容断言。新release260.test.ts3项验证上述合同、原作者、无stage和全译文；旧2.4/2.5测试保留历史并跟随当前指南，不跳过历史验证。
- **网页文档最终定向通过**：pwsh-fc28779dc4cb4405的manual-stage／information **8/8浏览器全过**，已收。最后Vite watcher提示本地工具原子写STATE的临时目录EBUSY，真实STATE写入成功、测试全过；不是应用报错。之后全量门禁尽量不同时写元数据，避免工具临时锁。无子agent，所有改动仍未提交／未推送，生产未动。
- **仓库文档已同步候选状态**：README新增2.6完整七组说明覆盖九项需求、明确尚未发布／开始时e922基线、移除活跃舞台指南、修旧“拒信移除”、更新Three徽章用途及验证命令；CHANGELOG新增2.6候选，ACCEPTANCE新增Phase36真实已测／待测不混用369/199。docs/SAILING_MAP重写总览／分国／静态纹理190876字节与18MiB基底开销，UNIVERSITY_BRANDING记221/37六许可及奥克兰拒发，ACCOUNT_MAINTENANCE补容量与体验内部维护，PET_EXPERIMENT明确退役并原样保留历史来源／旧操作警告；不改已有dirty docs/README。
- **地球初始化资源边界已修**：实查SailingGlobe原cleanup在全部初始化结束才挂载，若中途throw会漏资源。现在每次获得renderer／controls／几何／材质／纹理／observer／监听就注册逆序幂等释放，单项GPU清理异常不阻止其它释放；真实上下文丢失也立即清理。sailing260新增故障注入（GPU已分配后ResizeObserver.observe失败），验证失败无遗留canvas、重试及多次总览↔3D只有一个canvas、关闭无残留／存档不变；原phase30真实context-loss也新增canvas清零断言。
- **首轮完整单测与新构建已过**：pwsh-4771c42a8ef44107已收，typecheck＋**44文件371/371全量Vitest**＋build＋**15/15地图/新六标浏览器**成功，含新失败释放、既有共享组/精细度/五语320。构建index-DXtgn-rB.js约581.56KB／Vite gzip161.07KB，CSS index-N-tLjq28.css80219bytes，InformationDialogs约65.16KB按需，SailingGlobe-11zhsHFP约569.05KB，地图纹理sailing-earth-D8FViMb1.png190876bytes；状态仍testing，最终accepted后需重建/复验。Vite主入口和Three块>500KB警告保留，不调阈值掩盖；最终同法性能待测。
- 已实际查看新260-map-overview-de-320（文字/列表/全路线无横溢）和260-rutgers-320（准确NEW BRUNSWICK图案独立右槽，不盖标题）截图；此前没看的这两项已补。test-results会在下轮清，最终实dist桌面截图待重新测生成。
- **verify-live已更新但尚未执行**：只准--match-dist（旧--pets显式拒绝），221图＋共享地形PNG比SHA，6旧公开模型路径只允许404/410或相同HTML回退、不允许二进制；2.6文案／15节手册／2历史作者／三入口顺序与原管理密码警示、旧偏好无舞台请求；仍匿名GET且禁止外站或写请求，不点击注册/体验/兑换，保留所有原公告/动向/CPT白名单及管理401。30秒网络时限未改；接下来先node --check，再全量浏览器与其余gates。
- **静态验证已过**：verify-live的node --check通过，check-release240-assets扩充验证13个国家chunk无遗漏/重复及唯一地形PNG SHA，221图/258主题/29JS-CSS匹配新dist；git diff --check通过（仅既有LF/CRLF提示），实际pwd仍主目录/test。旧构建入口581565原字节／gzip160432，i18n12776／gzip5174，CSS80219／gzip17672；主入口SHA aebde64c4a931520cfc96812817beed8871ae2d75a8046ad6e6596a8b391e222。注意随后下述手册次序/CSS变动需要重建，不能用旧hash作最终产物。
- **全量浏览器首轮发现两条旧文档断言**：pwsh-a37a502606bc4f69已收，local153例中151过、2失败，故串行cloud/accounts未运行。phase27还找旧manual-model-credits，现改historical-art-credits，保留两原作者断言；sensitive-detail硬编码13/14节，改为当前15/16，五语/无横溢/敏感字段断言未删。另主动保持旧上手位置：USER_MANUAL恢复start→quick→registration，使一分钟上手仍紧随引用语，manual单测同步并在phase27明确检验相邻；CSS旧署名选择器也改新class，保留长名换行。待重新跑这些case与全量local。
- **跨真实重启的新能力回归已写、未跑**：scripts/smoke-accounts.mjs原460行测试保留，新增在原test注销前验证体验免账号密码但原模式密码必需、与正常test登录完整快照相同；原分享重启检查增候选目录/旧missing为空。末尾新增原激活码→直接注册LimitedRestart260空档保存一院校→服务/浏览器重启后仍limited、6校拒绝且原档不变→UI原码免费扩容→第二次重启unlimited/原档原密码保留、6校可存、重试原码只用一次。已node --check；后续body核对为activationCode，没传错误的code键。所有数据仅脚本创建的独立临时服务；原test在旧脚本后半会主动注销，这是既有隔离验证，不能在末尾再假设test仍存在。
- **文档修正及云端全套已过**：pwsh-ba8d3a72f5604dcb已收，build/typecheck＋15单测＋2条修正文档浏览器＋cloud15/15＋accounts29/29通过。新dist主index-HWZ3fx1G、CSS index-ZAuMgvpF、InformationDialogs-CqZmOra2、Globe-CHTBcsp0。随后新smoke失败不是应用：误写config，实际字段customization；修后pwsh-b283c8fdd9cb4ff9进一步跑到500行，误期待容量拒绝400，源码原合同403，已改403并追加确切容量错误文本（原档不变断言保留）。pwsh-4e5cb1cbd9f04f4e第三次碰到旧最终决策确认dialog尚未消失而关闭按钮匹配两个，已增加等待子dialog关闭，不放宽超时／不改first()；这三次均已收。
- **其它非浏览器门禁已过**：pwsh-06c4c002170d4ce1已收，独立两Function编译/静态无秘密、launcher13/13、生产依赖audit0及全部audit0。已加载Office/XLSX规则，按项目指定uv离线Python3.12运行verify-excel成功：原22序号/院校代码/中英文名/优先度/难度/链接/填色一致，原Excel未写。Get-Command netlify不可用而返回1，仅表示CLI不在PATH；已用glob定位原缓存27.16.2，不下载安装或改环境。
- **真实Function ZIP已过**：pwsh-3a31b10a73624a3f已收，缓存CLI functions:build仅本地输出.netlify/release260-functions；planner448231bytes、cpt-refresh404884bytes，各16项，检查3新端点/onlyIfMatch真实入包，无测试fixture/原件/临时模块；manifest只有两Function、/api/cloud及0 0 * * *保持。不是部署。git差异确认原Pets/Schools/Excel/种子/qq/group未修改；package/lock仅2.6与移除mmd-parser，没有其它依赖升级。measure-performance原本已跟踪。
- **生产基线再次只读核实**：01:16前后getSite过滤输出确认原site b4ce07ff-8563-4765-8e88-077edea2cff1、main/allowed=[main]、Production6aef5383303b82711a6836e7 ready/e922dbb、每日cpt-refresh未变。没读环境变量值/真实档案或生产写入。CLOUD_DEPLOY新增2.6候选部署边界，旧记录标开发前基线；发布前后仍需再核准确提交。
- **四项实dist/重启门禁现已全过**：pwsh-b2c1ccda424948ee已收，preview、stage-removed、cloud-proxy、accounts-preview全部成功，包括新增limited跨重启仍限额、6校403且档案不变、原码UI扩容、再次重启unlimited／原密码原档不变／只消费一次；共享test体验亦在真实重启后仍需原管理密码。旧初始化、账号删除、敏感项、材料、进度、冻结等待、反馈、公告回执等原断言全部保留通过。cloud-proxy出现既有未来Vite native扩展名警告，不是当前构建失败。
- **差异/产物检查已过**：304份src/server/Function/public/dist文本未见高置信凭据模式，dist无原件/环境/退役模型/源映射；这是有限扫描，不是绝对安全保证。git diff --check无空白错误。CLOUD_DEPLOY明确公开核验只开公开手册，管理手册在隔离浏览器核验＋相同chunkSHA；不为此登录生产。现有experimental-deploy-guard只允许main/production；历史两条文档提交带[skip netlify]且未改变生产，后续仍须确认平台跳过记录，不能假称本地守卫处理该标记。
- **完整功能门禁全部通过**：pwsh-6e438f4243a545a1已收，44文件371/371全量单测再次通过，本地153/153完整浏览器通过（10.9分钟），加已过cloud15/accounts29＝197浏览器。实际退役旧舞台单测9+10＝19，新增21故369→371；浏览器旧两专属文件7+5＋manual-stage两旧舞台case合14退役，新增总12（含旧偏好无舞台替代1）故199→197；两旧手册case保留，不以删除其它安全测试凑绿。期间CLOUD_DEPLOY原子编辑触发Vite临时目录EBUSY警告但全测成功，以后仍避免边跑边改元数据。
- **性能还有未解决项，不可先发布**：同job最后三次CPU4×测量（无其它本会话测试并行）首屏JS626411原字节／gzip176291，体积相比692728/202653确实约−9.6%/−13.0%；但首屏1291、知识库5733、旗3742ms中位数，比旧887/2412/2719更慢，不可宣传时间改善。三run分别1561/6482/3416、1043/5733/4387、1291/5717/3742，errors均0。随后measure-sailing在默认5000ms等待.sailing-overview超时；错误ARIA大快照显示已进入管理员，但末尾被截断，不能据此断言没有加载占位。该job因此exit1，最后静态检查未执行。此前地图3040/2533ms只是中间构建，不能代替最新失败；可能环境竞争或真实冷启动问题，尚未证实，不修改门禁超时掩盖。
- **性能诊断最新断点（优先于上文过程记录）**：pwsh-d671028605b347c6原样单独地图复跑仍超5s；给measure-sailing仅加失败截图/dialog与resource JSON诊断（没有改5秒门禁），pwsh-e1cd2bd7eeea4a6d这次更早在管理页“启航地图”按钮等待5s失败，失败后的ARIA却已含按钮，说明读到状态不等于在期限内达到。两job已收，不重复无诊断盲跑。
- 独立只读系统采样：i7-13700H，总可见内存16454352KiB，可用1528904KiB，CPU曾29%再54%；当时Get-Process筛node/msedge结果空，没有据此停止任何他人进程。首次Get-Process按名字查含不存在进程产生exit1且表格异构隐藏后续值，随后改全列表筛选/JSON成功。仅表明采样时资源压力，不能据此断言应用无回归。
- 新建**仅本机忽略目录**.netlify/diagnose260.mjs（不入Git/不发布），记录CDP CPU profile/longtasks/资源。其60s是诊断观察窗，不替换原5s测试。pwsh-6877c3efa85c4d36已收成功：同CPU4×、workspace含设置密码3936ms、空Offer总览1774ms、无错误/请求失败。保存.netlify/performance260/diagnostic.json、diagnostic.cpuprofile、diagnostic.png。已读JSON：Map请求74ms、CN28.6ms；有初始化1426ms长任务，采样大头(program)4095ms，不足以定位应用热点；不能把这一次快结果当原脚本已过。
- pwsh-6ed03a4c809a45a4也已收：原首屏三次中位1106/5788/3347ms（启动/知识库/旗），626411/gzip176291保持，errors0；接着原地图仍超5s。**这次诊断终于捕捉到真实状态**：已显示.sailing-modal，文案“正在加载城市…”，没有pageerror；test-results/260-sailing-timeout.json只有完成的Map请求316.2ms，尚无完成的CN请求，截图260-sailing-timeout.png已实际查看：在先抓JSON后的截图时刻总览已完整显示（北京/0Offer/更改城市/全部计划/3D按钮均正常），没有永久卡死或错误页；说明这次超过5秒后仍继续完成加载，不能以晚截图掩盖原超时。不要据“element not found”断言未打开对话框。原脚本还没跑到全计划/可选3D/静态检查，不能报告最新地图指标成功。
- 已实读MarqueeText/motionVisibility及sailingPlaceLoader，尚未改应用：前者每组件ResizeObserver测量，新增共享IntersectionObserver设置dataset；后者27k ID从CSV建Map+Set，再按国加载。是否有布局反复或加载瀑布需trace/A-B证据，不能凭猜测改。i18n.Localized是声明式递归cloneElement，**不是MutationObserver**。考虑用隔离旧HEAD e8ec942工作树＋离线npm ci/build在同一当前环境作前后3次交替测量，旧脚本measure-performance原已跟踪；不能覆盖当前dist或恢复舞台到当前源码。
- **同环境ABBA已经实测，不再仅引用历史887ms**：创建忽略目录内独立detached e8ec942工作树.netlify/perf-baseline，离线npm ci＋2.5.1 build通过（pwsh-1e6b22878c304e9b已收），未覆盖当前dist／原件，原工作树仍test。新建仅本机.netlify/compare260.mjs顺序旧→新→新→旧，调用双方原样measure-performance各3冷上下文；pwsh-bfbb3e52d6ca46cc已收成功，共每版6样本。旧692728/gzip202653，中位startup1227／knowledge4895／flags2771.5ms；新626411/gzip176291，中位1246.5／5625.5／3778ms，错误均0。当前环境旧版也明显慢于历史，但候选仍知识库约15%与旗约36%慢，不能全部甩给环境；需进一步区分DOM/绘制与自动化查询成本。完整ABBA日志保存在.netlify/performance260/comparison.json及summary，不入Git。
- **点击→DOM/绘制诊断已完成**：首轮pwsh-87f4278cee554b24因诊断只听DOM变动而没听图片load，等待自定义painted标记超30s，不是应用flag加载失败；已加捕获load，不改原门禁。复跑pwsh-e7a2ade5f55c483c已收成功，旧→新→新→旧：知识库点击至DOM3354/2788/3071/858ms，至双RAF3763/3477/3573/1038；旗1568/1453/1312/816至DOM，1891/1741/1586/909至双RAF；errors0。旧最后一次脚本/样式/布局也同时降为此前约1/3，证实本机巨大时间波动；前两同负载中候选真实事件至DOM反而更快，不能从Playwright墙钟ABBA单独判断均匀退化。报告.netlify/performance260/ui-trace.json保留，但不作稳定SLA或挑单次最佳。
- **继续针对性降重已实施**：实查Workspace工具/通知setState每次都重新调用整张ProgramTable（154进度格）；现ProgramTable用React.memo＋App useMemo稳定tableActions/notify，仅真实data/commit/editable变动更新闭包，语言/隐私/配置context照常订阅，不使用revision-only或自定义不完整比较。新e2e/phase36第3例验证开关知识库和管理手册不写档，第一次保存后排序/置顶不回滚旧进度，多语言更新，第二次保存仍保留第一次数据，重载正确。pwsh-cffa11245854430f已收：advanced/sensitive-detail/phase36共17/17通过，新测试加入后最终全量应local154/cloud15/accounts29＝**198**，仍需最终整套复跑。
- memo后pwsh-9bb9bf1cd3d242c2已收：typecheck/build成功，新index-C4fAIgWP.js581646／gzip160471，首屏总626492／gzip176330；三次中位startup1348/knowledge4003/flags3272ms，三个run分别1546/4385/3519、1348/4003/3272、939/1828/1234，无错误。候选知识库较前一轮5625ms下降但也存在大波动，不硬算提速百分比。原map 5秒等待仍在“正在加载城市…”失败，最后静态检查因此未执行；没有调长原脚本等待，也没有将迟到截图当及时成功。
- **默认地图同机请求瀑布已查明**：pwsh-5e448ef6ef4a4ce1已收，旧默认3D点击起6350ms／全计划10027ms（click()自身1544ms）；新默认总览4454ms／全计划7008ms（click()1355ms），两者在click返回后的5s内完成、原档不变/errors0。只是一对诊断样本，不能据此假称原measure-sailing全过或保证稳定30%快；截图和每请求时序保存.netlify/performance260/map-comparison.json、map-baseline.png/map-candidate.png。**具体可优化瀑布**：新Map JS1363ms完成，CN请求直到3513ms才开始，等待React/挂载的串行间隔约2.15秒；不是CN下载本身（3792ms已完）。旧Map还需full cities/land/Three巨大块，候选确已按需减轻但仍有这段无谓等待。
- 据此新增SailingMap.prepareSailingOrigin：只在用户点击、动态Map模块就绪时读取原cityId，提前发起对应country的**原同一pending请求**；App lazy加载回调先prepare再挂feature，Map继续复用cache/进行中promise，失败仍由原城市错误/改国家/重试界面处理。不提前加载地图到首屏、不全量13国、不写偏好/账号/申请，不添加外站或权限绕过。无await阻塞新dialog，catch只避免未处理预加载拒绝，不隐藏可见错误。
- **城市预取后原协议实dist验证已过**：pwsh-79e92f2c790d45a9已收成功，typecheck/build＋原measure-sailing（5秒未放宽、无Profiler）总览3878ms／可选3D4072ms，总览脚本gzip179310（Map106486＋CN72824）＋190876bytePNG，空闲600ms新增0帧/errors0/原档不变；静态221图／258主题／13国／29JS-CSS与唯一PNG SHA通过。新index-CW_yilxH581671/gzip160493/SHA57c1e8bd71fa818da6206c8e5dd16baa7f77b93ee9578f21045d88141f01e545，CSS-ZAuMgvpF80221/gzip17676。README补任务表工具隔离、地图维护说明记并行原country请求、ACCEPTANCE保留全部慢测/5s失败/ABBA波动与最终原协议通过，不承诺所有设备恒定时延。
- **当前唯一后台pwsh-5259060718c24ae8（最终全量）**：371单测→local154→cloud15→accounts29（总198）→preview→stage-removed→cloud-proxy→accounts-preview→静态图/国家/纹理→diff-check。不要在其Vite浏览器阶段再原子编辑Markdown/源码引发EBUSY/HMR；等待结果期间可只读审查或准备忽略目录内发布清单，不并行性能测试。先收结果，失败先调查；全过后才status accepted、最后构建及元数据/原协议性能复验→精确暂存排除旧安全审查和原素材→test→核生产未变→main→原站匿名只读验收，最后记部署。尚未提交／推送／部署，版本testing；无子agent。
- 注意Playwright每轮会清test-results：此前测量/截图/联系图可能已清，实际看过的审图结论及量化结果已记上文；新六校截图260-rutgers-320需查看（后续accounts轮也可能清它），需要留最终截图应在最后对应测试生成后及时查看。重跑apply脚本前先用review-branding260-candidates重新暂存七图，public成品不受清理影响。

## 当前Phase35：10043已独立，原站移除已发布并核验通过

### 最终有效摘要（覆盖本节下方所有过程待办）

- 用户本轮授权范围已完成：10043代码与三原件完整移至独立本机仓库，白屏／32卡／1000人／精确7位提示及独立admin均验收通过；新项目不设远程、不推送、不部署，真实独立凭据以后设。细节见新目录PLAN／STATE，不自动迁移旧生产。
- **原站移除应用`e922dbb07820e85467a2324b8c1006c4fd460643`正常test→main，Production `6aef5383303b82711a6836e7` published ready，publishedAt `2026-11-07T16:36:41.987Z`**。原site／main／allowed=[main]保持；平台仅剩planner与cpt-refresh，后者`0 0 * * *`保持。没有新部署新项目。
- 本轮原站**369单测、199浏览器、四preview/proxy与服务浏览器重启、build／两Function隔离及真实ZIP、launcher13／uv原Excel22／全依赖audit0**通过；232运行／dist文本无临时模块，临时依赖已移除。
- 公网后台sh_1b6e052fb001TnOzbeuUKTbPMZ已通过：`/10043`及斜线、临时API／admin action和直接Function均404／410，**22代码资源SHA全匹配dist**，原CSP／账号启用初始化与五私有接口401、原件404、320px无紫入口通过；pageErrors／CSP违规／外站请求／生产写入均0，已实际看live-320.png。
- **旧Blobs全部数据与密钥保留，未读真实名单／PDF、未删除记录、未做数据迁移或生产试签**。CLI复查旧TEMP_KEY／enabled为production、原账号配置存在；未调用环境写入。历史Git／旧部署不重写或擅删，外部旧副本不能保证召回。
- 原安全审查PLAN／STATE段、docs索引／报告及原素材未被夹带提交或覆盖。主目录仍test，仅本轮收尾记录用`[skip netlify]`同步，不再构建应用。当前无后台／子agent，原站移除无未完开发或验收。

### 本轮过程记录（由上方最终摘要覆盖）

- 新项目`D:/Working Objects/10043`已独立运行，三原件完整搬移；20单测／8浏览器／build／1000人两卷32卡／原CSP与服务浏览器重启通过，独立admin与7位精确提示通过。扫描白屏已先0像素复现再修。新项目无远程／未推送／未部署，独立凭据以后配置，不自动迁移旧生产。
- 原站main分流／紫入口／Vite临时钩子／rewrite／Function／包与lock移除已落盘，尚未发布。旧Blobs及全部数据／密钥保留，不读真实记录。上轮安全报告／docs索引与PLAN／STATE审查段及原素材继续保留，不夹带提交。
- **当前唯一后台sh_1b6c96e81001ECp3cj7P15fQVd**顺序执行原369单测→typecheck/build→两Function隔离→cloud15/accounts26/local158→四preview/proxy与跨重启→launcher；结果未到，不标通过，不改被测源码／不并行浏览器／不轮询。可继续说明文档移除与新项目静态封装检查。
- 待办：原站README／部署文档移除失效入口，Excel与audit／两Function真实ZIP／静态无临时代码检查，完整回归结果成功后精确暂存不含安全审查→test→main仅移除发布→GET核验旧路由及API离线／原站保护不变。当前无子agent。
- **后台sh_1b6c96e81001ECp3cj7P15fQVd已全部成功结束**：单测／typecheck/build／两Function隔离→cloud15/accounts26/local158共199浏览器→四preview/proxy与重启→launcher13均成功。完整输出已保存，精确单测数下一步复核；THREE日志仍是原故障恢复测试预期。README／CLOUD_DEPLOY当前失效入口已移除，ACCEPTANCE补Phase35、Phase34标历史，不改其它功能或安全审查。无后台／子agent、尚未提交发布。
- 精确复核42文件**369/369单测**；uv离线Excel22、全部依赖audit0及真实两ZIP（planner446,981bytes、cpt-refresh404,891bytes）通过，无临时模块或原件。新增scripts/verify-petition-removed.mjs（待部署后跑）GET核验404／410路由与API、全部代码SHA、原CSP／账号保护及320px无入口。CLI getSite确认旧deploy仍6aee22cfd4643d27371fba35／d777e81 ready，准确site／main／allowed=[main]保持，未动云数据／环境。
- 下一步：源／dist及索引秘密／原件排除检查，精确暂存本轮移除及必要文档（PLAN／STATE剔除上轮未提交安全审查段，docs索引／报告不提交），原站只读baseline成功后test→main正常发布。新项目独立文案复验后台sh_1b6d756af001hnJEtrgjnGGw2F不影响原站；不并行浏览器，等其结束后公网浏览器检查。
- **发布前baseline和隔离已通过**：原站232运行／dist文本无临时模块标记；原生产旧入口JS SHA精确保持d777e81，匿名account enabled／initialized=true、五私有接口401、写入0，没有读取联名PDF／名单。独立新项目最终20／8及1000人复验后台已成功结束，无后台／子agent；两边所有本机门禁已完成。下一动作精确暂存／秘密排除→正常test→main，仅原站发布移除；新项目不推送或部署。
- **原站移除应用e922dbb已正常commit／push test→main**，使用原clean main辅助工作树ff-only，无reset／force；test推送后CLI核实生产仍旧d777e81与准确site/main/allowed，再推main。暂存当前12文本＋22静态文本高置信秘密0／原件或安全审查夹带0；PLAN／STATE用独立索引blob剔除原安全审查段，工作文件未覆盖，docs索引／报告未提交。**唯一后台sh_1b6def50b001vqOSWaLKpCSQrH为Netlify watch**，等自动通知不轮询；未核正确commit ready或公网下线，不提前称已完成。旧云数据／环境未动，新项目本地初始commit待做。

### 过程

- 最新用户要求替代Phase34收尾任务：整体移至`D:/Working Objects/10043`、新本地Git仓库（暂不设远程／推送／部署新站）；修复真实PDF白屏、导出每页32人／600+容量、去掉可见的发布号／SHA／导出快照／授权版标记只留签署时间、7位数字学号且错误提示恰好“学号格式错误”。PLAN Phase35已同步。
- 问题工具已明确确认两项：**原站本轮同步发布下线入口和API、保留所有现有云端数据**；**新站独立admin，部署时另设密码，不复制原站账号／密码／会话**。原站发布移除获授权，新站不发布。不得删除／读取原生产签名库、原密钥或PDF；可能已有用户真实上传，不沿用先前publication=null当现状。
- 已实查目标目录存在且为空，`D:/Working Objects/AGENTS.md`不存在；未复制／移动任何文件，未git init。原main已发布应用d777e81／deploy6aee22cfd4643d27371fba35，root test仍d777e81。Phase34最后文档（8份左右）未提交，上轮PLAN／STATE安全审查段、docs/README／报告及原素材未提交工作继续保留。
- 当前实现仍在原_temp_10043：PdfReader使用PDF.js6.5／useSystemFonts:true／useWasm:false／stopAtErrors:true，此前6浏览器只验3个canvas／可签，**没有像素或正文可见断言**，不能用旧通过反驳用户白屏。导出仍每页8卡／250人分卷；学号旧规则3–40字母数字。所有新修改尚未做。
- 现有后台／子agent：无。旧辅助main工作树`C:/Users/DELL/AppData/Local/Temp/opencode/flamescion-main-release-10043`仍clean、HEAD d777e81，可在原站下线发布时复用，勿提前删除用户数据。会话仍原目录，后续新项目为主要工作目录时可session_move并保留双项目准确断点。
- 下一步第一动作：哈希清点_temp_10043全部文件（含三原件）并安全搬到空目标，新项目建立独立package／根入口／本地server仓库接口及独立admin／测试配置；先把真正PDF白屏复现纳入像素回归，再修32卡和严格7位提示。原站所有临时集成点移除与独立项目无反向依赖检查、两边完整验收后，仅发布原站移除；新项目保持本地等待新网址。
- **拆分首步已完成**：31个模块文件（含三原件）整体搬到`D:/Working Objects/10043`，逐文件SHA256一致，原临时Function也移入新目录netlify/functions/；原_temp目录为空后仅删空目录，没有丢原件。新目录已git init -b main，无远程、未提交；新增独立PLAN／STATE／AGENTS及增强.gitignore。原站main分流／紫入口／Vite临时插件与include／两rewrite／包依赖已移除，npm install --ignore-scripts使lock同步并移除10个临时依赖。两站还未验收，原站尚未发布下线。
- 接下来主工作目录切到新项目；新项目仍有旧站跨目录import、旧账号测试／文档，暂不能独立构建。新项目STATE是后续实现断点，原项目仍需后续移除文档索引、完整门禁及同步下线发布（保留云数据与密钥）。没有后台／子agent。

## 当前Phase34：10043临时联名模块（已发布，公网只读核验通过）

### 当前有效摘要（优先于下方过程记录）

- 用户“做完所有工作直接上传公网”已执行。应用`d777e81b6f44e819586ea773f3c254e951c0b885`正常test→main，Production `6aee22cfd4643d27371fba35` published ready，publishedAt `2026-11-06T18:56:41.303Z`；原site／main／allowed=[main]及每日cpt-refresh保持，无计费或原账号／密码／申请／隐私改动。
- 完整**387单测、原199＋模块6共205浏览器、四preview／服务浏览器重启、1000人四卷／原CSP／密文持久化、build／三Function真实ZIP／launcher13／Excel22／audit0全部通过**。最后在途PDF上传／删除竞态先复现后修复并全量复验；客户端27代码资源冻结。
- 公网后台sh_1b239900b001oN9GyflPj2Ygd6已完成：**27 JS/MJS/CSS原始SHA全匹配dist**、/10043及末尾斜线／原CSP、安全头、独立enabled=true、匿名4个临时管理及原5个私有接口401、原件404、原账号保护、320px声明及紫入口全部通过。页面错误0／CSP违规0／外站请求0／生产业务写入0；已实际查看notice-320.png。
- production独立密钥与enable已配置，现有套餐明确拒绝粒度scope，使用平台默认all-scope；受控构建可读，但无VITE前缀、实际密钥及CLI令牌在40索引／28静态文本0命中，线上代码精确匹配。密钥不输出／不在项目落盘、不替换旧密钥；原环境逐项未变。当前publication=null，**初稿须既有admin明确上传**，未种测试PDF或签名。
- 准确移除表在_temp_10043/REMOVAL.md，三原件保留；原站五语言不变，临时模块中英双语。上轮独立安全报告／docs索引及PLAN／STATE安全审查段未被夹带提交或覆盖。主目录仍test；当前无后台／子agent，功能与上线无待办，仅完成文档[skip netlify]同步和本次clean main辅助工作树清理。

### 本轮过程记录（由上方有效摘要覆盖旧未完状态）

- 用户新增独立可清除的临时联名功能，提供`_temp_10043/`。**用户最新明确“做完所有工作直接上传公网”**，覆盖下方过程中的未发布授权限制：全部验收通过后正常commit／push test→main→既有Netlify生产，设置仅本模块必要的独立Functions密钥／启用（不覆盖已有有效密钥）并公网只读核验。无购买域名／子agent授权；原账号／密码／申请／隐私／计费／素材保留，生产不种测试数据或自动上传原PDF。安全审查缺陷修补仍未获授权，不混改。
- 已重新核对PLAN／STATE与规则、Git仍test；保留上轮PLAN／STATE／docs索引／安全报告未提交工作及原素材。已实际读取三页上书PDF，并用uv离线标准ZIP/XML提取两DOCX，无宏／关系执行。学院目录12个；专业只有中文与英文简称，不能冒称有英文全称。
- 用户问题工具已确认三项：绿色跨版本授权＋独立勾选／二次确认／原版摘要／回执撤回，长期保留止于本人／admin删除或临时功能清除；专业简称＋中文；手写／文字字体／PNG-JPG图片三种签名。家长免学号姓名，学院／专业仍选择孩子信息。
- 已说明`/10043`是同源独立路径，不是独立域名；不能保证无隐私泄露，声明须如实说明加密、管理员可见和签名导出风险。导出采用原正文＋A4签名附页／固定卡片自动分页及大人数分卷，签名外观保留、元数据脱敏。
- 已建立_temp_10043/README移除清单、独立package／.gitignore（原DOCX／PDF不分发）与离线extract-catalog.py；已实际抽取并生成data/catalog.json，12学院／52专业，学院英文全称与专业简称严格A–Z，原文SHA保留，三原文件未改。
- 独立后端已写：shared.ts遮罩／类型；server/crypto AES-256-GCM随机nonce＋AAD＋独立HKDF/HMAC；media纯JSPNG限尺寸／去元数据／拒空白及PDF1–40页／4MB验证、重建无脚本附件表单目录并去注释；store独立Blobs；auth只读复用现有平台operator会话；handler版本CAS／公开最小状态与PDF／签名及建议加密／回执撤回／提交幂等／仅提交后重复提示／蓝过期及PDF删除后的分批物理清理／绿保留／admin分页与导出快照。增加120秒提交lease，PDF删除不在在途写入结束前冒称清理完成。
- 新Function入口netlify/functions/temp-10043.ts只连独立flamescion-temp-10043-v1，TEMP_10043_ENABLED=1且原账号开关启用＋TEMP_10043_KEY正确才收集；缺密钥关闭。仅新增此API120/min/IP边缘限速，不改变原API。没有生成／配置生产密钥，不读取真实个人记录。
- root package／lock只新增可整删的file:_temp_10043本地包依赖（模块内锁定pdf-lib1.17.1／pdfjs-dist6.5.438／pngjs7.0.0），npm install --ignore-scripts成功；Vite仅新增_temp测试include钩子。新增handler.test.ts纯内存13/13通过、typecheck通过、全部依赖audit0。尚未跑原369全量；13项不等于最终安全验收，仍须补实际并发变版／删除在途、导出多页和浏览器。
- **UI首版已写但尚未验证**：client/api（同源no-store、PDF SHA验证、回执文件显式下载）；PdfReader仅自托管PDF.js worker／canvas、不启用脚本／动作／附件；SignatureInput鼠标触屏／3种系统字体文字／PNG-JPG客户端规范化；Page声明与绿蓝红／家长免学号姓名／三同意边界／原生二次确认／感谢与私密回执撤回，admin上传发布／蓝清理／10条分页／红建议纯文本／全资料和签名查看删除／有效快照／每250人分卷；exportPdf原正文＋A4每页8签名卡、CJK由本机canvas栅格化、元信息遮罩／签名外观／原签署版／当前PDF SHA及页码。styles局部t10043命名空间。
- 最少应用钩子已接src/main的/10043懒加载独立挂载（不挂原站公告／宠物），AccountGateway登录账号右侧紫色链接。原站其他逻辑不改。后端清理期间admin列表先不返回待删蓝记录，物理清理仍明确pending，不冒称已删除。此最后小修尚未重跑。
- 最新UI首轮typecheck唯一失败为PDF.js6已移除旧isEvalSupported字段；已按实际6.5类型删除过时配置，不用断言绕过。实际读取类型并扫描当前pdf.mjs／pdf.worker.mjs，两者eval调用0／new Function0。修后typecheck通过；定向13后端测试再次全过，git diff --check通过（仅LF/CRLF提示）。
- 已新增_temp/server/test-plugin.ts，显式FLAMESCION_TEST_10043=1＋Vite test模式才启用；同时截获/api/cloud和/api/temp-10043，仅独立MemoryRepository，无真实账号或生产代理。Vite最小新增插件钩子、模块内playwright.config.ts（5184）和4个e2e用例已写。尚无持久化／跨重启实现。
- **首轮后台sh_1b208ad1d001wJh8REX2Hrl03a已自动结束：1/4通过。** 三页真实PDF／独立页面／匿名admin401／无外站请求及无申请／签名localStorage通过。两个表单用例因隐式label的select包含options导致getByLabel exact未找到（实际可访问树已有同名combobox且截图表单正常）；已为年级／学院／专业／签名方式／字体增加显式aria-label。第三个失败为发布时busy与成功各有role=status，已将测试限定准确成功消息，不改超时或业务断言。已实看320失败截图，未发现横溢；签署／导出尚未跑到，不能标其通过。
- 在该后台结束后，已补netlify.toml中/10043与/10043/两条精确rewrite→index.html，不重写API或全站；最小移除清单同步。新增_temp/DEPLOYMENT.md说明配置Functions密钥／独立启用、初稿只能admin明确上传、加密不等于绝对安全、密钥不可擅换及清理门禁。中断后按顺序重核现行规则、Git及上述实际文件，最后修正均已保存。
- **修后后台sh_1b20d84cd001dfMYxEfNYF9qEg已4/4真实浏览器全过**（23.6秒）：蓝签二次确认／回执撤回、家长绿签显式未来同意／admin完整签名查看／真实签名PDF下载且页数>3、320鼠标签名／取消后纯文本红建议均通过；已实际看admin-export.png与form-320.png，控件完整无横溢。原上书字体有PDF.js TT警告但渲染与页数检查通过，未抹去警告。这不是触屏／上传图片／大人数或生产CSP已验。
- **当前候选build／typecheck通过**：Page477.97KB＋worker1.272MB仅临时路由按需，exportPdf422.47KB仅admin导出按需；主index-CaajFTws648,850bytes，原CSS Db3TMtzn保持。新dist是开发候选、未部署。原planner／cpt两Function隔离及新增临时Function独立编译检查通过（53,683源码字节），静态客户端无服务端密钥／测试凭据／原DOCX或PDF，worker本地自托管。完整43文件382/382单测已通过（后台sh_1b20ef4f8001KfggJVhPrVozKK已完成）。
- 在全部上述后台结束后补写4个后端并发／失败用例（两个admin CAS、在途绿／蓝与删除竞态、清理失败恢复、导出版本与篡改拒绝），最新定向**17/17全部通过**；原382全量结果是13临时用例版本，现预计386须最终全跑，不能混报。实际签名PDF测试已加saveAs到test-results/temp-10043/signed-example.pdf，待最新浏览器执行后实读。
- 新增PNG/JPG两次真实上传／重复提示保留及320真实CDP触屏签名→admin删PDF蓝清绿留浏览器后，后台sh_1b211f926001KT51YOs3wC9d24已自动**6/6全部通过**（35.7秒）。已实际读取signed-example.pdf，原3页正文完整＋第4页A4签名卡／家长信息／原签署版／原签名及页码清楚；此样例仅1个虚构家长，不能当作多人分页测试。应用和上述候选build未改，无活跃后台／子agent，未提交／推送／部署。
- **用户再次通过问题工具确认临时页仅中英双语**，不做本模块繁／日／德词典，以便整体清除；原站五语保持。PLAN已记本模块明确例外，不再将临时五语列开发待办。
- 待完成：大人数分页／分卷、生产CSP静态预览、持久化服务及浏览器跨重启、模块独立说明及移除清单终核、完整原站gates。Function独立打包、17定向后端并发与6模块浏览器已验，不重复冒称未验或将它们当最终全套通过。
- 新增**尚未执行**的专项隔离脚本：server/file-testing.ts为独立临时目录JSON原子持久化；server/production-testing.ts仅本机显式生成1000虚构签名／独立admin／加密PDF；scripts/smoke-production.mjs使用真实dist及netlify.toml原CSP、同时拦截两API的5185本机HTTP服务，导出4卷×250人、检查每卷原3＋附页32＝35页，随后关闭并重建服务及浏览器验证1000记录和密文读取不变。测试文件只在批准temp和被忽略test-results；不导入生产Function，不读真实账号、不连Netlify。此脚本尚未验证，不得先勾通过。
- 续接已按顺序重读现行规则并核Git／专项源码；**当前后台**：sh_1b21c5466001is9iVeNuHEq9Nj运行上述真实dist/CSP＋1000人＋重启专项，sh_1b21c8142001zZFF9GwEIWm33T运行最终全量单测（预计386）。等待自动通知，不轮询、不并行浏览器或改被测代码／配置。尚未收结果，当前不标通过；子agent无。
- 全量后台sh_1b21c8142001zZFF9GwEIWm33T已完成：**43文件386/386通过**；launcher13、uv离线原Excel22、npm audit全部依赖0已知漏洞本轮再验通过。新增REMOVAL.md精确删除表（不执行），含独立数据全部前缀／六个集成文件／依赖／本机测试产物，明确三原件保留及无浏览器自动持久化键。真实dist/CSP专项后台仍运行，未收结果。
- **1000人专项sh_1b21c5466001is9iVeNuHEq9Nj已通过**：真实dist及现行CSP无修改，4卷各250人／35页；大小10,200,178／10,282,492／11,073,487／11,020,639bytes，单卷生成13.7–15.6秒；CSP违规0／页面错误0／外站请求0。关闭并重建HTTP服务与浏览器后1000条保留，个人资料／签名密文未因读取改写。实际检查提取的layout-inspection.pdf首两签名页、#249–250及#999–1000边界，8卡片分页、脱敏与绿蓝／家长标记正常，无签名裁切；输出及metrics位于test-results/temp-10043-production/，仅虚构数据。
- **当前唯一后台sh_1b21e7df40019dtIGQ0hn50Eh6**：按cloud15→accounts26→local158→生产preview→accounts-preview→pets-preview→cloud-proxy顺序执行原站全套隔离回归与四门禁／重启；失败即停，不轮询、不并行浏览器、不改被测代码／配置／测试。子agent无，未提交／推送／部署。下一步收该结果，随后最终build/Function静态隔离与原件／秘密排除核对、验收文档定稿。
- 最新发布授权已记PLAN；当前回归仍继续，不跳过未完成门禁或提前上线。验收通过后：明确暂存仅本模块与必要文档（保留上轮未提交安全报告独立工作）→秘密／原件排除核对→正常test提交推送→原生产只读baseline与Netlify现有配置核查→必要独立Functions环境配置（密钥不得输出或入Git）→main快进推送→等待正确commit生产ready→`/10043`及API与原站只读核验。首次生产正文由admin明确上传，不以测试fixture替代。
- 发布准备只读实查：Netlify CLI身份与原site b4ce07ff…一致，production main／allowed=[main]；当前published仍6aeb3f5e…／838a4cb ready。生产Functions原账号开关为1；本模块flag／key均不存在（仅输出布尔、无秘密值）。Git fetch成功。原站匿名GET baseline入口647,920bytes／SHA df7bc1…精确保持2.5.1，账号enabled／initialized和五个私有管理／数据401正常，生产写入0。尚未设置环境或提交。
- 新增模块内verify-live.mjs仅公网GET/HEAD与独立浏览器，无真实登录／私有名单读取／业务写入；检查全部dist JS/MJS/CSS原始SHA、精确两路由／原CSP、独立启用、管理401、原件404及320px声明／原登录紫入口。node --check通过，实际公网执行需部署后。README已补独立参与者／admin手册，不混入原站五语词典。
- **实际Netlify打包验证通过**：functions:build同时生成3个ZIP，temp-10043.zip855,052bytes／217项，真实包含pngjs及pdf-lib依赖，无测试fixture／handler.test／原PDF-DOCX。解决了只用esbuild packages=external不能证明部署ZIP含动态createRequire依赖的验证缺口；非生产部署，产物在被忽略.netlify/temp-10043-function-validation/。
- 发布文档已增加根README临时索引、ACCEPTANCE Phase34实测范围、CLOUD_DEPLOY独立密钥／三Function说明；新原站文档集成点已补入REMOVAL。候选首扫37文本（随后又添3份根文档，最终暂存后须重扫）高置信私钥／GitHub-Netlify令牌／JWT／AWS键0命中，dist292文件无原件／服务端key或测试凭据，不作绝对秘密保证。上轮安全报告与docs/README既有修改仍单独保留，不纳入本模块发布；PLAN／STATE暂存时只加入本模块段，保留上轮未提交审查段为本地工作。
- **原站完整后台sh_1b21e7df40019dtIGQ0hn50Eh6已全部通过**：cloud15＋accounts26＋local158＝199浏览器，四preview／proxy及跨服务／浏览器重启全过；WebGL错误为既有故障恢复测试预期。当前无活跃后台／子agent。
- 最终并发审查追加实际复现：在途admin上传阻塞于PDF对象写入时，另一admin删除并完成清理，旧上传CAS虽失败但会遗留1个PDF对象（新回归明确先失败，非假设）。已仅在临时handler中为发布增加CAS在途lease及失败对象清理，删除须等待上传结束；新增第18测试。**修复尚未跑最终验证**；须全量387／模块6浏览器／1000人CSP重启专项及最终打包复核后才可提交部署。原站源码未改，无需重跑其已全过199项；最终静态build须保持原候选SHA。
- 修后全量sh_1b22a1bdb001ngf3esh0bzSG0v已**43文件387/387通过**，包含先失败的上传／删除回归；最终build／typecheck及两原Function静态隔离、Netlify真实3ZIP打包、diff检查均通过，客户端chunk文件名保持候选不变。**当前唯一后台sh_1b22a50bf001g34TtKu13oE8Jn**串行复验模块6浏览器→1000人原CSP／四卷／服务浏览器重启；等自动通知、不轮询或改被测内容，无其它后台／子agent。尚未暂存、配置环境、提交或发布。
- **最后后台sh_1b22a50bf001g34TtKu13oE8Jn已6/6及1000人专项全部通过**：4卷各35页／250人，10,274,860／10,207,372／11,073,876／11,020,938bytes，生成14.2–15.9秒；原CSP0违规／页面0错误／外站0请求，服务浏览器重建及密文不改写通过。最终Netlify ZIP855,219bytes／217项，确含新发布lease／失败删除逻辑和pngjs，无fixture／原件；检查脚本初次因要求保留注释及randomUUID重命名而误断言，实读bundle按真实esbuild命名复核通过，未改应用。全部本机门禁完成，不再开发。
- 当前无后台／子agent；客户端27个JS/MJS/CSS，主index-CaajFTws.js SHA3f9f7b8b100cef79f3b6b91a35573485ff347fd0b8ab3b0974680f77fc008735。下一动作按授权安全设置仅本模块production/Functions环境，精确暂存／秘密排除，test→main正常推送，等待正确commit生产ready并只读核验。原安全审查未提交工作继续独立保留，生产PDF仍由admin明确上传。
- **环境配置待排障（未成功，不标已设置）**：netlify-cli27.16.2的env:set以0退出但无输出，复读Functions scope仍无TEMP键；未打印／写入任何随机密钥。OpenAPI实查body需`body`而非swagger参数名`env_vars`，后者首次400。正确createEnvVars（准确site，account ID或其slug，Functions或全scope，非秘密enable=1）均403，尚不能断言是套餐还是权限；不改套餐、不绕过权限。现有原账号env保持。getSiteEnvVars便利方法路径重复/api/v1导致404；getEnvVars按account ID正常返回空数组。下一步只核实403具体原因／原站use_envelope和受控CLI授权能力；没有提交或生产部署，不将环境未启用状态交付为已可签。
- **环境排障已解决、配置已成功**：使用既有CLI授权的Netlify API读取403实际消息为“Upgrade your Netlify account to set specific scopes”，原use_envelope=true／nf_team_dev。按当前套餐正常支持的默认all-scope创建production两新键（省略scopes字段，实际builds/functions/post_processing/runtime），不升级／计费／绕过权限。密钥CSPRNG在内存生成，未输出／落盘；复读确认64hex及enable=1，逐项比较原环境变量完全不变。README／DEPLOYMENT／CLOUD_DEPLOY记录受控构建也可读的边界，必须扫描实际密钥排除客户端并匹配线上27个产物SHA。未提交或部署，下一步精确暂存＋最终扫描→test→main。
- 已精确暂存**40个本模块文件／必要文档**；PLAN／STATE通过单独索引blob仅加入Phase34段，上轮安全审查段和docs/README／报告留在原工作区、无删除或覆盖。最终索引40＋dist28文本高置信秘密0／实际production密钥和CLI令牌原字节0命中，原件／私有资料／测试产物排除0异常、cached diff --check通过；全部本机门禁完成。下一动作正常commit/push test，核生产仍原deploy，再main快进push并watch；没有后台／子agent。
- 应用提交**d777e81**已正常push test；随后CLI原production仍6aeb3f5e…／838a4cb ready，main／allowed=[main]，匿名原入口SHA及账号保护均未变。为不切换／覆盖当前工作区中上轮未提交安全审查内容，将使用批准temp中的独立main工作树仅做ff-only合并与正常push，主会话保持原test目录。环境已配置但旧生产代码不使用本模块键；尚未main发布，无后台／子agent。
- **应用d777e81已正常ff-only合入并push main**：独立工作树`C:/Users/DELL/AppData/Local/Temp/opencode/flamescion-main-release-10043`只承载main，主目录仍test且上轮未提交审查工作完整保留；无force/reset。**唯一后台sh_1b23809620011KdsQOMygDqo9M为Netlify watch**，等待自动通知、不轮询，不再改源码或发新构建。下一步确认正确完整commit的published ready／原site与cron，再运行_temp/scripts/verify-live.mjs只读核验；不将watch旧ready当新部署完成。最后仅文档[skip netlify]同步test/main，并在clean确认后移除该临时main工作树（非用户素材）。
- watch已完成，CLI确认**新Production 6aee22cfd4643d27371fba35 published ready**，完整commit d777e81b6f44e819586ea773f3c254e951c0b885，main／production／allowed=[main]，publishedAt2026-11-06T18:56:41.303Z，每日cpt-refresh／0 0 * * *保持。**当前唯一后台sh_1b239900b001oN9GyflPj2Ygd6**执行模块verify-live只读核验（27代码原始SHA、路由／CSP、独立启用及匿名管理401、原账号／320px入口／原件404），等自动通知、不轮询；源码与最终dist未改、生产业务写入0。未收核验结果，不提前称公网验收全过。
- 上条公网核验已完整通过，结果已提升至当前有效摘要；没有应用改动或再次生产构建。最后只同步记录并清理本次辅助发布工作树，不重新执行开发、初始化或收集真实签名。

## Phase33 / 2.5.1（已发布，主资源／界面／保护核验通过）

### 当前有效摘要（优先于下方过程旧待办）

- **2.5.1已正常提交test→main并发布原站。** 应用`838a4cbff56bce04c1ea1a8ca26b2a26befb3136`，Production `6aeb3f5e8b23e4e6baf4f187` published ready／publishedAt `2026-11-04T14:21:39.565Z`，原site／main／allowed=[main]与每日cpt-refresh保持。用户本轮明确授权“请提交上线”，无子agent。原账号／密码／隐私／业务／计费与用户素材未改，无真实账号登录或生产业务写入。
- 四项功能、五语言／两手册／README／2.5.1及369单测、199浏览器（local158／cloud15／accounts26）、build／typecheck、两Function隔离、四preview／跨重启、launcher13／Excel22／生产audit0均完成通过；源码自最终build未改。
- **公网全部22JS/CSS与dist逐字节SHA精确一致**；国旗／许可／SVG安全检查通过。匿名账号保护及管理401、公告／动向公开白名单、CPT66记录、中德320px手册、唯一最新v2.5.1及全部新文案通过；两模型独立120秒真实渲染、展开后可见原作者／测试标识／HI通过，页面错误0／写请求0，已实际看live-2.5.1和qkiana截图。
- **核验限制如实保留**：默认30秒verify-live受大地图下载慢而失败；独立120秒／仅传输错误重试通过全部22代码资源，但215校徽逐图远程检查在Manchester连超时3次中断，不能称全部215公网核验通过。校徽素材本轮未改，本地215一致性和浏览器全套已过；未发现哈希错配。原失败记录未抹去，默认脚本超时未改，仅新增错误文件名上下文。临时浏览器selector／折叠署名误用innerText问题已按真实dialog及展开details修正后通过，不改应用或放宽断言。
- **8份发布记录／核验日志提交`32d14e986d51ae6e581dc6e0ec23c82b4d714ad3`已用`[skip netlify]`同步main／test，已回test；CLI确认Production仍为应用838a4cb／6aeb3f5e8b23e4e6baf4f187 ready，每日cron保持，没有重复生产构建。** 索引8＋22dist文本高置信重扫0命中／排除0（非绝对秘密保证），原素材未提交；工作区追踪文件干净。本次最后仅STATE记录已完成收尾，同样[skip netlify]同步。当前无后台／子agent，功能与部署无待办，全量校徽公网核验的网络限制保留在ACCEPTANCE，不重复发布。恢复时先查Git和Production，不据下方历史断点重启开发或部署。

### 公网核验过程（下方旧断点由上方摘要覆盖）

- **最新：Production `6aeb3f5e8b23e4e6baf4f187` published ready**，publishedAt `2026-11-04T14:21:39.565Z`，完整应用commit `838a4cbff56bce04c1ea1a8ca26b2a26befb3136`正确，原site／main／allowed=[main]与每日cpt-refresh=`0 0 * * *`保持。watch后台已结束，不重复部署。当前main仅发布状态文档尚未提交，源码和dist均未变。
- 两次公网2.5.1 match-dist均入口JS／CSS及入口引用chunk SHA全匹配，但后续静态chunk GET出现30秒超时；后台`sh_1a6f2c495001Iv0h8vNHC6CAKY`已失败结束，模型检查因此未执行。未改超时或将失败当通过。只给verify-live静态chunk循环加具体文件名错误上下文（核验辅助脚本，应用／dist不改），下一步用相同标准定位准确失败资源；当前无后台／子agent／生产业务写入。
- 错误上下文已定位SailingGlobe-DrRxAPV0.js（约1.05MB）。独立120秒只读GET实际200／br，头5.07秒、完整下载28.816秒、1,051,550bytes且SHA `48392448787b843a123ef39b10713f26d73aad4b8ad81afc52eabb2a5f1eacf5`精确匹配dist；另一curl HEAD30秒0字节超时，证明公网传输波动／慢链路，不能冒称原30秒全过。应用／默认脚本超时仍不改。下一步独立120秒网络窗口执行原verify-live全部原始断言（仅本次进程的30秒网络signal替换120秒，明确区分原30秒失败），然后两模型120秒只读检查；安全／隐私／页面错误／写请求断言原样保持，不改账号或业务。
- **当前唯一后台`sh_1a6f83fee001uXj6nDkjFJamR9`**：上述独立120秒全资源／公共API／中德320px／最新版本与手册原断言，成功后独立120秒两模型；等待自动通知，禁止轮询／sleep／并行浏览器／修改被测脚本和源码。尚未收结果；下一动作按成功结果完成截图人工查看与8文件左右收尾（新增verify-live仅错误上下文日志，docs-only [skip netlify]提交以避免新部署）、同步main/test回test并核Production保持；若失败先处理实际错误，不伪造通过。无子agent，原生产业务未写入。
- 上条后台已失败结束：Globe通过后，SailingMap-Dlpt010i.js读取途中UND_ERR_SOCKET／other side closed（不是哈希或安全断言失败），两模型仍未执行。下一步独立只读网络验证采用每GET独立连接／120秒／最多3次**仅传输错误重试**（HTTP状态／内容／哈希／隐私断言不重试或放宽），执行原verify-live全部断言后模型检查；默认脚本30秒仍保持，失败记录不抹去。当前无后台，应用838a4cb与生产deploy不变，不重新部署。
- 独立120秒／仅网络重试运行已结束：**全部22JS/CSS逐字节SHA与dist一致，国旗／许可／无主动SVG检查通过**；215徽的逐图网络核验在Manchester遭3次连接超时而中断，未发现哈希不符，不冒称全部215公网核验完成。频繁ECONNRESET／10秒connect超时为本机到Netlify传输问题，继续全图重跑会阻塞关键接口／UI检查。下一步独立运行公共API保护、2.5.1最新提示／双语320手册和两模型只读浏览器，记录全图公网核验因网络受限；本地215图一致性／完整199浏览器均已过。无后台／子agent，不改应用或重新部署。
- **独立公共API只读检查已通过**：账号enabled／initialized=true、account=null，匿名data／五个管理入口401；公告／动向／更新元信息公开白名单、CPT66准确数量和时间正常。随后浏览器已找到并读到唯一v2.5.1及四项新文案，但确认按钮错误限定在latest-release-notice内容div内（按钮实际在外层dialog）导致脚本超时；需按既有verify-live的dialog作用域点确认，仅修临时检查脚本selector，不改应用／超时。手册和两模型尚未执行。当前无后台。
- 下一步收该后台实际结果：失败先处理网络／具体断言，不能放宽安全要求；成功后实看live-2.5.1.png与qkiana截图、更新7份左右发布文档，docs-only [skip netlify]提交同步main/test回test，CLI确认Production仍应用838a4cb，不重复构建。

### 发布过程记录（以下旧断点由上方当前状态覆盖）

- **用户最新明确“请提交上线”**，覆盖下方早期未授权边界；现获准正常commit／push test→main→现有Netlify生产及公网只读核验。无子agent授权，不改生产账号／密码／隐私／业务／计费，不发测试数据。Git实查test／main／origin两分支仍b2e7180，fetch成功；369unit／199browser／四preview及最终dist验证保持，不需重做开发。
- **当前发布断点：应用`838a4cbff56bce04c1ea1a8ca26b2a26befb3136`已正常push test，再确认旧生产原JS／CSS／匿名401与CLI旧deploy完全不变后，main从b2e7180快进并正常push成功。** 无force／reset，当前main；索引36文本＋22dist文本高置信扫描0命中、排除0，原素材及产物未提交。源码／最终dist未改。
- **唯一活跃后台`sh_1a6efa53f00114XiuOHzNlYv1N`**：Netlify CLI watch等待原站生产发布，等自动通知不轮询；无子agent。尚未核实新deploy ready或执行2.5.1公网match-dist，不能标上线核验完成。下一动作收到watch结果后CLI白名单查正确完整commit／published ready／main／allowed=[main]／每日cpt-refresh，再verify-live --match-dist及独立120秒两模型只读核验，最终发布记录[skip netlify]同步main／test回test。
- 发布实查：CLI原site／main／allowed=[main]、旧Production6aead3d618e8ceb5b2e89462 ready／应用741b6d9／每日cron未变。verify-live已改2.5.1发布与手册关键词（只改核验脚本，不改应用或dist）。下一步旧生产只读baseline→明确暂存36候选文本（以Git NUL实数为准，排除原素材与产物）／索引扫描→正常commit／push test→确认旧生产未变→main快进push／原站ready及正确commit／cron→match-dist与两模型只读核验→docs-only [skip netlify]同步两分支回test。当前无后台／子agent，未提交／push／部署。
- 旧生产baseline首次原JS／CSS全部SHA与2.5.0记录精确一致，随后公共API GET出现UND_ERR_CONNECT_TIMEOUT（网络连接超时，未改测试或当作通过）。正在用原命令复核；最新应用dist哈希保持、verify-live node --check与git diff --check通过，未改应用。先baseline成功再提交／发布。
- **旧生产2.5.0只读baseline原命令复核完整通过**：原JS／CSS哈希完全一致，账号保护／匿名401、中德320px及版本记录正常，页面错误0／生产写入0。已明确暂存36个本轮文本（含5新文件及verify-live），cached diff --check通过，未暂存追踪diff为空，原Pets／Schools／root两原图及产物未暂存。下一步索引最终扫描→正常commit和push test，再核旧生产未变后main快进发布。无后台／子agent。
- 四项功能及五语言／两手册／README／2.5.1候选均已实现；完整369/369单测、build／typecheck、两Function独立隔离、22JS/CSS／215PNG静态一致性、launcher13、uv Excel22、生产audit0通过。应用自index-CQHRanWX／CSS-Db3TMtzn最终build后未改。
- 定向浏览器phase32＋performance9/9已通过；phase33四项＋information／manual-stage **13/13最终复跑通过**，正确日语条件已修，无安全／布局／超时放宽。已实际看de320／1440等待select和受限详细最终明文大卡截图，普通行仍隐藏，控件完整。A0实际旧目录读取不写→配置取消→选择保存→刷新／深蓝白字浏览器用例定向1/1及最终全套均已通过。
- 首轮smoke旧custom断言与新增duration状态冲突已解决：保留原custom首项断言，补先确认duration001→切回custom002，并严验原waitingOrder／业务时间／programs不变；仅修测试衔接，不改应用／超时。最终完整复跑已全部通过，见下条。
- **最终后台`sh_1a6731943001V9ulrvc5WWwdnS`已自动成功结束**：修后accounts-preview、完整cloud15/15／accounts26/26／local158/158（共199浏览器）、preview／pets-preview／cloud-proxy全过。新增等待偏好与最终身份／分享明文／撤销恢复跨服务浏览器重启、duration→custom原waitingOrder／业务时间不变均已实际通过。THREE日志是既有WebGL故障恢复预期测试，全部158项通过；未改应用或放宽安全／超时。
- 当前test全部改动未提交／未暂存，无push／main／部署授权，无子agent。线上2.5.0及原生产账号／密码／隐私／业务／计费不动；原Pets／Schools／root两QQ图不纳入。最终35候选（含5新文件）＋22dist文本高置信凭据／JWT／私钥／冲突／私人路径扫描零命中、排除项0，不是绝对秘密保证；diff --check与smoke语法通过，JS／CSS SHA仍精确等于最终build，lock仅根版本两处变化。
- **功能、五语／两手册／README／版本与完整隔离验收均已完成，最终审查已通过。** PLAN／ACCEPTANCE／README／CHANGELOG／CLOUD_DEPLOY已同步“验收通过、未发布”；下一步仅向用户汇报。本轮无未完开发或测试，无后台／子agent。没有push／main／生产授权，保持test未提交不发布；后续只在用户另行要求时进入提交流程，不重跑或重复发布2.5.0。

### 开发过程记录（下方旧未完项由上方覆盖）

- 用户新增四项：A0彩票难度；等待独立自定义／编号／长度／Offer获得顺序；删除拒信结束日提示；最终专业大卡在详细模式明文、撤销后恢复隐藏；懒加载提示改“存档已保存，加载中...”。已写PLAN Phase33。本轮没有明确push／main／生产发布或子agent授权，不沿用2.5.0授权。
- 已重新优先读取PLAN／STATE当前进度与AGENT／AGENT_LIMITS，Git实查test同步origin/test，追踪工作区干净，仍仅原Pets／Schools／root两原图未跟踪；全部保留、不提交。2.5.0已发布并收尾，main／test的收尾提交b2e7180，生产应用仍741b6d9／6aead3d618e8ceb5b2e89462；不要重发旧版。
- 排序实现口径已向用户说明：等待长度长→短，Offer获得时间早→晚；时间排序Offer置顶、并列优先度→序号，拒信整体置底。默认自定义不覆盖原waitingOrder；新排序偏好必须可选严格存档／投影／不改业务时间，自动模式不能改写自定义顺序。隐藏优先度仅比较安全投影值。
- 关键隐私设计：不能直接让selected Program整行跳过restrictedDetail，否则主表等其它面也会明文且可能公开额外数据。应增加**投影专用最小最终Offer身份字段**（或等效白名单）仅供FinalProgramCard／总览大卡使用；只含选定真实Offer的校名／中英文专业名／公共准确校徽ID，ID按投影映射，不含私有目录、URL／备注／费用／优先度等。私人备份禁止伪造此投影字段；撤销后返回中彻底移除，UI不得缓存旧例外。正常列表保持原隐藏设置，分享详细同边界，不授编辑。
- 当前只修改PLAN.md和STATE.md；**尚未改应用／版本／文档正文或新增测试，package／dist仍2.5.0**，未执行本轮验证、未commit／push／部署。活跃后台／子agent：无；阻塞：无。上下文较长，先落盘新任务，禁止据旧上下文误用上轮发布授权。
- 下一步第一个动作：实读src/data/programs.ts的DIFFICULTY、src/lib/customization.ts旧目录补内置逻辑、src/lib/waiting.ts与WaitingPanel、src/lib/detailAccess.ts／types／domain／cloud及server/handler、FinalDecision的FinalProgramCard和Deferred。先实现A0兼容与等待排序纯函数／schema及单测，再实现仅最终大卡最小明文投影／撤销，最后UI／五语／两手册／README／2.5.1和完整隔离验收。
- A0首个小步已写：src/data/programs.ts新增A0（显示“A0 彩票”，深午夜蓝#26365F，位于A1前，原22种子不动）；customization先验证完整旧目录再补A0，保留已有A0自定义label／color；新增src/lib/phase33.test.ts两项覆盖颜色／自然排序／旧档补项／自定义不覆盖／坏档拒绝／不改时间。**尚未验证**。
- 首次定向测试未能启动：本机node_modules实际缺少vitest／vite／plugin-react／opencc；npx因此临时取得vitest5.1.0（非项目锁定5.0.5）但配置依赖无法解析，测试尚未运行，不能标应用失败或通过。尚未更改package／lock；需先实查依赖目录，再按现有package-lock恢复依赖（不升级版本），用npm test调用本地锁定工具验证。活跃后台／子agent：无。
- **续接小步**：npm ci --no-audit --no-fund按原lock恢复109包成功，package／lock未改；锁定Vitest5.0.5的phase33＋upgrades定向**7/7通过**，依赖阻塞已解除。未批准任何新install-script。
- 新核心已写、尚未验证：types／waiting新增可选严格waitingSort与四模式纯排序（Offer优先／拒信最后／缺失和未来末／优先度→编号）；domain支持偏好且不改waitingOrder；finalDecision／detailAccess／cloud新增仅受限响应可接受的最小finalIdentity白名单，普通行继续隐藏，FinalProgramCard独立取身份／公共校徽，Deferred改新提示。还没接等待select／删拒信句，没加新排序和投影测试；五语／两手册／版本／完整gates均未做。当前无后台／子agent，未commit／push／部署。
- **上述核心＋UI小步已验证**：WaitingPanel四模式select、只读临时排列／所有者偏好保存／仅custom可拖动、删拒信指定句与响应式CSS已接；phase33新8项连final／waiting／privacy共**30/30通过**，typecheck通过。初测两失败仅fixture未经过parseBackup冻结归一化，改为先真实解析fixture后原断言通过，无业务时间代码放宽。
- 两手册改用release251Guide（保留旧250历史）；phase33英日德＋构建繁体、确认框最小身份公开提示与package／lock2.5.1、README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／品牌说明候选同步，无新依赖。accounts现43/43通过，含最小投影／普通行隐藏、私有伪造400／无写权限／跨账号、撤销移除例外；smoke-accounts已补等待偏好不改时间／跨重启与分享大卡／撤销检查，尚未运行（新sharedPage还应加returningVisitor，避免当前版本弹窗干扰）。
- 新release251单测剩1失败：把日语汉字误判中文，需将无汉字检查仅限en/de（相同错误也写在新phase33浏览器）。繁体断言已按既有OpenCC输出“存檔已保存，加載中...”校正；其它12项手册／元数据测试已过，尚需最终重跑。
- **当前唯一后台`sh_1a66b3320002NzLwcxMFK55s3m`**：phase33＋phase32＋phase28-performance共预计13项定向浏览器，等待自动完成、不轮询，期间不改被测src／e2e；可更新文档。已知新phase33五语用例ja可能因错误汉字条件失败，先收通知再修。最终完整unit／三浏览器／build／Function／四preview／launcher／Excel／audit均未做，dist仍2.5.0，未commit／push／部署。无子agent，生产不动。
- 上述后台已自动结束：**11/13浏览器通过**，包括排序实际顺序／独立持久化／业务时间／readonly不写、最终大卡明文／普通行隐藏／刷新／撤销恢复、旧决策鼠标触控／两宽五语、新加载／失败重试；仅新两宽五语测试把正确日语汉字判为中文而失败。已把无汉字检查限en/de，ja新增精确“待機の並び順”检查；单测同修，不改应用或放宽布局／隐私／超时，待复跑。smoke新sharedPage已加returningVisitor。当前无后台／子agent。
- **最新完整单测42文件369/369、build／typecheck、两Function独立隔离及静态资源检查已通过**。候选index-CQHRanWX.js647,920bytes／Nodegzip185,978／SHA `df7bc1d916bc37bed34f6ce9073e3d55966d73cd27f141e9cadced9ad21f11d1`；CSS index-Db3TMtzn.css81,044／SHA `8d282360bf1a0e911251bfbd4b570543ff0affeb40de4335fa27cfaed1d99cd8`。22JS/CSS、215PNG与258主题正确，无新依赖。launcher13、uv离线Excel22、生产audit0均通过。35候选文本＋22dist文本高置信凭据／JWT／私钥／冲突／私人路径预扫0命中（非绝对保证），未暂存。
- **当前唯一后台`sh_1a66e631d001AVYGrXYSVCyhE5`**：phase33四项＋information／manual-stage，复核日语条件修复和新两手册。等待自动通知、不轮询，期间不改被测应用。完整三套浏览器和四preview／跨重启尚未跑；smoke-accounts新共享页浏览器检查尚未执行。下一步接该结果并实看新de320和final截图，然后补A0实际配置选择浏览器（如需）、运行最终完整cloud15→accounts26→local157左右→四preview串行，任一失败停止实修。源码自最后build未改；无子agent，无本轮commit／push／main／生产发布授权。

## Phase32 / 2.5.0（已发布并核验）

### 当前有效摘要（优先于下方过程旧待办）

- **功能、文档、完整隔离验收、test→main发布及公网只读核验均已完成。** 用户授权范围内三项功能、双手册／README／五语言落地，无新增依赖或技术栈，无子agent。
- 最终**359/359单测、local153/153＋cloud15/15＋accounts26/26共194浏览器**、build／typecheck、两Function隔离、四preview／新增最终选择／拒信／政策对象跨服务和浏览器重启、launcher13、uv Excel22、生产audit0全部通过。最后后台`sh_1a536f898001Ggw4HTbhf6XuK1`已自动成功结束；THREE错误是原故障恢复用例预期路径。无活跃后台／子agent。
- 应用与dist自最终index-DXcDaCie.js／CSS index-FRFbd3VC.css构建后未改；入口SHA `2d0ae5e7b272b9e1606f0c72aa3c3c147106f216dbd4cf22b3ca2de47e271427`，CSS SHA `2bd9ce9477aaa49e50e830aa5fbb5973bbf977c03fec3ab16aadcee9eb2352c0`。22JS/CSS、215PNG；两手册／README／5语言／2.5.0完成，无新栈。
- 生产2.4.1只读baseline已通过（旧JS／CSS／账号保护保持，错误0／写入0）；CLI原site／main／allowed=[main]／Production6ae9e817…f395355 ready／daily cron保持。未访问真实账号或写生产新闻／申请／密码／隐私／计费。
- 应用 **`741b6d9ea3be69558a2c8304f9050f5d5d6208b5`** 已正常push test；CLI及HTTP确认旧生产不变后，main从7f24db7正常快进push，无force／reset。**Production `6aead3d618e8ceb5b2e89462` published ready**，publishedAt `2026-11-04T06:42:52.124Z`，完整commit正确、原site／main／allowed=[main]保持，cpt-refresh仍每日`0 0 * * *`。
- **新版verify-live --match-dist完整通过**：22JS／CSS和215PNG全部逐字节匹配dist、旗／QQ／许可来源正常；2.5最新单条提醒／历史、两语320px说明书、账号初始化保护／匿名管理401、动向与公告公开白名单均过，页面错误0／生产写入0。美国新闻现scope=schools、usa-universityofwashington（Seattle）、version3；英国scope=country、version2；两则原正文／publishedAt未改，纯读取规范化、无新闻库写入。CPT公共成功时间已为2026-11-04T00:01:11.185Z，未手动调用定时任务。
- 原`--pets`20秒公网冷加载仍超时，不修改或冒称通过；独立120秒只读检查已确认Focalors／琪亚娜均渲染、测试标识／原作者／HI正常，错误0／写入0，已实际看公网德语320px及琪亚娜截图。
- 功能、验证、发布无待办。7份发布文档（README／CHANGELOG／PLAN／STATE／ACCEPTANCE／CLOUD_DEPLOY／品牌说明）使用`[skip netlify]`同步main/test，工作结束回test，避免重复生产构建；恢复先实查Git与上述Production，不按下方历史断点重启开发或重复发布。无活跃后台／子agent／外部阻塞，原账号／密码／隐私／申请／计费与用户素材保持。
- 应用提交前明确暂存52个本轮文本文件，cached diff --check通过，未暂存追踪diff为空；索引52＋dist23文本高置信凭据／JWT／私钥／冲突／私人路径扫描0命中，排除0，原Pets／Schools／root两图和产物未提交。不作绝对无秘密保证。

### 开发与验收过程记录（以下旧未完成项已由上方摘要覆盖）

- 用户已授权三项功能、两本说明书／README更新，验证无误直接main与原公网；无子agent授权。原账号／密码／隐私／申请／计费不变，仅两则真实动向涉及对象修改获准。
- 已依次实读PLAN／STATE全文、AGENT／AGENT_LIMITS，Git实查test同步origin/test，追踪文件干净，仅原Pets／Schools／两QQ原图未跟踪，保留不提交。2.4.1已完成，不重复发布。
- 已核查WaitingPanel／waiting、App／Overview／OfferView、domain严格备份／serverStamped／公开Offer白名单／detailAccess、NewsFields／news服务端。现拒信会删除等待、无最终决策字段、旧无color回退蓝、动向无涉及对象，确需修改。新增规格已写PLAN Phase32。
- **核心已实现，非最终验收**：可选finalDecision严格Offer引用／独立排序放弃／最终选定／撤销、ID隐私投影、Offer公开白名单只传selectedId（不传放弃或顺序）、真实录取变更／删除／清空清理，serverStamped仅最终选定和撤销更新账号业务时间。FinalDecision菜单数字、指针浮卡＋占位／FLIP／键盘排序、金光候选／红色二次确认、最底部二次撤销；大卡／较大校徽／总览Offer总数／录取模式、红金主题与有限无声自动烟花／reduce静态均已接。公共Offer可选offerSchoolId仅白名单传本Offer准确身份、不传私有学校目录。
- 等待无显式color时默认准确主题，原显式色不改；灰起点有徽、拒信深灰置底／黑白徽／过程天数，真实拒信冻结服务器标记日、旧拒信无结束日不猜。普通卡与拖动浮卡规则已同步，原Offer冻结仍保持。
- 动向schema／前端已写：scope国家／学校、1–50已选地区知识库准确ID或手填校名、服务端地区／长度／去重／纯文本校验，投稿与admin共表单。新增258条精简newsUniversityCountries索引及生成脚本，不将完整排名库拉入首屏；LatestNews改懒加载。生产只读GET已确认准确两ID：美国4bcd28b5…版本2／西雅图，英国3a91dd37…版本1。server/news250为精确ID＋原版本／时间／全文guard的幂等纯读取兼容迁移（美国→usa-universityofwashington、英国→country，更新派生公开版本），零匿名写入、明确后续编辑优先；下次已有授权管理CAS写时存规范记录。无生产申请或新闻写入。
- **已实测**：首轮typecheck通过；完整353/353单测通过（这是增加news／server新测试、offerSchoolId等最后小步之前，不能当最终）；e2e/phase32前三项**3/3通过**：放弃／取消／置底、排序取消／独立保存不改时间、指针浮卡实际拖动、红色确认取消／确认、刷新最终选择、烟花、最底撤销取消／确认、灰／黑白徽／拒信用时、隐藏身份和只读无写入口、录取大卡／reduce。
- 新增或主要修改：src/lib/finalDecision及test、components/FinalDecision、WaitingPanel／Celebration／Dashboard／OfferView／App、types/domain/detailAccess/AdvancedAdmin/server handler与tests、news前后端／new250／生成索引与脚本、styles、e2e/phase32。两手册／五语／README／版本**还未更新**（package和dist仍2.4.1）；最新news tests／offerSchoolId后尚未重跑单测／typecheck。
- 下一步第一动作：typecheck＋news／handler／finalDecision定向单测，补账号级隔离／公开品牌投影和动向UI单／多选／手填／地区清理／纯文本／投稿私审浏览器；五语言及两手册／README／2.5.0同步，补320px真实截图、触控／跨重启。旧等待默认蓝／灰无徽／拒信移除等断言需要按新规格定点同步，不能放宽安全要求。最后完整gates→test→main→公网及两新闻准确对象只读核验，尚未commit／push／部署。活跃后台／子agent：无；外部阻塞：无。
- **后续小步已完成（覆盖上条待办中对应部分）**：新news／handler／finalDecision四文件55/55定向、typecheck通过；新增release250Guide／phase32三外语完整UI和错误／双手册共享8段，package／lock2.5.0、README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY候选同步，无新栈。原现行手册“拒信移除”已替换，历史release不改。
- 新五语＋两手册定向浏览器首轮14项13过，320px最终菜单测试因has选择器同时命中父等待dialog与子决策dialog失败（非布局）；改为直接子节点:has(> .final-decision)，单独320px五语**1/1复过**。其它13含core3、desktop五语、两手册／记录／舞台均过；已实际看德语320px最终菜单（金边／数字／校徽与按钮无横溢），desktop截图被下一次Playwright清理，需后续重生成查看。
- **账号动向定向3/3浏览器通过**：单校→多校／手填、取消地区清理、私审草稿折叠／恢复、admin再编辑发布、Seattle准确身份／非St.Louis、纯文本不执行和无投稿人、五语320px控件均在边界／草稿保持。已看德语320px新院校手填截图。两套browser运行均已结束。
- 新文案后完整unit首轮**353/356**：一处真实安全问题为公开offerSchoolId复制任意private knowledgeId，已改只允许258公共知识库ID（src/lib/schools公用白名单），保留原隐私测试不放宽；公开日志“平台管理员”触发原禁止内部词，已把公开文案改“投稿与审核”；旧release241当前版本断言改为保留历史241，新增release250当前／双手册／全词典测试。新增accounts最终选择／CAS／跨账号／隐藏ID／仅公共精确校徽测试和news授权对象断言。**这些最后修复及新增测试尚未跑**。
- 新smoke-accounts已补：UI选定001、排序003→001／放弃003、004拒信保留，跨真实服务／浏览器重启后检查最终选择／脱敏ID／拒信冻结，UI撤销再检查原等待色／顺序／费用等；动向已加Seattle＋手填并跨重启。verify-live已更新scope严格公共白名单、两篇准确对象／旧正文、2.5发布与手册关键字，尚未执行新版脚本。
- e2e/phase32新增真实320触控取消／再次拾起（尚未跑）及最终工作台截图；phase29用显式sky继续证明非默认色无图、灰徽改可见，phase30取消后默认学校主题与不写color，phase15拒信保留断言已按规格同步。还须独立跑这些定向、修真实失败并看最终大卡，再build／全单测359左右及完整三浏览器／四preview、Function／launcher／Excel／audit／最终扫描／test→main→公网。
- 当前未commit／push／部署，生产仍2.4.1，未操作真实账号或新闻库写入。所有后台／子agent：无。**下一步第一动作：重跑完整unit＋typecheck（验证3修复及新增账户测试），再phase32＋29＋30＋15定向浏览器；后续冻结候选跑完整gates。**
- **最新验证和修复（优先于上条）**：新增账户用例最初把PUT响应与GET含authenticated／visibility响应整对象比较，已按实际GET包装精确断言（不弱化data／revision）；另一次旧PBKDF分享注销5秒在并行typecheck时超时，未改密码强度或超时，独立完整重跑**40文件359/359单测通过**。typecheck／两个smoke／verify脚本node --check通过。
- phase32＋29＋30＋15定向20项**19通过、1真实触控取消bug**：setDraft函数式回调稍后读取已清空drag.current导致崩溃。已先捕获held再使用held.initial，不改断言；弃选浮卡底色也按灰色同步。完整phase32 **6/6复跑通过**（鼠标／键盘、320真实touchCancel／重复拾起、五语言两宽、最终／撤销／只读／录取）。已实际看最终红色总览＋校徽＋Offer总数与烟花工作台截图、德语1440／320决策截图，控件和文案正常。最新该UI小修后需最终build／全unit与完整浏览器。
- 新动向3/3账号浏览器此前已通过，smoke跨重启／verify最新版脚本尚未执行。下一步冻结应用，最终build／359unit／Function→完整local153＋cloud15＋accounts26预计194浏览器及四preview／跨重启；任何失败先读trace实修。再launcher13／uv Excel22／生产audit／秘密及产物扫描、只读生产基线、明确暂存（排除Schools／Pets／root两原图）→test→main→原站发布及新版verify-live只读核验。当前无后台／子agent，未提交推送或部署。
- **最终候选build／typecheck、359/359完整单测、两Function独立隔离、215徽资源一致性与diff检查全部通过**。应用自此冻结，无真实失败不改源码。入口index-DXcDaCie.js 656,577bytes／Nodegzip188,410／SHA256 `2d0ae5e7b272b9e1606f0c72aa3c3c147106f216dbd4cf22b3ca2de47e271427`；CSS index-FRFbd3VC.css80,896bytes／SHA `2bd9ce9477aaa49e50e830aa5fbb5973bbf977c03fec3ab16aadcee9eb2352c0`；共22JS/CSS，215PNG齐全，LatestNews11.44KB独立lazy，与原校库共享chunk，不拉全排名进首屏。已有地图大chunk警告保留，无新依赖。
- 现准备启动cloud15→accounts26→local153→四preview串行流水线，任一失败即停。运行期不改应用／测试，不并行其它浏览器；可只读复查或运行非浏览器launcher／Excel／audit。完整浏览器／跨重启未完成前不得标最终验收或发布。
- **当前唯一活跃后台`sh_1a51976fc001NOgFyg520omOjJ`**：上述完整cloud→accounts→local→preview→pets-preview→accounts-preview（新增最终决策／拒信／学校政策对象跨服务浏览器重启）→proxy，任一失败即停。等待自动通知、不轮询；运行期不改被测源码或并行其它浏览器。无子agent，尚未暂存／commit／push／部署。
- 并行非浏览器gates已完成：launcher13/13、uv离线Excel22原数据／填色、生产audit0、git fetch通过；两Function和最终359unit已在上方通过。CLI只读再次确认原site／main／allowed=[main]／Production6ae9e817…／f395355 ready不变，每日cpt-refresh仍`0 0 * * *`。
- 已用Git NUL路径精确扫描**50本轮候选文本＋23dist文本**：高置信凭据／JWT／私钥／冲突／私人机器路径0命中、候选排除项0，无未知后缀；原Pets／Schools／root两图未纳入。先前非NUL预扫误将带引号用户路径计数为58，已以本次准确50为准，不冒称绝对无秘密保证。最终暂存后仍须按索引重扫。应用与dist自最终build后未改；目前唯一后台仍上条完整浏览器流水线，禁止轮询。
- 流水线等待期间仅更新ACCEPTANCE最新359／定向／构建结果、README历史默认规则与docs/UNIVERSITY_BRANDING的2.5默认／灰徽／黑白拒信／最终公开身份说明，未改应用或被测测试。现候选文本预计51（增加品牌说明，最终以Git NUL实数为准），最终扫描需包含它。后台`sh_1a51976fc001NOgFyg520omOjJ`仍只等待自动通知、不主动查进度；收到完整结果前不暂存／发布。若失败，先依据通知具体失败trace处理；若全过，运行生产2.4.1只读baseline（不带match-dist以兼容旧scope）后按test→main发布并新版match-dist。无子agent、无其它后台、无外部阻塞。
- **上述完整流水线已自动结束**：cloud15/15、accounts26/26全部通过；local**152/153**。唯一phase27庆祝相邻按钮旧断言仍要求“新建等待记录表”，本轮用户明确中间加入“最终决策”，已仅更新为庆祝←最终决策←新建等待记录表两条精确位置断言，原无自动庆祝／有限／随机／reduce／真实进度宽度和业务不改全部保留。应用和最终dist不改。四preview因任一失败即停尚未跑，无活跃后台／子agent。
- 下一步先定向复跑此phase27项，再四preview／跨重启与最终完整local153（不用重复已过且应用未变的cloud15／accounts26）；所有最终门禁通过才正常test→main发布。候选文本现在预计52（新增e2e/phase27），最终以Git NUL清单为准。未commit／push／部署。
- phase27失败项定向**1/1通过**；四套preview／pets／accounts跨服务浏览器重启／proxy现已**全部通过**，包含新增最终选择／排序放弃／拒信冻结／撤销／Seattle＋手填政策对象重启断言，未放宽任何安全或超时。生产2.4.1 `verify-live`只读baseline也已通过，原JS／CSS哈希与已发布记录完全相同，账号保护／中德320px正常，错误0／写入0。
- 当前只剩最终独立完整local153复跑、最终扫描暂存／发布与公网核验；cloud15＋accounts26／359unit／build／Function／四preview／launcher／Excel／audit均已过且应用未改。准备启动local后台，运行期只读／文档、不改被测源码。
- **当前唯一活跃后台`sh_1a536f898001Ggw4HTbhf6XuK1`**：最终独立完整local153单worker复跑，等待自动通知、不轮询；不并行浏览器／不改src/server/tests。结束成功后直接52左右候选明确暂存／索引扫描→test正常push→CLI确认旧生产不变→main快进正常push→原Netlify watch／正确commit ready／daily cron→新版verify-live --match-dist和两模型只读核验→文档收尾[skip netlify]同步main/test回test。若失败先读通知trace，不放宽断言。无子agent／外部阻塞，未提交推送部署。

## Phase31 / 2.4.1（已发布并核验）

### 当前有效摘要（下方过程记录的旧待办已被本摘要覆盖）

- 215校徽／25用户提供assignment／43缺图、4组明确共用、知识库60×40独立右槽及单行标题、1:50m地图／1421多边形／3072×1536纹理／128×96细分、两手册／README／五语全部完成。原学校／排名／258色／城市和坐标不变，无新依赖／技术栈。
- 最终**347单测、local147＋cloud15＋accounts26共188浏览器、build／typecheck、两Function隔离、四preview／跨服务浏览器重启／proxy、launcher13／uv Excel22／生产audit0**全部通过。JS index-Db5LjZpL.js SHA100ba95858b87f10616ed8b8cfe78f617ffc300d9c6728dce88eaaa50fb80ba0，CSS index-D3y5Vnbw.css SHAdf78080719ade3e67b41e3aa0268e111137043b4b9cc8256d683fd19126e8b71；应用自此冻结。
- 明确暂存67个现存文件（42文本＋25PNG，另删除旧release240测试，commit统计68项）；索引／21dist文本高置信凭据／冲突／私人路径0命中、排除路径0、25PNG SHA全匹配，原Schools／Pets／root QQ与产物未提交。不作绝对无秘密保证。
- 应用提交**f395355**已正常push test；随后CLI及HTTP SHA再次确认旧生产6ae997／60c46f9 ready、原JS／CSS与匿名data401未变，main从1ba8830正常快进并push到f395355，无force／reset。当前分支main。
- **Production `6ae9e817e3971eaec8366b1d` published ready**，完整commit `f395355b96bb7d9c11f0afe756f8abad971fb990`，publishedAt `2026-11-03T13:57:00.482Z`；原site／main／allowed=[main]保持，平台确认cpt-refresh每日`0 0 * * *`，未强制调用。
- **`verify-live --match-dist`完整通过**：全部21JS／CSS和215PNG逐字节匹配dist；来源许可、国旗／QQ、仅当前2.4.1通知、历史与中德320px手册、账号初始化保护和匿名管理401／公告动向公开白名单／CPT66映射正常，页面错误0／写入0。首次TLS断链原命令复核通过；只读脚本旧手册关键字按新版“不遮挡文字或拦截点击”更新（保留真实16%透明度本地浏览器断言），不改应用或生产。
- 原`--pets`20秒在公网冷启动仍超时，未改超时或冒称其通过；独立120秒只读检查确认Focalors与琪亚娜均渲染、署名／测试标识／HI可用，错误0／写入0。已实看公网德语320和琪亚娜截图。生产账号／密码／隐私／业务／计费和用户原素材保持。
- 功能、隔离验收和上线核验已完成，无待开发／部署项；本次最后收尾仅8份文档与只读verify脚本，用`[skip netlify]`同步main／test并回test，避免重复生产构建。恢复先实查Git及Production，不据下方历史断点重启开发或重复发布。所有后台均结束、无子agent／外部阻塞。

### 开发与验收过程记录

- 当前授权：用户新增三项2.4.1更新（Schools素材校徽及共用关系、知识库校徽放大、地图精细度），允许在test开发、隔离验证后直接push main并上公网；无子agent授权，原账号、密码、隐私、业务、计费与用户素材保持。
- 本次续接已重新实读PLAN／STATE全文及AGENT／AGENT_LIMITS；Git仍test，HEAD与origin/test同步，本轮修改未提交（release240.test→release241.test的重命名已部分暂存）。原Pets、root QQ图和`Schools/`保持，不纳入提交。
- 目标共享：Nottingham／Ningbo／Malaysia共用；CUHK／CUHKSZ、HKUST／HKUST GZ、CityU／CityU DG共用。用户提供素材不等于独立免费许可，来源记录必须如实标注“用户提供／未独立核验”，不得伪造Commons许可或把用户素材纳入代码许可。
- 已实际逐图查看21份Schools图像；选择20文件对应25个目标ID（24新增＋Nottingham替换），HKU采用完整盾徽，不采用重复横版。已执行adopt-user-branding --accept-reviewed和generate-university-branding，现215校支持／43缺图，其中25份用户提供、190份Commons，215PNG总3,643,750bytes。共用组独立路径而字节相同；生成联系表已实看。原图不提交，逐图原SHA和未核验许可如实记录。
- 地图已生成Natural Earth 1:50m陆地1421多边形／1,024,665bytes，原27063城市／270地区不变；renderer现3072×1536纹理、128×96细分。知识库校徽现60×40显示区／68px右预留；`.has-mark`的40px min-height仍需结合“不增标题行高”要求复核，不把测试通过等同人工视觉完成。
- 版本package／lock／APP_VERSION现2.4.1；release241Guide、两手册、phase31译文已接入，release241.test已重写；README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY与品牌／地图来源文档已写候选状态。RELEASE_NOTES accepted是候选版本类别，不是已完成验收或发布证据。verify-live与check-release240-assets已改215／2.4.1断言，线上尚未执行新版检查。
- 上一轮实际验证：typecheck通过；完整37文件345/345单测通过；phase29＋30＋31＋information＋manual-stage共19/19定向浏览器通过；build和check-release240-assets通过，21JS／CSS、215PNG与dist一致。该build入口index-BbrJ6K4e.js660,600bytes／gzip191,210，CSS index-Brhm6kBh.css74,911bytes；后续若改应用须重新构建。
- 尚未完成：检查adopt脚本旧拒用字符串展开问题及可重跑安全；补全部共用组／三显示面／Nottingham替换和地图细节专测；恢复真正缺徽但有配色的有效v2 fixture覆盖；实际查看新五语言320px截图并核对标题行高；完整local／cloud／accounts三套浏览器、四preview／跨重启、Function／launcher／Excel／audit／最终扫描均未跑。
- 下一步第一动作：核查adopt-user-branding、phase29／30／31测试与标题CSS，修复真实问题并补缺图v2 fixture；定向验证后冻结应用做完整gates，最后明确暂存排除Schools／原Pets／root QQ及产物→test→main→现有公网只读核验→发布记录同步。正式站仍2.4.0-pre1应用60c46f9／Production6ae997a4350d9af90342bd99；无活跃后台／子agent／外部阻塞，无本轮push或部署。
- **续接小步已完成**：adopt脚本现在同源同SHA重跑不改首次时间／Nottingham旧来源，整批验证后才写PNG；已实际重跑25项，215PNG／总字节不变。旧retiredExclusions字符键已无损还原reason。新增phase31单测2项覆盖共用字节而身份／位置／主题分离、Nottingham替换和许可历史，连phase29／sailingData／release241共12/12定向通过。
- 标题修复：移除40px min-height，60×40徽跨标题及英文名右侧的68px独立槽，英文行也留右空；强化浏览器比较有／无has-mark时实际单行高度与不遮字。新增phase31浏览器覆盖9校全部共享组的三处实际资源、有效v2 Villanova缺徽配色／显式保存／刷新与隐私。
- **最后build／typecheck／两Function隔离／资源一致性已过**：index-BR-JqF0y.js660,600bytes／gzip191,207／SHA ca3a8f1af0516649e228338773ca01de8a6d154b82f19cbfca5b6faf4644a9fc；CSS index-D3y5Vnbw.css74,934／gzip16,530／SHA df78080719ade3e67b41e3aa0268e111137043b4b9cc8256d683fd19126e8b71。SailingGlobe约1.051MB／gzip366KB，SailingMap约1.685MB／gzip646KB（地理精细度确实增加体积，不称轻量）。launcher13／uv离线Excel22／生产audit0通过，diff检查通过。
- 上述完整unit后台已结束：**38文件347/347通过**。phase30＋31实际8项首轮6过／2失败：五语言地图测试总30秒在德语末轮耗尽；9校密集点位中HKUST GZ虽点击定位仍被碰撞规则隐藏。未放宽超时或可见断言。已实看新知识库德语320截图（标题单行、60×40右徽无遮挡）与高精地图desktop；定位失败截图证明真实标记排序问题。
- 最新源码修复：SailingGlobe复用仅静态地形的CPU画布，每个renderer仍独立释放GPU纹理；每个ring独立闭合，聚焦学校的标记优先避让，不再被前几个邻近点遮掉。旧BR-JqF0y build不再最终，须重新构建与全量验证。
- 当前唯一后台：**`sh_1a163d74d001Y3yxkqZZkrhN4d`**独立复跑phase30＋31全8项，等待自动通知、不轮询，不改被测源码／不并行其它浏览器。通过后看共享地图／德语320截图、重新build＋unit／Function→完整146 local＋15 cloud＋26 accounts（187浏览器）与四preview串行。launcher13／Excel22／audit0已过；41候选文本＋21dist初扫0高置信命中；CLI只读确认原生产6ae997／60c46f9 ready、main／allowed=[main]和每日cron保持，学校／排名／258色／城市／位置／原22种子与HEAD逐字一致。尚未暂存本轮最终文件、commit／push／部署，无子agent。
- 上述8项复跑7通过／1总时限：共享9校逐个定位可见已过，缺徽v2／单行五语布局均过。trace显示五语地图全部断言完成、清理时累计30秒耗尽，主要有数百次逐控件RPC；已将布局读取批量化，保留每控件边界并新增非零尺寸检查，不加超时／重试。原失败项独立复跑**1/1通过**，全8项已分别复过，完整回归仍待。已实际看共享9校地图和德语320地图截图，图案／完整球体／按钮／来源正常。
- **最新最终候选重新build／typecheck、347/347完整unit和两Function隔离再次全过**：JS index-Db5LjZpL.js660,600bytes／gzip191,212／SHA 100ba95858b87f10616ed8b8cfe78f617ffc300d9c6728dce88eaaa50fb80ba0；CSS仍index-D3y5Vnbw.css74,934bytes／SHA df78080719ade3e67b41e3aa0268e111137043b4b9cc8256d683fd19126e8b71；21JS／CSS与215PNG静态一致性通过。应用源码自此冻结，只修真实回归失败。下一动作启动完整三浏览器187项→四preview串行，任何失败即停；未提交／push／部署。
- **当前唯一后台`sh_1a1691a900010U3O0y2muHcHmg`**：cloud15→accounts26→local146→preview→pets-preview→accounts-preview跨服务／浏览器重启→cloud-proxy，全部串行、任一失败即停。等待自动完成通知，禁止轮询或并行其它浏览器；运行期不改应用／测试。此任务结束前不得标完整验收完成或推main。下一步收实际结果，若全过则只读旧生产基线／明确暂存41文本＋25PNG（以Git实数为准，排除原Schools／Pets／root QQ及产物）／索引最终扫描→正常test push→确认旧生产不变→main快进push→原站ready／commit／cron核验→verify-live --match-dist及两模型只读检查→文档收尾。若失败先读具体trace／截图，不放宽断言。无子agent、外部阻塞或额外授权需求。
- 上述流水线已结束：**cloud15/15、accounts26/26通过；local145/146**，唯一phase28旧五语测试在异步en字典未完时仍读取繁体进度，截图随后已英文，非缺译；新增phase30／31及其它145项均过。四preview因任一失败即停尚未执行。只改e2e/phase28加入既有语言控件enabled和html.lang完成检查，不改应用／字典／超时或断言；该失败项定向**1/1复跑通过**。最终dist仍Db5LjZpL／D3y5Vnbw，应用自上次build未变；下一步独立完整local146再跑→四preview，其余gates已通过不重复。当前无后台／子agent，尚未提交／push／部署。
- 当前唯一后台已启动 **`sh_1a186dee8001ojMWLhexZRrSJL`**：local146→preview→pets-preview→accounts-preview→cloud-proxy串行，任一失败即停，等待自动通知不轮询。期间仅可只读审查／更新状态文档，不改被测应用或并行浏览器。结束后按上条发布流程续接，不重复cloud／accounts已通过部分。无外部阻塞／子agent，未commit／push／部署。
- 上述第二轮完整local已结束：145/146，phase28修正通过；唯一phase30知识库10组（2宽×5语言）累计30秒，在最后德语320搜索前耗尽，trace此前各步均无断言失败，未见应用故障。将该测试按1440／320拆为两个独立用例，每个仍保留全部五语言、不遮字／行高／无has-mark基线／图片尺寸／不写档／不横溢断言，未加超时／重试。当前local147，最终总188（cloud15＋accounts26均已过且应用未变）。四preview尚未跑；下一动作先四preview串行，再独立完整local147；最后正常发布。最终dist和347unit／Function等证据未变，无后台／子agent，未push／部署。
- **当前唯一活跃后台`sh_1a19a91c40011Pu6Gs1NC10kXr`**：preview→pets-preview→accounts-preview→cloud-proxy→完整local147，任一失败即停；等待自动完成通知，不轮询／不并行浏览器／不改被测源码。后台完成前不标验收完成。下一步接实际结果，成功后旧生产只读基线、明确暂存本轮文件（需加e2e/phase28，Git实数为准）／最终扫描→test→main→既有Netlify部署与全21JS/CSS／215PNG／版本手册／账号保护／两模型只读核验→7份左右发布记录[skip netlify]收尾并回test。无子agent或外部阻塞。
- **最终隔离验收全部完成**：上述后台自动成功结束，四preview／pets／accounts跨服务浏览器重启／proxy全过，完整local**147/147**；连此前cloud15＋accounts26共**188浏览器**，347unit／build／typecheck／两Function隔离／launcher13／uv Excel22／audit0均过。应用自Db5LjZpL最终构建后未改。生产2.4.0-pre1 `verify-live --pets`基线刚完整通过，原JS／CSS SHA不变，账号保护、两模型及中德320px正常，页面错误0／写入0。Git fetch／diff检查通过。
- 当前正在明确暂存本轮应用与候选记录（排除Schools、原Pets、root QQ及产物）、索引和dist最终扫描；随后正常commit／push test→CLI核旧生产未变→main快进push→原站ready／本commit／cron核验→verify-live --match-dist --pets→发布记录[skip netlify]同步并回test。尚未commit／push／部署，无后台／子agent／阻塞。

## Phase30 / 2.4.0-pre1（已发布并核验）

- **最终候选隔离验收完成（2026-11-03，v2.4.0-pre1）**：345/345单测（37文件）、本地143／cloud15／accounts26共**184浏览器**、两Function独立隔离、launcher13、uv离线Excel22、生产依赖audit0漏洞、最终build、preview／pets／accounts跨重启／cloud-proxy四套预览与静态检查全部通过。最终Windows dist入口JS `index-vhP6F8D6.js`655,077bytes／gzip190,047／SHA `210852884dd879b3b3d576aebd844591336d4f0ca2be27fcc556105d158f5ec6`，CSS `index-BywOV4da.css`74,866／gzip16,522／SHA `df1bf98929851f4ec5d0435b9dd90ef1bff7c5d26960c1eea97ef87bbf993de9`；191PNG public=dist逐图一致，258主题、地图chunk、TPE／ID／IN旗及三份署名在dist。地图lazy约1.685MB／gzip646KB，不称轻量。
- 已完成三项功能：258独立代表色＋柔底（缺徽可用、实验改名、对比度≥4.5）、191已审校徽／67缺图（知识库右侧独立空间）、13出发地本地启航地图（省州／城市本机记忆、TPE旗、真实绿／计划蓝、立体延展箭头／校徽、隐私与失败恢复）。五语、两手册、README／日志／来源文档与package2.4.0-pre1已同步，RELEASE_NOTES保持`testing`。
- **已发布并核验**：用户明确要求以`v2.4.0-pre1`发布。应用`60c46f9c496f6b376c1f7411eeef7ae14a71c82d`正常push test，main从`a43c0b2`快进push，无force／reset；Netlify Production **`6ae997a4350d9af90342bd99` published ready**，publishedAt `2026-11-03T08:13:46.202Z`／commit正确。全部21个JS／CSS、191校徽与258主题来源逐项远程SHA匹配；`verify-live --match-dist`的弹窗／手册／320px／账号保护／公开接口检查通过，错误0／写入0。旧20秒`--pets`在冷启动公网不足，保持超时不改，独立120秒只读检查确认芙卡洛斯／琪亚娜、署名与按钮均正常。原账号／密码／隐私／业务／计费及用户素材保持；发布记录已用`[skip netlify]`同步main／test，两个分支一致，Production仍为应用提交`60c46f9`／`6ae997`，未重复生产构建。
- **以下为过程记录（保留审计）：“尚未”“下一步”等旧状态均已被上方最终摘要覆盖，不得据旧句重启工作或发布。**
- 已完成：顺序实读PLAN／STATE／AGENT／AGENT_LIMITS，Git核对test同步origin/test、追踪工作区干净，仅原Pets与root两QQ图未跟踪。已记录本轮规格于PLAN；初查知识库校徽目前在标题左侧、地图仍为预留Modal、方案缺图时不可用且仅图案取色，确需本轮修正。
- 变更：仅PLAN.md、STATE.md。尚未改应用、采集本轮地理／校徽／品牌数据或运行测试；版本与dist仍2.3.1。
- 设计边界：258校学校代表色与校徽分离；缺图不应阻断特色色彩。城市偏好仅本机、地图仅消费安全投影，不对第三方发送申请信息；优先复用现有Three.js和本地地理数据。
- 活跃后台／子agent：无。阻塞：无。
- [过程中计划，已被上方完成摘要取代] 曾计划先核查branding／等待主题／隐私投影／Three.js按需，再实现右徽、特色色、地图与完整验收；这些均已实际完成，不再作为下一步。
- 首个小步已写、尚未验证：UniversityKnowledge标题改为单行完整MarqueeText，准确本地校徽绝对定位到右侧独立34px空间，不参与标题行高；CSS预留44px，不遮挡文本，长名仍可悬停／键盘／减少动态阅读。其余内容／数据与权限不改。
- 开发采集后台（非子agent）：`sh_19fda427a001emMA4u1NhcqjPG`运行新collect-university-visual-facts.mjs，仅GET既有QID的P625／P462及对应英文百科infobox代表色／图像候选，HTML仅文本解析不执行，逐批保存待审核facts，不自动采用；`sh_19fdb2ea500153gThRC1bZsmYz`运行uv离线Python新collect-sailing-geography.py，下载GeoNames cities5000／admin1（CC BY4）与Natural Earth陆地（公有领域）并筛13出发地，不含申请／账号信息。等待自动通知、不轮询；源临时文件存批准temp。
- 当前未执行本轮typecheck／unit／浏览器；未改版本、主题schema或地图UI，无提交推送或生产写入。
- **右侧校徽小步已验证**：typecheck通过，新增phase30浏览器1/1通过（五语言×1440／320px，完整单行长名、右侧不重叠、校徽不增加行高、隐藏图片前后标题高度不变、无横溢／无业务写入）；首次line-height为normal导致测试NaN，已将新标题显式1.6行高并原断言复跑通过。截图test-results/phase30-knowledge-de-320.png待查看。
- **本地地理资源采集完成**：GeoNames13出发地27063城市／260一级地区，Natural Earth127陆地多边形；输出src/data/sailingCities.json、sailingLand.json和scripts/data/sailing-geography-sources.json（来源SHA／许可齐全），不是新增可选院校目的地。采集后台已结束。城市数据仍须完整性测试与UI索引，不能声称地图已实现。
- **地图旗帜采集完成**：新增public/sailing-flags/{id,in,tpe}.svg与署名、scripts/data/sailing-flags-sources.json；id/in沿用flag-icons7.5.0 MIT，tpe为Commons准确中华台北奥运旗，API核对Public domain及徽章／商标限制，主动／外链SVG扫描通过。采集后台sh_19fdcaeb7001iFFgD8AcY52Guo结束。既有public/flags未改，未扩26院校目的地。
- 当前唯一活跃后台仍为视觉facts采集sh_19fda427a001emMA4u1NhcqjPG；已发现初版颜色parser包含style样式和infobox后续表格，**这些为未审候选，禁止直接生成正式配色**。待任务结束修为平衡table／精确colors单元格／去style，再重新解析；没有把候选色冒称学校官方代表色。
- **地图基础逻辑已实现并定向验证**：新增src/lib/sailing.ts及4/4单测，通过真实Offer／全部计划筛选、院校去重、严格ID／唯一精确名称／不借母校、隐藏院校零路线零未知名、非法坐标拒用、本机仅合法cityId记忆／损坏不改写、跨经线／同点／两极／对跖立体弧线方向和端点。首轮端点计算乘法顺序造成1e-16差异，统一复用globePoint后原精确断言通过；typecheck通过。尚未接UI／Three.js。
- 视觉facts两轮采集已全部结束：257精确QID、253有P625、254英文条目、210有候选色。已拆出纯university-visual-parser.mjs，仅首个平衡infobox／精确Colors单元格、去style/script、完整嵌套td、图片绝对URL；parserVersion3用批准temp的254HTML缓存离线重算，Node parser测试1/1通过（含嵌套色表／CSS污染／不执行脚本），无活跃采集后台。仍须逐校人工选择代表色、查缺和新校徽许可／视觉审核，facts不自动发布。
- 地理数据已修正并离线重生成：台湾使用GeoNames admin2的22县市，不用历史admin1；新加坡／澳门无可靠上级省份时归本地区、不造省份。现在27063城市／270可选地区／13出发地，127陆地形状不变。新增sailingPlaces.ts含13本地旗／台湾专用奥运旗、城市／地区索引与少量明确核对的中文展示名，历史别名仅搜索不猜显示。尚待城市数据单测和UI。
- 新增sailing-location-review.json与generate-sailing-locations.py，精确QID的Earth P625＋明确核对补充生成257学校参考点，按本国GeoNames最近聚居地交叉检查≤150km；3校无校园坐标但官方确认城市（GTIIT汕头／南安MY新山Iskandar Puteri／Birmingham Dubai）明确标city参考，城大东莞用中文百科准确本校坐标并核对官网松山湖地址。唯一UMass系统无单一校园，不借Amherst或办公室，明确未定位。输出src/data/sailingLocations.json与逐校scripts/data/sailing-location-sources.json；不是导航位置保证，尚须数据单测／浏览器。城市原下载缓存保留于批准temp，可`collect-sailing-geography.py --reuse`离线复用。
- 已实际查看phase30德语320知识库截图，右侧校徽与单行标题正常。当前无后台／子agent。版本／dist仍2.3.1，未提交／推送／部署。
- **地图首版UI已实现并定向通过**：App原预留入口改按需SailingMap，再按需SailingGlobe（复用Three.js，无新依赖）；13出发旗帜＋国家／地区→省州县市→城市／别名搜索→显式启航记忆，Offer绿色／全部计划蓝色，院校去重、从起点延展的立体Tube弧线／向前箭头／准确本地校徽（缺图保留文字）、本地Natural Earth纹理、鼠标／触控／键盘／缩放／定位、动画开关与减少动态、页面隐藏／离屏暂停、资源清理和WebGL失败路线清单＋重试。地图仅传安全data，隐藏school零路线／校徽／未知校名。公开地图署名已写public/sailing/ATTRIBUTION.md。尚未五语言／两手册／版本同步。
- 最新typecheck与sailing4单测通过；**phase30新浏览器3/3全过**（含原知识库五语布局＋地图13旗与台湾TPE、首次选择不提前存／刷新记忆、真实绿Offer／蓝计划、实际WebGL绘制及进度0→1、键盘缩放／定位、无业务写入／外站请求／pageerror、减少动态静态、context loss后清单保留＋重试、受保护详细模式不恢复院校）。已实际看phase30-sailing-desktop.png：目前8所种子学校的地图可用，港新缺图仍文字，需继续补徽；测试键盘放大后截图球体部分被裁切，后续调整默认／重置视角留足弧线空间并补手机五语实测。不是最终全量验收，未build。
- 第三方校徽查缺已实做：新增collect-additional-branding.mjs从准确英文百科infobox为原82缺图学校查到69校／100独立图案候选；排除地图、照片、界面图标，不自动采用。collect-branding-files.mjs新增--additional独立输出，不覆盖原215来源。当前唯一后台`sh_19fead49e001flN14WgsGTr6Fc`查询这100文件Commons的许可／作者／原图／缩略图元数据；等待自动通知、不轮询。下一步审核缺图重点NUS／NTU／HK等的准确身份和许可，再下载／联系表实际看图，不能把候选当已支持。
- 尚未完成核心之一：258学校代表色人工选择／补缺、主题与校徽解耦、实验改名尚未实施（WaitingPanel仍旧2.3.1逻辑）。城市／学校地理数据单测、五语言手机map／失败边界／跨重启、两手册／README／版本2.4.0-pre1与完整回归也未做。下一步优先收到追加校徽元数据结果后审核，并完善258代表色与正式主题；地图小修及完整多语验收随后。无子agent，未提交推送或部署。
- **最新地理数据单测4/4通过**：sailingData覆盖13旗／台湾专用奥运旗及SHA／无SVG主动内容、27063唯一城市及270上级地区／22台湾县市／中文别名不误作历史显示名、257准确QID或明确城市参考／本国近邻≤150km／海外校区隔离／UMass系统不借Amherst、127陆地坐标及无外站运行时来源。sailing纯函数4项仍过；尚未全量unit。
- **第三方校徽新增15张，现191／258，67待补**：100追加候选Commons元数据完成（76不在Commons，24可解析；其中20PD／2BY-SA4／1BY3／1自由使用待核），未将Wikipedia非自由本地图标伪装为免费素材。只选15准确学校的干净图案到批准temp离线缩放PNG，15/15无失败；已实际查看branding-additional-contact-1.png全部15格（Swinburne／Aarhus／Exeter／Liverpool／Bologna／Hanyang／UTM／Erasmus／Otago／TUM Asia／Chalmers／Baylor／Rockefeller／UNC／Notre Dame），通过人工视觉复核。Liverpool API漏作者，额外读Commons完整文件页，补Shadowssettle与Syryatsu／Eugenio Hansen OFS／SajoR／Bluebear2／TilmannR及完整引用。
- 已用新adopt-additional-branding.mjs --accept-reviewed显式接入15图，public本地资源＋原candidates/files/downloads/review合并，并generate-university-branding成功191／3,360,856bytes／完整逐图署名；没有覆盖用户图或借Purdue／Rutgers／Colorado系统／Xiamen母校徽。Exeter旧学生报、Otago／Chalmers旧照片拒用原因移到retiredExclusions，preferred明确新准确图；历史拒绝证据保留。phase29当前覆盖数量测试改191，**此最后素材接入后尚待单测／typecheck／浏览器**。
- 学校主题仅新增prepare-university-themes.mjs与draft proposals：226有代表色候选、32仍未定；**尚未接入UI、不算已核准配色**。优先审32缺项（NYUAD／BNBU／城大东莞／DKU／GTIIT／NYUSH／SMBU／WKU等），并人工修正来源学术配色与品牌色不一致的特殊学校（Glasgow／LSE／HKUST／CUHK等），不能把自动first色或通用hash当各校特色。NUS／NTU／香港校图继续查第三方，本轮已查Commons现无合适清晰自由独立标，不能拿照片／旧徽／社团或Yale-NUS凑。追加15下载／联系表后台均结束；当前无后台／子agent。
- **当前两个后台**：新增review-university-theme-references.mjs在`sh_19ff31b100016lArHEaptCfrfZ`对32缺色项的准确百科图案做**私有颜色事实研究**，获取enwiki缩略位图后只存批准temp／test-results联系表；可能含Wikipedia非自由图案，绝不复制到public／应用资源。输出scripts/data/university-theme-image-references.json仅来源／SHA／候选RGB与许可说明，必须实际看联系表后才选色。此途径只取代表色事实，不把非自由校徽冒称已支持。
- 另一后台`sh_19ff33cf9001sBZ9PiaFnDQ4x1`运行本轮完整npm test -- --reporter=dot（预计339单测，以实际为准）。最新15资源接入后typecheck、git diff --check通过；这两任务等待自动通知，不轮询；不要并行其它浏览器或在unit期间修改被测应用／测试。没有子agent。
- **上述两后台已结束，完整339/339单测（35文件）通过，typecheck通过**。私有颜色参考23个图案已取回，已实际看theme-reference-contact-1.png全部23格；来源／SHA／RGB／实际非自由许可均在university-theme-image-references.json，图片仅批准temp与test-results，不在public。能确认：Khalifa蓝、NYUAD紫、BNBU青蓝、DKU蓝绿、NYUSH紫、SMBU深蓝红、Cologne青蓝、UGA橙＋深蓝、CityU红橙、UKM红黄蓝、厦门MY深蓝、TUMAsia蓝、Baylor蓝、Mayo蓝、Rockefeller蓝、MDAnderson红；不能把只看到了母校厦大图等同已批准母校校徽给MY。
- 尚需补颜色依据的9个无图案条目：Birmingham Dubai／城大东莞／GTIIT／WKU／Montpellier／Strasbourg／Monash MY／Southampton MY／CMU Qatar；另ETH／Charité／Helsinki／AMU／IP Paris／LSHTM／Chalmers私有图案为单色，应查本校品牌用色而非随机填色或直接套通用灰。
- **当前唯一后台`sh_19ff6d8c6001BVM2i21WzNyX9N`**运行新collect-university-theme-web.mjs，仅GET上述16所准确本校／当地校区公开官网或品牌色页，HTML只文本解析，保存来源SHA与logo／CSS候选于scripts/data/university-theme-web-references.json，原HTML仅批准temp。下一步等自动通知后核对实际logo／品牌指南，不把一般网页CSS当品牌色；遇403／阻断不绕过。无子agent。
- 当前安全断点：339完整单测已过，但主题实验改名／全258色／解耦仍未接，地图尚缺五语／窄屏专测及最终默认视角小修，版本／dist仍2.3.1，未提交／推送／发布。优先完成本校代表色的剩余审阅，生成全覆盖独立theme索引再改WaitingPanel；其后做多语／两手册／README／2.4.0-pre1与完整回归。原用户素材保持。Git实查本轮新增均未跟踪／未暂存，无其它未知追踪修改。
- 官网颜色采集已结束：16项14有200响应，Monash MY／LSHTM为403不绕过；**城大东莞虽200但内容实际Error加载失败，不可采信其#94070a**（脚本已增加识别，现有生成web-references里该条仍是旧记录，review明确禁用）。其余静态原HTML在批准temp的flamescion-theme-web；public只保留采集URL／SHA／候选logo和CSS，不是代表色证据已通过的意思。
- 新增university-theme-review.json，status仍in-progress：已实看私有联系表后明确15项本校代表色＋Monash MY精确官方品牌依据，共16人工choices，尚未覆盖258。Monash 2026官方Malaysia专页明确共享品牌色，June2026 brandbook给唯一primary #006DAE，不是默认借母校；原马来站403未绕过。ETH官方Colours页已实际读取，明确黑白＋7可用于装饰的CD色，仍需看其色板图片精确取参考色。LSHTM英文通用颜色搜索无有效结果，不采用泛teal网页或不相干实验室色值。
- **地图五语首轮已过**：新phase30词典（英日德＋自动繁体）已接messages；Map本机storage getter／setter可失败不阻断，初始／定位重置相机拉远4.1保留弧线。扩充phase30共4/4浏览器通过（新增五语言320城市选择／22台湾县市＋TPE旗、完整控件边界、英德排除data-verbatim后无中文、刷新偏好／不改业务；原3项全部复过）。其后typecheck通过；339全单测为加该词典之前的版本，仍需最终再跑。
- 实际看最新desktop／de-320城市及地图截图后又发现**手机球体按竖直FOV框定，横向裁切；德语两列国家名挤得碎断**。已做局部真实修复、未放宽断言：SailingGlobe.resize按较窄FOV算fitDistance并保留相对zoom，定位重置用响应式fit；≤700地图340px高，≤400国家单列避免词被挤裂。e2e新增手机fitDistance>4.1和高度≤341断言，**这最后修复尚未验证**，应先复跑phase30并看新截图；不把上一轮4/4冒称新CSS已过。
- 当前无后台／子agent。下一步第一动作：typecheck＋phase30 4项定向复跑，确认最后手机修复；然后完成代表色审阅（web-references准确本校logo可下载到私有temp看颜色；城市DG不能用错误页，查中文百科或准确招生官网；Monash MY官方依据已找到），独立258theme生成与WaitingPanel解耦／实验改名、特色颜色对比度测试，再两手册／README／2.4.0-pre1与最终完整gates。本轮仍仅test未提交，生产保持2.3.1，未操作任何账号／密码／业务／计费。
- **续接确认**：最后手机修复后typecheck已过，后台`sh_19ffe4f08001JXkTTu21jNYYzj`的phase30浏览器**4/4通过**，已实际查看新desktop／de-320地图和城市截图，球体完整且340px高、德语国家名单列可读。任务已结束，无后台／子agent；Git仍test未暂存，用户原Pets／QQ图未动。新增collect-theme-specific-assets.mjs已读但尚未运行，下一动作运行它获取7个已识别官方参考图到私有temp，然后继续逐校代表色人工审阅；完整339单测仍为最新词典／CSS之前版本，最终须重跑。
- **本次续接小步**：collect-theme-specific-assets.mjs已跑7/7成功，新增review-theme-specific-assets.mjs离线生成并实际查看theme-specific-contact.png（ETH七色、Dubai专属盾徽、GTIIT金／海军蓝、WKU浅蓝、Montpellier红、Southampton MY白字、CMU Qatar红）；所有原图仍仅批准temp。collect-theme-final-evidence.mjs又获得CityU DG专属标／Charité原SVG／Dubai黑字版并已看theme-final-contact.png，官网Error结果已在web-references显式rejected并删除错误色，不绕过403／202。最终采集后台`sh_1a004e0ef001p3rx4PC27Lj2Q0`已结束，无后台／子agent。
- **新证据待落入review choices**：Glasgow 2026官方primary #011451（不是学科gold）；Chalmers 2026-04-24官方宣布purple，当前官网字标text-purple-700对应CSS RGB71,45,190（#472dbe，不用Brandfetch旧#6746EB）；IP Paris 2025品牌PDF主蓝RGB40,110,230（#286ee6）；AMU2024指南主蓝#1F63DE；Helsinki官方基本黑白＋蓝accent；Strasbourg官方签名字标必须黑（不是任取网页蓝）；Charité准确SVG #7E898F与#1D1D1B（不是临床分区green）。Southampton MY当前下载字标全白，动态CSS先200后202且PDF超时，不用通用Bootstrap色／图标色冒充品牌色；仍需可靠本校区蓝色依据。以上仅颜色事实研究，不能把非自由图当新增可公开校徽。
- **繁体地名小步已验证**：sailingPlaces.ts只对封闭系统中文地名做明确繁体字转换，不改GeoNames原文／别名或用户字串；sailingData加臺北／桃園／嘉義縣／廣東／離島區／廣州断言，4/4定向单测通过。最新该变更尚未全量typecheck／浏览器。主题review仍in-progress／16项；258独立主题／WaitingPanel解耦与实验改名仍未实现，版本dist保持2.3.1。下一动作先把已实核的剩余色落review，再逐校审proposals与异常（LSE／HKUST／CUHK等），生成独立可验证主题；两手册／版本／全部gates仍待。
- **独立258主题已生成并接UI，定向单测已过**：逐行审看完整258候选表，44项显式新增／修正（含全部32缺项、Glasgow／LSE／CUHK／HKUST／King's／Leeds／Reading／Birmingham／Monash／StAndrews／Lancaster），其余214项按已实读的declared-colors／已视觉复核本校mark表采用。adopt-reviewed-university-themes.mjs以精确候选SHA固定单次人工接受快照，已显式--accept-reviewed执行；review现reviewed／258逐校来源，未来候选变化拒绝自动通过。南安MY最终从TalentCorp MyNext准确Malaysia档案取到其marine-blue盾徽并实际看图，蓝色依据已解阻；该图仍私有、不新增到public校徽。
- generate-university-themes.mjs只读已审choices，不读草稿，生成独立src/data/universityThemes.json与public/university-themes/SOURCES.md；代表色与柔和浅底分存，保留色相、限饱和度、l=.905，五种左侧文字最小对比度**4.5056:1**（含删除和变深的操作色），不靠任意hash配色。四所明确单色身份保留有证据的neutral，不伪造彩色。新review-university-theme-palette.mjs已生成test-results/theme-palette-1至6.png共258卡，**尚未实看这6张**，不能标视觉验收完成。
- 新schoolIdentity.ts与virtual:school-identities让校徽／配色复用全258轻量精确身份索引，不带排名资料、不按母校猜；universityThemes.ts独立于图案有无。WaitingPanel普通和拖动浮卡均按theme取浅底、可用时另叠准确校徽；选项已改“校徽特色方案（实验）”，缺图仍启用已审色，未知校仍8色，新增来源链接及英日德＋繁体词典。灰／Offer／显式保存／隐藏校身份与时间不变。phase27／29旧缺图disabled断言按新规格改为enabled，主题色断言改独立catalog；phase30新增缺图NUS保存／取消／刷新／隐私用例，**浏览器尚未跑最新5项／旧phase29／27**。
- 最新验证：typecheck通过；universityThemes新3项＋phase29原3＋referenceUi2＋sailingData4，**12/12定向单测通过**（全258逐名字／alias、显式ID／歧义／隐藏／母校边界、全量色源／柔底／对比度、缺图NUS、备份／时间／灰／Offer）。完整339单测为此前版本，最终预计342须再跑。当前无后台／子agent，下一动作先实看6张theme-palette，再phase30＋29＋27共13浏览器定向复跑并看真实卡／五语320截图；其后两手册／README／2.4.0-pre1与全gates。未build，package／dist仍2.3.1，test未暂存、未提交／push／生产写入。
- 已实际逐张查看theme-palette-1至6全部258格，学校色相柔和，左侧标题／计时／小字／动作／删除文字清楚；共用代表色不人为改成不同随机色，neutral明确有依据。review视觉备注已更新。将启动phase30＋29＋27定向13项浏览器（实际总数以结果为准）；不并行其它浏览器，不在测试期间改应用／被测文件。
- **最新完整单测342/342（36文件）通过**，后台`sh_1a0176fb50013n3WMYGCoHuD5h`已自动结束。当前唯一后台`sh_1a0176ebf001T1c5Ycu7UDNpJ2`运行phase30＋29＋27定向13浏览器，等待自动完成、不轮询。当前只读文档调查，不改被测源码。其后待更新：新增release240Guide供两手册替换旧CREST231／NEWS_GUIDE（不要改历史2.3日志），ROADMAP及其phase27翻译、phase30新手册／版本译文、package／lock2.4.0-pre1、README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／品牌和地图来源文档。smoke-accounts.mjs第119行仍旧选项名，须改实验名并扩城市跨服务／浏览器重启；当前e2e已改三处。繁体地名还需补系统字符内→內及断言。上述均尚未实施。
- 上述13浏览器首轮**12过／1失败**：新缺图NUS隐私用例仍按私有program-001定位，实际安全投影会重映射ID，DOM中仍有1张匿名卡；已改为先断言旧ID不存在，再对唯一匿名卡保留无is-university／默认蓝／无校徽／无NUS名的完整安全断言，不改投影代码。已看NUS真实浅杏卡和Imperial淡紫＋右徽截图，均可读；德语320选色截图发现真实断词／来源链接贴合，已修为≤400单列、实验项整行、两个来源独立换行有间距，并新增宽度／两链接断言。
- 最新小修后typecheck与sailingData＋themes **7/7单测通过**；已补内→內及內蒙古断言。当前唯一后台 **`sh_1a01cee38002WnKztYf2YPp7Az`**复跑同13项浏览器，等待自动完成、不轮询；完整342单测是在这最后窄屏／內蒙古小修之前，最终仍需重跑。测试期间未改被测应用；只更新docs/UNIVERSITY_BRANDING.md到191徽／258独立色候选状态，并新增docs/SAILING_MAP.md记实际数据／本机键／隐私／来源和未完成重启验收。
- 当前下一步：接收13项复跑结果并实看新phase29-palette-de-320.png，确认不再碎断／链接不贴合；之后再做release240Guide／两手册／ROADMAP／五语／package与README等（仍未改，package/dist2.3.1）。无子agent，test未暂存／未提交／未push／未部署，原用户素材和生产账号／密码／业务／隐私／计费保持。
- **最后定向13/13浏览器全部通过**，`sh_1a01cee38002WnKztYf2YPp7Az`已结束；已实际看新德语320选色截图，9项单列、实验名完整两行、两来源各自换行留间距，保存取消完整；NUS缺徽真实浅杏卡也清楚。原隐私／时间／灰与Offer、地图五语／WebGL／记忆／无外站全部复过。当前无后台／子agent，准备开始两手册和2.4.0-pre1候选文档版本同步；不是最终build／全三套浏览器／四preview验收已完。
- **两手册／候选版本已写、尚未验证**：新增src/data/release240Guide.ts，提供当前258色／191徽／67缺图、知识库右徽与完整地图使用／13出发地／台湾旗／本机偏好／真实路线／未知位置／隐私／离线来源／操控恢复说明；userManual与information的管理员指南已替换旧CREST231／地图预留说明，旧历史2.3日志与旧guide常量保留。phase30词典加入全部新指南与2.4.0-pre1四条日志的英日德，繁体仍构建生成。support ROADMAP与phase27相关译文已更新为当前地图／徽已提供、继续补图、考研保研仍远期。package／lock现2.4.0-pre1，RELEASE_NOTES新条status=testing；dist仍旧2.3.1。
- smoke-accounts第119行已改实验名称，**还没补城市跨服务／浏览器重启测试，也未执行**；scripts/verify-live.mjs仍硬编码176和2.3.1关键词，后续应按2.4.0-pre1更新静态只读断言，但本轮无生产发布授权，不在生产执行match-dist要求新版。README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY仍未同步本轮。最新两手册／词典／package写后尚未typecheck／unit／浏览器／build。
- 下一步第一个动作：新文案typecheck及手册／release相关浏览器覆盖（必要时增加2.4.0-pre1关键词与五语无遗漏断言），然后README等候选文档与smoke重启地图／独立配色覆盖、最终全gates。本轮三项主要功能已有13浏览器定向通过，不能把这个结果冒称最后新手册／版本也通过。当前无后台／子agent；test未提交／未push／未部署，生产2.3.1不动。
- **文档同步及手册验证已完成小步**：README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY已补2.4.0-pre1候选、未发布／仅test边界，保留2.3.1生产记录；品牌／地图来源文档也已更新。候选新文案typecheck通过；information＋release-notice＋manual-stage浏览器 **11/11通过**，新增中文两手册258／191／实验名／13出发地／TPE／真实路线／本机备份隔离关键词，五语／320px／新版本仅一次／历史／隐私／焦点均过；已看德语两手册窄屏截图。应用包和锁均2.4.0-pre1，RELEASE_NOTES仍testing，不提前标验收完成。
- 新版完整unit首轮341过／1失败，唯一是information.test旧逻辑把无beta后缀版本强制accepted。已改为**明确断言2.4.0-pre1候选testing＋原2.3.1 accepted**，不伪改版本状态或放宽安全／身份断言。当前两个后台：**`sh_1a0291b33001d1m58I50raD4kF`**运行npm run build（本轮首次build，结果未收）；**`sh_1a0291b33002w2R7qaeJaqkDGZ`**运行完整npm test -- --reporter=dot复核342。等待自动通知、不轮询，运行期间不改应用／测试。
- 后续具体未完：smoke-accounts只改实验名称，仍需加本机city偏好跨服务与浏览器重启／不进业务或分享，并测新的缺图独立色；verify-live静态断言仍176，须按2.4.0-pre1调整但本轮不发布、不向生产match-dist新版。完整local／cloud／accounts三浏览器、四preview／proxy、Function／launcher／Excel／audit及最终扫描尚未跑。不把本次13＋11定向当全量。当前test未暂存／未提交／push／main／部署，无子agent，原生产账号／密码／隐私／业务／计费不动。
- **build与新版342/342单测已通过**：build后台`sh_1a0291b33001d1m58I50raD4kF`成功，完整unit后台`sh_1a0291b33002w2R7qaeJaqkDGZ` **36文件342/342**。最终Windows候选dist：入口JS `index-DN-SJDZf.js`655,052bytes／Nodegzip190,043bytes／SHA256 `76971014ac05b3e7737f365d22ad6f5bc6ae8b033d5b138f0329fbacb48fd300`；CSS `index-BywOV4da.css`74,866bytes／gzip16,522bytes／SHA256 `df1bf98929851f4ec5d0435b9dd90ef1bff7c5d26960c1eea97ef87bbf993de9`；i18n入口11,314bytes／gzip4,614／SHA `fb1a635ca9828323e6fcaf50cc39f203d71aacbbf6f1012281bed3e118068981`。21个JS／CSS；Three主chunk556.65KB／gzip139.74，地图lazy SailingMap 1,685.46KB／gzip645.78＋SailingGlobe112.93KB／gzip43.14，未进首屏但仍较大，不能称轻量地图。新增check-release240-assets.mjs已实跑：191PNG逐图public=dist、258主题目录、地图两lazy chunk、三份署名与TPE／ID／IN旗均在dist。
- 当前合法小步：补smoke-accounts城市跨服务／浏览器重启与缺图色，更新verify-live静态候选断言（不执行生产新版核验），然后完整local／cloud／accounts浏览器、四preview、Function／launcher／Excel／audit、静态扫描；全部实际结果再写ACCEPTANCE与STATE。发布仍无授权。

## Phase29 / 2.3.1（已完成并上线核验）

### 当前有效摘要

- **2.3.1功能、验收与上线全部完成**：331/331单测、本地138／cloud15／accounts26（179浏览器）、最终build／typecheck、两Function隔离、四preview／校徽跨服务浏览器重启／proxy、launcher13／Excel22／audit0全通过。四项功能、176已审校徽（82暂无适合素材）、两手册／README／五语完整同步，无新技术栈或运行时依赖。
- 应用 **`a399e9a3d73ae52571d30fff306358f8b00a7690`** 先正常push test，旧生产只读基线确认未变后main从3912877快进正常push，无force／reset。原站Production **`6ae8c6abb87ac50e3bf84983` published ready**，publishedAt2026-11-02T17:22:10.553Z（北京时间11-03），commit正确，原siteId／main／allowed=[main]保持，平台确认cpt-refresh=`0 0 * * *`，未强制调用。
- **线上最终全部通过**：verify-live --match-dist --pets完整成功，全部14个JS／CSS另外逐件SHA核验均精确匹配本地dist。JS BkXIrKMM SHA `f212a38b009ec04261964b49bd0004a263d4d5337f58056eaec50fc66a719fe3`；CSS GbUeJqL5 SHA `4fe159a8f490aa5fcf3e8cb1672947b33bec860051188673136ffb259888fb75`。校徽三样本／逐图许可、原旗／MIT／QQ、仅当前2.3.1弹窗、历史／13节手册／中德320px／原署名、账号初始化保护／匿名管理401、公告和动向公开白名单、CPT66映射及两模型均正常，页面错误0／写入0；已看公网德语截图。CPTfeed仍内置2026-11-01成功时间，不能声称首轮每日采集已经执行。
- 索引224文件（48文本含CSS＋176PNG）／dist16文本高置信凭据／冲突／私人路径扫描0命中、排除0；原Pets／DOCX／root原图／凭据／浏览器资料／产物未提交。未登录真实账号或改密码／业务／隐私／计费，不发测试公告／投稿；无后台／子agent／阻塞。
- 7份最终发布记录提交 **`bdd6521`** 已用`[skip netlify]`正常push main并同步test，已回test；Git实查本地／远端main与test均一致。CLI再次确认Production仍为`6ae8c6abb87ac50e3bf84983`／应用a399e9a ready、每日cron保持，文档提交没有替换生产。功能、验收、发布与收尾均无待办；本次只保存结束断点，不改应用、不重复部署2.3.0或2.3.1。下方旧未完成描述为历史过程，已由本完成摘要覆盖。

### 发布与验证过程记录（下方旧断点均已完成）

- **已推main，正在等待原站部署**：224文件应用提交 **`a399e9a3d73ae52571d30fff306358f8b00a7690`** 已正常push test；随后CLI与`verify-live --pets`再次确认旧生产仍2.3.0／4d4d854／6ae89b41 ready、原资产／账号保护／两模型未变，页面错误0／写入0。main从3912877快进到a399e9a并正常push origin main，无force／reset。当前main，唯一后台Netlify watch **`sh_19d4837da001Ehcn9HrrSOua5L`**，等待自动完成通知、不轮询。**尚未确认新deploy ready或执行match-dist，不能标线上核验完成**。下一步CLI getSite白名单核对原站／a399e9a／published ready／每日cpt-refresh日程，再`node scripts/verify-live.mjs --match-dist --pets`与14个JS/CSS逐字节检查；全过后6份发布记录docs-only [skip netlify]同步main/test并回test。索引48文本＋dist16文本扫描0命中、排除0，原素材未提交。无子agent／生产业务写入，未改计费。
- 已明确暂存**224文件（48文本含CSS＋176PNG）**，cached diff --check通过、未暂存追踪diff为空；索引图片逐一SHA／PNG魔数匹配采集记录，排除路径0，原Pets／DOCX／root两原图与产物未暂存。此前凭据扫描47文本未包括源CSS，提交前补含CSS的48文本完整重扫。下一动作正常commit／push test，再确认原生产未变后main快进push；尚未提交推送，无后台／子agent。
- 生产2.3.0 `verify-live --pets`只读基线完整通过：原JS／CSS SHA与已发布记录一致、账号保护及两模型正常，页面错误0／写入0；Git fetch成功。README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY已标完整验收通过待发布。现在明确暂存本轮文件，保留原Pets／DOCX／root两QQ原图及产物不提交；尚未commit／push／部署，无后台／子agent。
- **最终流水线全部通过，准备发布**：`sh_19d2db250001AzRpizV09uVZ5B`已自动结束，unit331/331、cloud15/15、accounts26/26、本地138/138，共**179浏览器**；四套preview／校徽跨服务与浏览器重启／proxy全部通过。WebGL错误为故障恢复用例预期路径，测试通过。最终窄屏CSS与全部应用此后未改；两Function／launcher13／Excel22／audit0及静态扫描也过。无活跃后台／子agent，当前test，尚未暂存／commit／push／部署。下一步运行生产2.3.0 `verify-live --pets`只读基线，更新候选验收状态，明确暂存本轮47文本＋176PNG并扫描排除项，正常commit／push test→确认生产未变→main快进push→原站ready／commit／cron核验→match-dist／pets线上只读核验→文档[skip netlify]收尾并回test。

### 先前过程记录（以下待验证描述已由上方最终结果覆盖）

- 最终产物已重新计算：JS `index-BkXIrKMM.js`655,088bytes／Nodegzip192,865bytes，SHA256 `f212a38b009ec04261964b49bd0004a263d4d5337f58056eaec50fc66a719fe3`；CSS `index-GbUeJqL5.css`70,380bytes，SHA256 `4fe159a8f490aa5fcf3e8cb1672947b33bec860051188673136ffb259888fb75`。14个JS/CSS，176PNG全部dist与public逐图SHA匹配。两Function隔离以该最终dist再次通过；ACCEPTANCE现已替换旧候选SHA。仍等待下条最终流水线自动结果，未改应用／测试。
- 最终静态复核已刷新：47候选文本＋16dist文本高置信凭据／冲突／私人路径0命中，diff --check通过；大学JSON／CPT映射／原旗／QQ及服务端账号认证代码均diff0。CLI只读再次确认原站仍2.3.0／4d4d854／6ae89b41 ready、main／allowed=[main]及cpt-refresh每日cron未变。尚未做最终生产浏览器基线或暂存；等待本轮后台自动结束，禁止为查看进度轮询。
- **当前唯一后台**：局部窄屏修正后build／typecheck通过，最终index-BkXIrKMM.js／CSSindex-GbUeJqL5.css已生成。串行最终流水线 **`sh_19d2db250001AzRpizV09uVZ5B`** 运行：unit331→cloud15→accounts26→本地138→四preview（含校徽跨服务浏览器重启）→proxy，任一失败即停。等自动通知、不轮询，不在运行期改应用／测试或并行浏览器。尚未提交／暂存／push／部署，当前test；原校徽覆盖176／331单测／上一轮178浏览器gates和原2.3.0线上状态保持。下一步以本后台实际结果为准，再只读生产基线／最终扫描／test→main发布，勿重复做已修的窄屏问题。
- 原完整流水线已过178浏览器及四preview；**补查发现并修复真实窄屏问题**：新增账号用例`public news reader submission controls...`先原样复现英文320px蓝按钮／刷新右侧被裁切（reader.scrollWidth超宽），未改断言。只在CSS局部news-reader header/actions允许换行并约束宽度，权限／内容／时间／数据不改。新用例＋原动向私审／管理五语共**3/3复跑通过**，已实际看德语320px展开表单截图：按钮完整、26旗选择可滚、草稿保留、无横溢。accounts现26用例，本地138／cloud15不变，最终合计应179浏览器。无后台／子agent，尚未提交／暂存／push／部署。
- **最新首要断点**：四项功能、176张已审资源、两手册／完整五语／README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／新docs/UNIVERSITY_BRANDING及索引都已同步候选，package／lock／RELEASE_NOTES为**2.3.1（2026-11-03）**。最新typecheck／331完整单测通过；手册information＋release＋phase29 **10/10浏览器通过**；补五语320px／灰与Offer后phase29＋phase27 **8/8通过**、扩展真实账号mint与university保存／分享／原子坏档拒绝／身份隔离等 **accounts42/42单测通过**。verify-live新版校徽资源／许可／新说明关键词断言及生产2.3.0自动弹窗基线兼容已改、node --check通过；smoke-accounts已补Imperial主题保存／业务时间不改／跨重启和保护分享，**尚未执行最新smoke**。尚未最终build／完整三浏览器／四preview／其它gates，未提交推送。无后台／子agent；当前test，dist仍2.3.0。下一步先最终build＋完整331单测＋Function／launcher／Excel／audit，再完整本地预计138／cloud15／accounts25与四preview，全部过才test→main→原站只读核验。
- **候选最终build／typecheck已过，准备全量流水线**：初构建发现手册为读取count引入完整品牌JSON、以及重复五语言名称→ID索引使index724KB；已生成独立UNIVERSITY_BRANDING_COUNT常量，并复用原English精确索引＋额外歧义拒绝表，保留完整身份边界，unit已逐校逐精确名称／alias核对，phase29＋reference5/5过。最终index-BE_irpYG.js **655,088bytes／Nodegzip192,859bytes**，SHA `0b10ff6148c266813af3f041038911cdd8550f811ca60bbf07c5cd45c2c681a7`；CSSindex-DIvlou_S.css70,153bytes，SHA `1c93d6f53e2704f38414e979c3c997fa85bb576d7799a34d77f83937b9f10041`。dist中176PNG齐全，首屏不预取图片。源码此后冻结，下一动作完整unit331→cloud15→accounts25→本地138→四preview串行；旧724／698KB包不是最终。
- 并行非浏览器gates已过：两Function独立打包／静态隔离、launcher13/13、uv离线Excel原22完整一致、npm audit生产依赖0漏洞、diff --check、7个新／改维护脚本node --check通过。大学JSON／CPT显式映射／原public flags／QQ资源diff0。当前只剩全浏览器／四preview流水线、生产只读基线、最终扫描暂存／test→main发布及公网核验；源代码／最终dist哈希未改。
- 并行静态核查：47候选文本＋dist16文本高置信JWT／token／私钥／冲突／私人路径扫描零命中；Git fetch成功，CLI只读确认原站仍2.3.0／4d4d854／Production6ae89b41 ready、main／allowed=[main]与每日cron保持，未部署本轮。README等未更改应用产物；新增176PNG单元已逐件验证SHA／魔数／尺寸。
- 上述news-reader补查现已完成并修复，不是放宽溢出断言。**下一步重build得到新的最终JS/CSS，旧BE_irpYG／DIvlou_S仅为上一候选；再unit331→cloud15→accounts26→本地138→四preview串行最终复跑**，全部过后生产2.3.0只读基线、暂存扫描、test→main→原站match-dist／校徽／每日CPT只读核验。不要把旧build的178浏览器结果冒称最终新CSS的179全量结果；源码完成这4个局部CSS规则后继续冻结。
- 用户新增四项：推荐人状态橙／紫／黄，动向CHN短名＋每目的地国旗＋蓝按钮展开投稿，桌面两看板等高，258院校可靠校徽与等待“校徽特色方案”；两手册／README／五语言同步，验证后test→main→原站。无子agent授权，不改生产账号／业务／隐私／计费。
- 2.3.0已经完整上线核验；6份发布记录提交`3912877`已用[skip netlify]正常push main并同步test，已回test。文档push首次TLS握手失败，原命令重试成功。CLI确认正式站仍应用4d4d854／Production6ae89b41 ready、每日cron正确，没有重复生产构建。
- **前三项小步已实现并定向验证**：RecommendationBoard三类badge橙／紫／黄且保留文本；supporting-grid桌面stretch等高、手机自然堆叠；LatestNews公开／管理／投稿复用现本地flag，仅动向CHN简为中国大陆，蓝色投稿按钮位于刷新左侧，默认无表单，展开／收起保留草稿，送审成功才清空收起。phase29译文接入（繁体构建）。typecheck、phase29新浏览器1/1、accounts动向2/2通过，覆盖色值／等高／320px／投稿按钮位置／26旗／短名／保留草稿／私审／CAS／XSS原文／五语；无服务端权限或数据语义修改。
- **校徽来源调查已实际执行**：新scripts/collect-university-branding.mjs只向Wikidata GET已有257唯一QID的P154标志／P94纹章候选，不发送申请信息；scripts/data/university-branding-candidates.json记录258校，其中186有候选、72暂无。此为**未审候选，不是已支持校徽**；还需Commons逐文件URL／许可／尺寸和身份／品牌核对，缺少的校园独立学校绝不能套母校。尚未下载校徽或改等待schema／版本／手册。
- **Commons元数据收集已完成**：`scripts/collect-branding-files.mjs`后台`sh_19ce8651b001dmOwEhYhBvvT0E`自动结束，215唯一文件全部解析成功、missing0；Public domain167／CC BY-SA3.0 11／4.0 28／CC0 4／CC BY3.0 2／BY-SA2.5 1／BY-SA3.0nl1／Copyrighted free use1。详情在scripts/data/university-branding-files.json，含原图／缩略图／Commons URL、作者／许可／信用说明／限制；未执行上游HTML。**候选审查发现真实错配**：UNSW的Canberra分校标志、Exeter的学生报Exeposé、Rutgers的体育队标、Purdue系统标不能直接套本校；UCL Crest描述明确unofficial，不能冒称官方校徽。须显式剔除／替代，不能把Wikidata claim当最终审核。Imperial可用shield（CC BY3.0需完整来源署名）；NUS／NTU／香港多校无现成P154/P94，不可用同名社团logo／旧CUHK版本／校园照片凑齐。测试下载UCL候选PNG103KB成功但未保存／未采用。
- 设计简化：可将新方案作为严格枚举`waiting.color='university'`（原8项数组仍保持8色，新增独立radio），无需新字段，现有settleWaiting／selectWaiting已保留color、serverStamped已忽略color作为外观；parseWaiting／colorWaiting需明确允许新值。品牌索引只含支持学校ID／精确名称／资源／淡色，不加载全库；院校隐藏为—时不解析身份／取色，仍灰／Offer优先，缺资源回退普通色。尚未实施这些schema或校徽UI。
- **当前活跃后台**：`sh_19cee151a0019HFOx135sLd69N`运行新download-university-branding.mjs，3个独立无外网页面仅从固定Commons缩略图主机下载已解析位图，再离线canvas缩放成≤192px PNG、从图案提取柔和背景色并记录SHA／来源／作者／许可；不执行原SVG／HTML。scripts/data/university-branding-review.json明确排除5个身份错配／unofficial候选，另优先指定准确盾徽或已知新版本，未知自由使用许可不自动采用。**这些仍为待视觉审核资源，不是已支持列表**；输出public/university-logos/与scripts/data/university-branding-downloads.json，脚本finally保存下载／失败记录，无自动重试。等自动通知，不轮询；运行期间不并行其它浏览器或修改下载脚本。完成后须逐批联系表实际查看、剔除不适合素材、生成公开署名许可页与轻量catalog，再实现schema／卡片／知识库／测试。
- **下载与视觉审查已完成**：后台自动结束，180/180下载无失败；用review-university-branding.mjs生成8张24格联系表，已实际逐张查看1–8。再剔除Edinburgh／Otago／Chalmers／KTH的实拍雕刻／招牌／砖墙背景4件（移到批准temp `flamescion-branding-rejected-eyNXup`保存，用户原件未动），现公共资源**176张／2,951,349bytes**，82校仍无经审适用素材。review JSON记录全部9项拒用及精选版本；generate-university-branding.mjs校验身份／白名单路径／PNG魔数／尺寸≤192／SHA／浅底／许可，生成src/data/universityBranding.json及public/university-logos/ATTRIBUTION.md，逐图作者／信用／原文件／许可／商标限制／处理／SHA可追溯。不得宣称258全部覆盖；NUS／NTU／香港及11合办等当前多未支持，不借母校或旧logo凑齐。首次生成遇Commons许可URL为http，已仅对Commons／CC已知域升级https后通过。
- **校徽功能首步已写，部分验证**：WaitingColor增加严格`university`枚举，原8色数组不变；parseWaiting／colorWaiting允许新值，其余既有color继承／服务端外观时间逻辑复用。构建虚拟轻量品牌索引（176校、精确名称／唯一alias，歧义不回退）；schoolBranding先拒隐藏—，明确knowledgeId不因不支持而借别校。WaitingPanel明确选择才显示浅底＋右侧16%透明度校徽，放在标题走马灯下方details区，不拦点击；普通色不请求图，灰起点不显示，Offer专属渐变保留，浮动拖卡同步。知识库已加本地lazy校徽与覆盖数／署名许可链接，丢图不白屏，浏览器不访问外站。完整英日德＋繁体构建接入。
- **验证情况**：typecheck通过；新phase29资源／精确身份／严格存档／隐藏／灰与外观时间豁免3项单测，连referenceUi与phase28共11/11通过。修复2.3.0已确认的构建复现问题：仅编译期把旗CRLF规范LF，不改原SVG；referenceUi2/2通过。e2e/phase29已增加校徽显式保存／不改时间／走马灯无重叠／右侧／刷新／隐藏，以及图片失败保留知识库参考／无外站请求两项，**尚未执行这两项**；本轮完整单测／全浏览器／四preview等也未跑。尚未更新两手册／README／版本或新增发布记录，package仍2.3.0、dist仍旧包。
- 下一步：等待上述下载完成并审查真实资源，仍需优先核查原22专业及11合办等已有选择，逐步核实未覆盖，不用旧／同名／社团logo凑齐。然后严格校徽偏好schema／时间豁免／隐藏投影、等待特色卡与知识库展示、五语／两手册／README／2.3.1完整验收。无子agent；当前test，仅本轮未提交改动，dist仍2.3.0。上下文恢复优先依次实读PLAN／STATE／AGENT／AGENT_LIMITS，勿把2.3.0已上线误当本轮待发。

## Phase28 / 2.3.0（已完成并上线核验）

### 当前有效摘要（优先于下方按时间追加的过程记录）

- **2.3.0已完成并上线核验**：328单测、完整本地134／cloud15／accounts25（174浏览器）、typecheck／build／两Function隔离／四preview重启／launcher13／Excel22／audit生产0漏洞全通过。应用`4d4d854eb05871804f670d98cd8dac780378ba65`正常test→main，Production `6ae89b41c7c4ec4a01ab05ac` published ready／commit正确，原站／main／allowed=[main]保持。
- **线上最终全过**：同提交Git LF快照`flamescion-release-230-NeMAa8`独立构建精确复现Linux生产，全部14个JS／CSS原始SHA逐字节匹配；index-JtZlrf37 SHA `d82f896b6ecebe0de855cb7b99f0fd8b22a7d93afe420c239ea1b317718366cd`，CSS z4FjNPSw SHA `b8d491be17b67f39d6b1cd382146b4e69ef2a34ee3f6a7dbde30032def4237a2`。verify-live --match-dist --pets完整成功，最新弹窗／历史／两语手册／320px／隐私API／CPT66映射／两模型均正常，错误0／写入0。首次公网TLS波动在保持原超时的复核中通过，非应用改动。
- 每24小时任务已被Netlify元数据确认：cpt-refresh=`0 0 * * *`，未强制调用，首次每日任务前feed仍保留内置2026-11-01成功时间；不能声称首轮自动采集已执行。原账号／密码／业务／隐私／计费未改；用户原素材未纳入本次提交。
- 当前main正在保存6份最终发布记录，尚待docs-only `[skip netlify]`提交并同步main/test后回test；无后台／子agent。**用户已另授权2.3.1四项更新与验证后main上线**（三状态色／动向短名＋国旗＋按钮投稿／双面板桌面等高／现有院校校徽和等待特色配色），待本次发布记录同步后在test开始，不重复发布2.3.0。

### 发布核验过程（以下旧断点已由上方完成摘要覆盖）

- **最新发布断点**：应用`4d4d854`已test→main正常push，Production `6ae89b41c7c4ec4a01ab05ac` published ready、commit与原站正确，日程cpt-refresh=`0 0 * * *`已获平台确认。canonical Git LF快照构建精确复现线上JS/CSS；线上弹窗／两语手册／隐私API等通过，但最后模型请求20秒超时且单GET出现TLS ECONNRESET，待相同命令复核两模型，不能标全部完成。无后台／子agent；当前main仅STATE未提交。下一动作在批准temp的`flamescion-release-230-NeMAa8`运行verify-live --match-dist --pets（原工作区dist是Windows旗CRLF版本，hash不同详见本节末）；成功后发布记录[skip netlify]同步main/test回test。
- **用户最新修正已实施并验证**：CPT每24小时1次，不再6小时。cron改UTC每日00:00 `0 0 * * *`、23小时防重复、48小时过期或失败立即标旧；UI／五语／PLAN／定时Function构建断言及CPT测试时间已同步，完整测试已过。其余原任务继续、发布授权不变。
- 已实现并完整验收：庆祝位置与星光替代礼炮／删除颜色说明、部分填表兼容迁移、推荐人互斥与手动邮件日期＋看板、admin私有备注密集查询、动向投稿／审核发布／拒绝删除／红点与地图预留、CPT每日自动缓存和免责声明、按需性能拆包及最新版本自动弹窗。package／lock／最新RELEASE_NOTES均2.3.0；应用提交`4d4d854`已先test再main正常push，等待新生产部署核验。
- **最终已过**：328单测／typecheck／build／两Function独立隔离；完整本地134／cloud15／accounts25，共174浏览器，四preview／跨服务浏览器重启、launcher13／uv Excel22／生产依赖audit0漏洞。实际cptmap只读干跑66映射成功，无校网请求；生产2.2.0基线`verify-live --pets`刚已通过，错误0／写入0。后台全部结束，无子agent／阻塞。
- 性能拆包确定降低主包raw约57%／gzip60%，旗26请求→1；CPU4x时间波动，最终中位1041／3017／2617ms，不能宣称稳定毫秒提速。**当前已推main，等待部署结果**：91文件扫描审查通过、应用`4d4d854`先test后main正常push，test后生产基线再次只读通过。当前main，Netlify watch后台`sh_19c9ea47e001gMt9HEh38QgSdy`运行中，等待自动通知、不轮询。下一步确认原站published commit正确且daily cron→verify-live --match-dist --pets→文档[skip netlify]同步main/test后回test；不能提前宣称生产核验完成。下方旧待办由本摘要覆盖。
- 已修正并最终全量通过的两项账号断言：CAS实际耗时下，以真实请求窗口验证发放时间＋15min、serverNow及剩余不得超15min，保留mock时钟精确截止测试，**服务端授权代码和时长未改**；切语先等控件enabled及值正确再刷新，不放宽5秒可见断言。原本地5处旧文案／双栏／异步加载断言也已定向＋134全套通过。
- **最终完整回归已通过**：后台`sh_19c884748001u2y4ghf3KHHQwF`自动完成：accounts25/25、本地134/134、smoke-preview／smoke-pets／smoke-accounts跨服务浏览器重启／cloud-proxy全部通过；此前cloud15/15，合计174浏览器。新pending／邮件日期、私备注／已发布动向的重启保留与公共去私有字段断言已实际执行通过。WebGL错误为既有故障恢复用例的预期路径，不是失败。该测试流水线已结束；当前仅部署watch后台，无子agent。
- 并行审查已核对后端CPT固定源／缓存、news公开白名单／写前授权、账号备注边界、推荐人及异步字典；未改应用。仅增强`scripts/verify-live.mjs`的match-dist只读检查：news／news-status字段白名单、匿名operator-users／operator-news为401、CPT feed包装与66显式映射／时间字段；node --check通过，线上执行待发布。npx临时下载CLI超时后已定位现有27.16.2缓存，可直接运行`node <npm-cache>/_npx/b3ca12a867cd0704/node_modules/netlify-cli/bin/run.js`（缓存根由npm config get cache获取，不记录私人绝对路径），只读getSite再次成功：原2.2.0 ready、main／allowed=[main]未变，旧生产schedules=[]（符合尚未发布每日任务）。官方OpenAPI确认published_deploy.function_schedules可读验证name／cron；上线后检查包含cpt-refresh／`0 0 * * *`，不强制调用任务。
- **发布前准备完成**：生产2.2.0 `verify-live --pets`只读基线通过，原资产／账号保护／两模型不变，错误0／写入0；已明确暂存91个本轮文件，cached diff --check与未暂存diff均通过，Git fetch成功。索引91＋dist15文本高置信凭据／冲突／私人路径扫描零命中、排除路径0；首次命中仅为本次STATE记录的CLI个人缓存绝对路径，已改为`<npm-cache>`说明后重扫通过，无秘密外发（扫描不是绝对无秘密保证）。原Pets／DOCX／root两原图／产物未暂存。下一动作commit并push test，再确认生产仍旧2.2.0，main快进push。无后台／子agent，尚未commit／push／部署。
- **已提交推送应用**：91文件提交`4d4d854`已正常push test；之后CLI与`verify-live --pets`再次确认原生产仍2.2.0／6ae712f ready、原JS/CSS／账号保护／两模型不变，错误0／写入0。main从57fa030快进到4d4d854，已正常push origin main，无force／reset。当前在main，Netlify watch后台`sh_19c9ea47e001gMt9HEh38QgSdy`等待自动完成通知，不轮询；尚未确认新deploy ready或执行match-dist，不能标上线核验完成。下一步CLI getSite白名单核实commit／cron→verify-live --match-dist --pets→发布记录docs-only [skip netlify]同步main/test并回test。无子agent、未改计费或生产账号／业务。
- **生产已ready，最终核验未完全结束**：watch完成；CLI确认Production `6ae89b41c7c4ec4a01ab05ac` published ready／完整commit `4d4d854eb05871804f670d98cd8dac780378ba65`，publishedAt2026-11-02T14:16:54.913Z，原site／main／allowed=[main]保持，function_schedules含cpt-refresh／`0 0 * * *`。未强制调用任务，公共CPT仍内置2026-11-01时间，等待每日首次执行。
- 首次match-dist发现Windows CRLF国旗被base64原字节内联，与Linux Git LF不同导致universities chunk及循环import哈希联动变化，非应用逻辑差异。已在批准temp下建立4d4d854干净Git快照`flamescion-release-230-NeMAa8`（node_modules junction复用，git archive需`-c core.autocrlf=false`，tar的两Unicode文件名损坏已从相同Git blob补正，用户原件未动），独立构建**精确复现线上index-JtZlrf37.js**584,667bytes、SHA `d82f896b6ecebe0de855cb7b99f0fd8b22a7d93afe420c239ea1b317718366cd`，CSS原SHA不变。主工作区Windows dist未覆盖，源码未改／未重部署。
- 在该canonical快照运行`node scripts/verify-live.mjs --match-dist --pets`：JS/CSS原始SHA全匹配、flags／QQ／license、匿名账号保护／news与公告公开白名单／CPT66映射、仅当前2.3.0自动弹窗、中文／德语320px和完整手册检查均通过；最后芙卡洛斯20秒加载超时，单独GET原模型又出现TLS ECONNRESET，指向公网传输波动。**尚不能标两模型最终过**；下一动作仍用相同超时原命令复核，必要时只读记录浏览器网络失败，不改测试超时／认证／生产数据。已实际查看公网德语截图。无后台／子agent，当前main仅STATE未提交。

### 开发过程记录（后面的验证结果覆盖前面的待验证描述）

- 用户新增九项需求，验证后直接main／原公网，沿用test隔离验证→main；无子agent授权，不重设真实账号／密码／隐私／业务，不写生产测试公告、不改计费。2.2.0已完结，不重复部署。
- 已按序实读PLAN／STATE最新段／AGENT／AGENT_LIMITS，Git实查test同步origin/test，工作区只保留原未跟踪Pets／cpt1031.docx／root两QQ图。尚未改应用、跑本轮测试或提交／推送。
- 已核查App／OperatorConsole／RecommendationFields／Announcements／server accounts／planner Function／Vite：首页静态导入大院校库、配置和指南，初始index约1.33MB；将先测量再拆包。现CPT仅构建快照，本轮明确改为服务端自动更新与共享缓存，不浏览校网。
- 设计规格已写PLAN：CPT定时缓存＋知识库按需读与失败旧数据；推荐人pending与submitted互斥、手动邮件日期和费用左侧看板；最新动向投稿私审／admin二次编辑发布与红点；版本弹窗仅当前一版、历史记录保留。admin私有备注不写公开日志。
- **首个小步已实现（未完整验收）**：types/domain严格解析可选pending／emailDate（真日期、pending与submitted同时true拒绝），lib/recommendations增加互斥／状态／跨专业同名未提交聚合与手动邮件日期更新，旧missing不猜沟通或提交；RecommendationFields三勾选改姓名右侧、ProgramTable展示暂未提交。新RecommendationBoard费用左侧／≤900px上方、独立日期Modal保留失败草稿，notes保护不渲染、school/program沿数据投影。App与SupportArchive已接。部分填表内置档／排序／缴费安全推进、两种旧catalog先严验再补内置并保留配色，读取不改历史时间。
- 庆祝移至新建等待记录表右侧，礼炮改为星光上升＋柔光（保留随机烟花），无声有限／reduce静态；已删颜色Modal指定语句。styles、新phase28五语（繁体构建）与测试已接。仍未同步两手册／README／版本，其余news／CPT／性能／最新版本自动弹窗未做。
- 验证：typecheck通过；新phase28 6单测全过。完整313单测首轮311过，2旧测试硬编码application[1]指向被插入的新档而失败；已仅改按填表完成value寻找，原颜色／语义／历史断言未放宽，待全套复跑。定向phase27＋28 6浏览器首轮5过，唯一新隐私用例最后进入模式的按钮exact漏了辅助说明；已改/^详细模式 /，待复跑；此前互斥无confirm／日期保存取消／重载、旧庆祝／颜色与知识库、五语言320px都已过。实际已看德语320px看板／日期窗口截图，无裁切。无后台／子agent／阻塞。
- **首个小步复核完成**：完整313/313单测、phase28 2/2浏览器复跑通过；phase27 4项此前全过。未增加超时／重试，旧两处按value寻找原档位、模式按钮含辅助文本改正。当前首步已可继续，但最终仍须完整回归。
- **第二小步内部账号维护已实现并定向验证**：server/accounts可选operatorNote严格<=200，只有operator-users返回、普通profile／档案／分享不返回；operator-user-note同源JSON／角色／预览禁写／限速／会话写前复核／control CAS，不改档案／凭据／编辑授权。OperatorConsole紧凑自适应多列、用户名／备注即时搜索、草稿Modal保存取消／冲突刷新；usersRevision与invitesRevision分开且reload并发。仅docs/ACCOUNT_MAINTENANCE内部说明，不进公开日志。typecheck、accounts41/41单测（新增备注边界／不泄露／不改档）与新增账号浏览器1/1（密度／查询／保存取消／刷新／320px／普通账号隔离）通过。
- **第三小步动向已实现并定向验证**：新src/lib/news（既有26目的地多选／三倾向／4000字纯文本、公共白名单与版本已读）、server/news独立`latest-news-v1`严格存储／200总量20本人待审、用户投稿强制pending与服务端身份、admin编辑pending/published/rejected与确认删除、版本CAS／写前会话再核验。accounts接news与news-status公共GET、user-news-submit、operator-news/save/delete，角色／同源JSON／限速／预览禁写保持；公开接口不含姓名、submitter、创建时间或待审拒稿。无生产请求或数据。
- 前端LatestNews顶端用户投稿＋已发布列表、NewsManager平台审核／新建／编辑／拒绝／删除，失败草稿可原地刷新；useNewsUpdates延迟1.5秒轻量元信息、60秒／focus检查，打开成功只确认实际读到的发布版本，删帖不留幽灵红点；离线入口说明不联网。App把知识库／地图／动向给详细工作台（原管理工具仍仅admin），三按钮相邻；地图只预留Modal。OperatorConsole接审核面板。全新phase28英日德＋繁体构建已接，但两手册／README／发布日志仍未同步。
- 最新验证：**321/321完整单测、typecheck、git diff --check通过**；新news两账号浏览器2/2、phase28本地3/3通过，之前phase27 4项及账号备注1项通过。news实测用户私审→admin改文发布→红点→阅读消除／刷新、HTML纯文本不执行／不泄露投稿人、CAS冲突保留草稿、拒绝／确认删除及五语言320px26选项。已看德语320px审核截图；其后仅改news fields label为grid／textarea全宽、storage监听只读已读key不因其它业务写触发请求，仍须最终再验。
- **第四小步CPT已实现（尚未完整验收）**：server/cptSource词法解析cptmap DATA、不执行JS／追踪，固定cptmap及原Supabase API主机（redirect:error／8秒请求／2MB流式上限），同最近1000窗口与7天衰减算法，规则变动或66显式身份缺失拒绝更新；公开anon配置只在内存请求，不存储／输出。AI总结故障不阻塞社区状态更新。server/cptCache共享`cpt-reference-cache-v1`＋120秒CAS锁，6小时定时刷新、最近5小时防重复、失败保留前次成功记录／时间并标失败，12小时过期；公共cpt-reference GET只读不触发上游或写入，缺省返回原内置快照，坏缓存不覆写。
- 新netlify/functions/cpt-refresh按`0 */6 * * *`仅production运行，planner与其共用新server/netlifyRepository（原strong一致／ETag写入规则不变）。已读Netlify官方Scheduled Functions文档确认UTC cron、30秒时限、production-only scheduling及不能直接URL调用；本轮未改套餐。check-cloud-build已加入定时Function独立打包／production guard／客户端不含上游配置断言，尚未执行。
- 新src/lib/cptFeed最小公开schema；UniversityKnowledge按需挂useCptReference，只云端打开后读共享缓存（本机5分钟缓存），不阻塞内置浏览、无启动CPT请求，66身份id＋来源名匹配才覆盖cpt字段，不改排名／申请存档；显示成功时间／失败过期。UniversityReferenceDetails下侧已加用户指定免责声明并移除学校政策外链，动态来源与五语说明已接。此最新UI尚未跑typecheck／浏览器。
- CPT已执行：首次后端typecheck通过、server/cpt.test 4/4（固定GET端点／密钥不出结果／顶层计算／不执行JS／规则域名变更／AI可失败／字节限／共享缓存／失败保旧／并发锁／坏缓存／业务不改）通过；未实际请求本轮cptmap，未部署或写生产。
- **第四小步复核**：最新typecheck／325/325完整单测／build通过，定时Function及planner独立构建与客户端隔离检查通过。实际`collectLiveCpt`仅GET cptmap及其两API干跑成功（2026-11-02T10:50:48.960Z，66映射，normal9／review1／suspend56，Princeton suspend），只输出汇总、不保存上游anon配置／用户帖子，无学校官网请求、生产写入0。
- 新CPT账号浏览器首轮1过1失败发现开发StrictMode重挂导致两次共享缓存请求；已在useCptReference增加模块级在途Promise合并，不放宽请求次数断言，复跑2/2全过（打开前0、读取慢时内置可浏览、响应更新／关闭重开只1次、失败保旧／过期提示／免责声明／不改申请）。最新源码是在build之后仅加去重，因此当前dist不是最终包；仍须最终重build。候选拆包前基线JS1,370.77kB/gzip439.38、CSS69.10kB/gzip15.58；不是最终优化结果。
- 已核查性能依赖：App静态导入AdvancedAdmin、UNIVERSITIES、UniversityKnowledge、AdminGuide；AccountGateway静态导入OperatorConsole；schoolDisplay为英文精确名称回退静态拉入完整258院校库，应构建小型name→English索引（保留精确匹配／不猜简称／隐藏不恢复）后才能真正拆掉主包院校库。Information含ProductInfoBar／Provider／UserManualButton及两手册／RELEASE_NOTES，可拆轻入口与懒加载内容。locales仍静态合并全部旧手册／历史译文，须按实际体积决定分包，不能牺牲五语言。现DestinationSelector每旗独立`/flags/xx.svg`，大小实测es.svg81,502字节，其它绝大多<2.3KB；延迟来自首屏脚本＋多资源，应测量后决定小旗编译内联／缓存、大旗保持独立，保留原MIT许可与可读原文件，不手改旗图案。
- **性能测量工具已完成**：新`scripts/measure-performance.mjs`自动启动／关闭专用127.0.0.1:4182 dist preview，三个独立冷浏览器上下文、CPU4倍减速、阻断所有外站／API／非GET请求，用纯隔离本地档案测首屏、点击知识库、目的地下拉26旗全部完成；输出初始脚本raw／Node gzip与请求数。首次stdout彩色地址导致ready匹配失败，仅修ANSI剥离后成功，服务已关闭，无残留任务。**拆包前基线**：初始index-BzghAr5E.js1,370,774bytes／gzip437,471bytes（Node gzip与Vite439.38KB略异），三轮中位首屏1092ms／知识库1297ms／26国旗2159ms，26旗网络请求、内联0，三轮页面错误0。是本机CPU4x＋自动化开销，非公网SLA；不降低认证或安全规则测速度。
- **性能第一小步已写未完整验**：新scripts/reference-ui-plugin.ts注册Vite／Vitest两个虚拟模块：精确原名称／五语／alias→English索引（保留原first-match碰撞顺序，schoolDisplay不再静态导完整库）；25小旗原字节base64编译内联、ES81KB仍独立`/flags/es.svg`，不删原SVG／MIT许可、不改旗图案，DestinationSelector图片固定尺寸／async解码。src/locales.d.ts已声明。typecheck、phase25+28共10单测以及新referenceUi全名索引／flag原字节与无EU **2/2单测通过**；尚未重build／测优化后数据，App等仍静态拉全库，故还不能宣称首屏完成拆包。
- **性能第二小步已写（未完整回归）**：新Deferred.tsx按需异步载入＋共享Promise／已载组件，先立即显示本地加载Modal，失败保留工作台与档案、可重试；App的AdvancedAdmin／UniversityKnowledge与AccountGateway的OperatorConsole已延迟模块加载，Knowledge内部默认静态库从其自身chunk进入，不在App静态导。typecheck首轮遇TS7 contextual generic推never，已给三处deferred显式ComponentProps／空props泛型后**build通过**。三新chunk约16.54／14.56／8.98KB，独立universities231.97KB/gzip52.58。新index76UflCy7为1,202,362bytes／Nodegzip397,943bytes（Vite399.51KB），CSSz4FjNPSw69.15KB。
- 同一性能脚本再次通过、错误0，25旗内联、网络请求由26→1；但当前CPU4x三轮中位首屏1138ms／知识库1785ms／旗2500ms，**并未比基线1092／1297／2159更快，不可宣称已解决性能**。只能确认初始raw约降12.3%／gzip约降9%，请求减少；按需首次chunk有开销，时间受自动化／CPU波动影响，尚须继续优化并加缓存热次测量。新deferred加载／失败重试尚未专门浏览器覆盖。
- 继续定位：src/locales18文件合计约500KB源码，messages65KB、phase27 38KB、phase23 35KB等，全三外语＋全部中文key＋virtual繁体仍进入index。**优先评估编译期拆成单语言字典，仅当前语言按需载入**，避免强行删除历史记录或牺牲五语；涉及i18n.setLocale同步API、main首次渲染和i18n单测需谨慎协调，不把尚未译文的界面直接展示。Information轻入口与两手册／历史内容仍未拆。国旗ES81KB复杂SVG仍独立，可评估生成低分辨率无失真视觉PNG缩略（保留原SVG与MIT、非引入外链），先测量证实再做。
- 用户最新两次“继续工作”继续原任务，不改变范围。**性能第三小步已写未验证**：i18n-plugin编译四份按语言虚拟字典，i18n不再静态导全部messages／繁体；setLocale改async、按需共享Promise／15秒失败保原语言／竞态只接受最后选择，已缓存语言复用，未知／用户原文保留。main中性Flamescion加载页后初始化已有语言再渲染；失败用简中但不覆盖本机原偏好。LanguageSelector加载期间禁用并在失败提示，不改申请数据。i18n／access／information相关单测已同步await并新增竞态测试；尚未typecheck／单测／build／浏览器或性能复测，若续接先验证本步。
- **性能第三小步已验证**：typecheck、i18n／access／information 23/23单测及information＋phase28 8/8浏览器通过，五语手册／原文／320px／异步切语未丢档；build成功（四语言独立chunk约199–229KB，主index-CVJG5xR0.js580,545bytes／Nodegzip174,091bytes，Vitegzip174.89KB）。同一CPU4x三冷上下文测量三轮错误0，**中位首屏882ms／知识库874ms／国旗661ms**，旗请求1、内联25；相对初始1092／1297／2159约减少19%／33%／69%，主raw约减58%／gzip60%。是本机自动化对比非公网SLA，后续改文案须最终重build再测。Information轻拆与ES栅格缩略暂不做，已有实测提升且不必为本轮继续扩面。
- **最新版本自动弹窗已写未验证**：新LatestReleaseNotice由全局ProductInfoBar挂载，仅当前APP_VERSION条目、750ms后无其它Modal／表单焦点才显示；单键`flamescion.release.seen.v1`只记最新已确认版本、跨标签确认可关闭，旧版本弹窗不会排队，历史手动记录／维护者独立公告保留，无API／业务写入。五语文案已接。三Playwright配置及手动newContext都显式已确认访客fixture（只release key无账号权限），preview/pets/accounts脚本同样预填；新release-notice浏览器独立清空storage覆盖新访客、旧版本替换、编辑延后与草稿保留。verify-live match-dist加入真实最新弹窗只读核验。尚未运行这批测试；当前package／release记录仍2.2.0，待两手册／README／版本阶段统一升2.3.0。
- **最新复核**：typecheck／328/328完整单测通过（含CPT每日1次修正）。release浏览器先因原生JSON无named version export、后因本地首登是内联form而非dialog导致测试定位失败；已改helper默认JSON import与实际.login-form定位，不改应用或放宽编辑保护，复跑**2/2通过**（最新单条／本机确认／历史保留／旧版替换／表单草稿不丢）。所有后台已结束。
- 当前下一步：文档／版本收尾，先同步workflowGuide推荐人三状态与邮件日／board、quickGuide旧礼炮和“两项”措辞、universityGuide CPT每日缓存与免责声明、两手册公告／动向／最新版本提醒／地图预留；phase28补这些完整共享段落三外语翻译（繁体构建）。package／lock／RELEASE_NOTES升2.3.0，公开日志绝不加账号备注。再README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／UNIVERSITY_DATA及verify-live版本断言，最后全套验收与发布。尚未运行全浏览器／四preview／launcher／Excel／audit；未commit／push／生产部署。
- **版本／两手册已写新候选，尚未验证**：package／lock根与packages根版本改2.3.0；RELEASE_NOTES新增5条公开功能（不含账号备注），src/data/release230Guide共享网申／推荐人看板／动向／admin审核／自动更新弹窗／性能段落接入两手册；workflowGuide三状态和邮件隐私、quickGuide三状态／改名日期／星光位置、universityGuide每日CPT与免责声明已同步。phase28补齐这些共享段落及5条发布说明完整英日德，繁体构建。当前根README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／UNIVERSITY_DATA和verify-live旧文字断言还未更新；e2e-cloud:207仍旧2.2.0需改。新doc后未typecheck／unit／浏览器／build，328单测为前一小步结果。
- **文档／版本候选最新验证**：根README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／UNIVERSITY_DATA已同步2.3.0与每日缓存，明确尚未发布；现有Netlify徽章补Schedules能力，无新运行时依赖。verify-live新版本条目／手册关键词已改，匿名最新弹窗只读检查已加；cloud版本断言2.3.0。新phase28-performance三浏览器覆盖延迟功能即刻反馈／25内联旗／单语言字典重用／失败不白屏且显式确认reload，**与information5＋release2合计10/10通过**；最新typecheck与**328/328单测通过**。
- 新smoke-accounts补pending=true＋邮件日期2026-11-02通过UI保存及跨重启精确保留／分享移除；平台私备注与已发布动向也经UI写入独立服务并在后续重启检查（仅本机临时库），尚未执行最新smoke脚本。不要改生产测试数据。
- **下一步首个动作**：最终build→Function独立隔离／性能复测（当前dist仍为写文档前的CVJG5xR0，不是最终）→完整本地预计134、cloud15、accounts25浏览器（以--list实数为准）→四preview与重启／launcher／uv Excel／audit；全部通过后正常提交push test、核实生产仍2.2.0，再main快进push／原Netlify ready、verify-live --match-dist --pets与发布记录。当前无后台／子agent／阻塞，未commit／push／部署；已有用户明确上线授权不需再次询问。
- **最终候选build已过**：JS index-DhfhLGep.js584,667bytes／Nodegzip175,604bytes（Vite176.45KB），CSSindex-z4FjNPSw69.15KB；四语言、三功能、院校库、舞台独立chunk均生成。最终性能原条件三轮错误0／旗1请求＋25内联，但时间中位1041／3017／2617ms波动明显，已保留真实结果并撤回稳定毫秒提速说法，不降低认证／安全／测试要求。此后仅README／ACCEPTANCE／STATE实事求是更新，不改应用。
- **当前活跃后台**：完整本地浏览器单worker `sh_19c690c29001I4nlFW0JYaQNei`，等待自动完成通知，禁止轮询；此期间不改src/server/config或同时跑其它浏览器。可并行Function独立打包／launcher／uv Excel／audit／只读Git与源码核查。尚未commit／push／部署，无子agent。
- 并行非浏览器验证已过：planner＋每日cpt-refresh独立打包／static隔离、launcher13/13、uv离线Excel原22完整一致、npm audit生产依赖0漏洞；diff --check与verify-live／smoke-accounts语法通过。Git fetch成功，大学JSON／显式CPT映射／public原旗与QQ资源diff为0。候选87文本＋dist15文本高置信JWT／token／私钥／冲突／私人路径扫描零命中（非绝对无秘密保证）；原Pets／DOCX／root两图未纳入扫描或暂存。
- Netlify CLI只读白名单核验仍原siteId／main／allowed=[main]，published `6ae712f689fa9d7202d7f8c3` ready、commit f798ebc，生产2.2.0未变，没有部署或生产写入。当前候选JS SHA256 `5b49de21b794570310a2fb6893f1fb0f8620a173022a5fc9b85cc4e185f468fd`，CSS SHA256 `b8d491be17b67f39d6b1cd382146b4e69ef2a34ee3f6a7dbde30032def4237a2`；此后仅进度／验收文档更新，不改应用。
- 首轮134已自动通知结束，5个旧断言按新需求修正并定向5/5通过：application／phase15待确认→暂未联系；phase22费用通过supporting-grid仍紧邻规划且左侧看板、异步切语等enabled才读文；phase25先见真实university-body再量高，保留原900px不随搜索数变化要求。已实际查看本轮德语320px与知识库原生滚动条／内联国旗截图，无横溢或旗缺失。新流水线后台`sh_19c7c8e6f0016ck27mhwXePo2v`运行中，详细顺序见顶部摘要，不能在其运行时改应用；收到完成／失败通知后按输出接续。
- 流水线最新结果：cloud15/15通过，accounts23/25（临时授权响应真实I/O毫秒、首登切语未完成即刷新）；已只修e2e-accounts两处时序断言，服务端未改，不放宽超时／重试／安全截止。下一动作定向2项，再accounts25→本地134→四preview；当前流水线已结束，无后台。
- **下一步第一个动作**：按上条依赖发现拆包和优化旗交付，然后重build运行同一性能脚本记录前后，不把当前dist当最终包。可先生成精确English小索引解除schoolDisplay全库引用，再App/AccountGateway懒加载Knowledge／AdvancedAdmin／OperatorConsole，Information轻入口分离，评估locale重复文字。随后仅最新版本自动弹窗、两手册／README／版本2.3.0与全五语言同步，最后完整三浏览器／四preview重启／Function／launcher／Excel／audit隔离验收test→main→原公网。自动弹窗需同步普通浏览器为已确认老访客fixture，并独立覆盖新访客／版本替换／编辑延后，不可禁用生产功能来通过测试。性能脚本已预填`flamescion.release.seen.v1`为当前package版本，用于后续测已确认访客。当前package仍2.2.0；无后台／子agent／阻塞，未commit／push／部署。

## 当前 Phase27 / 2.2.0（已完成并上线核验）

### 最新摘要（优先于下方过程记录）

- 八项功能、两本手册、README、五语言与2.2.0全部完成。**最终307单测、本地126／cloud15／accounts20（161浏览器）以及build／Function隔离、launcher13／Excel22／audit生产0漏洞、四套preview／跨服务浏览器重启全部通过**。无新运行时依赖或技术栈，无子agent。
- 应用59文件提交 **`f798ebc92dd7fc10679c90443f297ea678e6d3e0`** 已先正常push test；再次核验旧生产未变后main从f951314快进正常push，无force／重置。Netlify **Production `6ae712f689fa9d7202d7f8c3` published ready**，commit正确，原siteId／main／allowed=[main]保持。
- **verify-live --match-dist --pets完整通过**：线上JS BI5fTG0J SHA256 `29b80f07c3dceaead09cc1d7008748674b7c3133aca77e30c0ff14859225f536`，CSS hUQXAP9T SHA256 `86beb275691924f94e370f3a61e9f1eb0505b33d77b2b61243caa24b9ccba9ae`，均匹配最终dist；两QQ图／国旗／许可、2.2说明／13节手册／额外链接／原署名、中德320px、账号与公告保护、两舞台模型均正常。已看公网德语截图，页面错误0／生产写入0，未登录真实账号或操作业务／密码／隐私开关／公告。
- CPT已按cptmap实际规则采集593线报／335初始校，66USA映射＋9未覆盖，Princeton社区suspend；不浏览院校官网、第三方写入0，未存anon配置。258校除cpt字段外与HEAD逐字段全一致。
- 原账号、密码、隐私开关、业务与计费未改；原Pets／DOCX／root两QQ原图未提交。索引57文本＋dist35文本高置信凭据／冲突／私人路径扫描零命中、排除项0，不作绝对无秘密保证。source生成coverage文件仅行尾差异，规范Git blob哈希与HEAD相等，无数据变更，不需提交。
- 功能、验证和上线无待办。6份发布记录提交 **`af5e236`** 已用`[skip netlify]`同步本地／远端main与test，已回test；CLI再次确认生产仍为`6ae712f689fa9d7202d7f8c3`／f798ebc ready，文档提交未替换生产。最后一次`verify-live --match-dist --pets`再次完整通过、页面错误0／写入0。原未跟踪素材／DOCX／两原图保持。
- 本次仅保存已完成结束断点，不改应用、不重复部署。不操作生产业务或计费，无后台／子agent／阻塞；恢复时先实查Git，不把下方历史“待发布／未提交”当成新待办。

### 发布前核验过程（以下旧待办均已完成）
- **所有发布前验证完成**：最终307单测／161浏览器及四套preview／跨重启全过（新lilac保存／只读分享／跨重启、冻结不改／业务时间不改已实测）。最终dist JS BI5fTG0J SHA256 `29b80f07c3dceaead09cc1d7008748674b7c3133aca77e30c0ff14859225f536`；CSS hUQXAP9T SHA256 `86beb275691924f94e370f3a61e9f1eb0505b33d77b2b61243caa24b9ccba9ae`，源码之后未改。verify-live --pets原2.1.1基线全过，错误0／写入0；CLI白名单再次确认原站／main／allowed／旧deploy保持。README等已写验收完成待发布。
- **下一步第一个动作**：明确暂存本轮文件（排除原Pets／DOCX／root qq.jpg和group.jpg／产物），cached diff与高置信秘密／私人路径／排除项扫描→正常commit／push test→确认生产仍旧2.1.1→main快进正常push→原Netlify watch／白名单核实本commit ready→verify-live --match-dist --pets→发布记录[skip netlify]同步main/test回test。用户已授权直接执行，无后台／子agent／阻塞；尚未commit／push／部署。
- 已明确暂存**59文件**，cached diff --check通过；索引57文本＋dist35文本高置信凭据／JWT／私钥／冲突／私人绝对路径扫描零命中，排除路径0（不是绝对无秘密保证）。root两原图、原Pets／DOCX／备份／产物未暂存。下一动作正常commit并push test，再生产基线后main快进；尚未提交或推送。
- 最新最终CSS后：build／typecheck通过（JS `index-BI5fTG0J.js`1,331.17kB/gzip427.32，CSS `index-hUQXAP9T.css`65.33kB/gzip14.79）；四入口五语言严格文字边距定向1/1、**完整cloud15/15通过**。下一动作最终本地126独立完整复跑，再accounts20最终复跑与四preview／重启；无后台／子agent。此后无真实问题不再改应用，之前CODBSKb0／BsK__nbq不再是最终资产。
- 跨标签页接收端前台化后原两项定向2/2通过，仍检查未授权卸载、备注禁用及坏数据不残留；未改应用或放宽断言。下一动作最终本地126完整复跑（dot reporter减少日志）→accounts20完整→四preview及重启→最终hash／生产基线／明确暂存秘密扫描→test→main→原Netlify与match-dist／pets只读核验。无后台，无待用户确认。
- 最终CSS全本地126首轮124通过，两个旧跨标签页用例（密码移除登出、旧备份弹窗备注同步）失败；先原样定向2项，密码通过、备注仍失败。**截图实际已显示期望备注而轮询最后读空**，指向后台Edge标签调度，应用本轮未改storage／auth。只调整测试为等待写入端确认已实际完成导入，再bringToFront接收端执行原5秒断言；损坏数据与权限卸载断言原样保留，不改应用、密码强度、超时或启用重试。需定向与最终全套复核，尚不能标126全过。

### 过程记录（早期待办由上方最新摘要覆盖）

- 已收到用户八项功能与两手册／README更新，验证后直接main及现有公网；沿用test隔离验证→main，不动生产真实业务／账号／密码／开关。无子agent授权。
- 已依次实读PLAN／STATE全部、AGENT／AGENT_LIMITS并检查Git：当前test同步origin/test；既有STATE为三次只读调查／赞助方案记录，不覆盖丢弃。原未跟踪Pets／cpt1031.docx保留；新增用户qq.jpg／group.jpg供本轮官方账号图片使用。
- 实际已完成：规格写入PLAN；尚未修改应用、采集本轮CPT或运行测试／build，未commit／push／部署。公网仍2.1.1应用d8e6f2a。
- 设计：手机筛选可折叠；注册明确本人管理员及初始密码不重复设置；等待8浅色可选字段（未设／未来强制灰、Offer独立喜庆）＋主动随机无声庆祝；反馈四入口，爱发电仅自愿捐款外链；未来地图／校徽／考研保研仅文案。
- 下一步第一个动作：核查Knowledge／Waiting／注册引导／Feedback／两手册与CPT采集生成器，按小步实现兼容schema和交互、五语言与测试；本轮CPT仅cptmap及其公开Supabase只读，不浏览院校官网。
- 活跃后台／子agent：无；阻塞：无。尚未完成其余全部开发／验收／发布。
- 小步实现（尚未验收）：Knowledge将说明／筛选／结果全部放同一滚动体，手机默认折叠筛选，展开仍随内容滚走。waiting可选8浅色严格字段、未设／未来灰优先、喜庆Offer、管理员独立颜色窗口、有限无声随机庆祝与减少动态；颜色不改业务时间（serverStamped比较排除color，仍对真实起点／冻结变更打时间）。已接网申向右条纹动画，不改宽度。
- Feedback已改四入口并保留发送接口／切换草稿；自愿捐款爱发电外链、永久免费不商用文案、两QQ官方图与号码（已查看用户图片并只复制到public/support，原件保留）、仅未来规划文案。注册／首登引导明确自己就是管理员、已有初始管理密码只需验证，不重设凭据。主要文件components/{UniversityKnowledge,WaitingPanel,Celebration,AccountFeedback,AccountGateway,AccountOnboarding,AdminLogin}、lib/waiting、types、styles、data/support、server/handler。
- 已执行typecheck一次通过（等待／知识库小步之后；最新反馈／server变更后尚需复跑）。尚未新增／运行本轮测试、CPT采集、两手册／五语言／版本／README、build或发布。下一步先采集cptmap有效社区状态并显式映射，再同步简洁指南与两手册五语言和自动测试。无后台／子agent。
- CPT采集与生成小步已完成：只GET cptmap源码及其公开Supabase，复核实际effStatus／voteWeight／回复分组，与页面同最近1000窗口；实际593线报，335初始学校，66显式对应＋9未覆盖，最终normal9／review1／suspend56，Princeton由normal经4suspend/2normal加权为suspend。快照2026-11-01T09:02:02.565Z存scripts/data/cpt-community-reference.json，保存顶层最小id/status/date、聚合与来源哈希、独立AI总结；不存公开anon key、帖子姓名或全文，不执行第三方JS，无院校官网请求、第三方写入0。generator改社区源，258库已生成（其它学校身份／排名未主动改动）。新增lib/cpt纯计算，UI展示社区口径／计票依据／AI独立标签。
- 两手册已加入共享quickGuide八项简明指南、等待色／手机筛选／反馈说明、版权感谢／底部额外链接；公开说明书引文移到开始段尾，紧接一分钟上手、再查看模式。模型署名直接复用registry两现有作者，原文保留；新phase27英日德译文与繁体自动转换接入。版本package／lock及release已2.2.0（源码版本状态不代表已验收或上线）。尚未更新README／根验收部署／数据说明。
- 最新typecheck在生成后发现Program缺import、JSON basis宽类型，已修import及显式cptBasis收窄，尚未复跑。接下来优先新增CPT算法与快照、颜色／时间／隐私／严格导入单测；同步旧手册章节和DOCX旧断言，typecheck＋全单测，再浏览器适配与新功能实测。所有改动未commit／push／部署，无后台／子agent。
- **306/306完整单测与typecheck已通过**（新增CPT3、waiting3，旧手册／版本／社区快照断言已同步）。README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／UNIVERSITY_DATA已写2.2.0候选状态和社区数据来源，明确尚未发布；未新增依赖／技术徽章。verify-live更新13章节、quick／外链／署名原文豁免和两QQ图片哈希，smoke-accounts已加入第二专业lilac颜色与跨重启／分享／不改业务时间检查，尚未执行。
- 首轮定向12浏览器8过4失败：手机英文字段收起按钮继承nowrap导致真实横溢（已让toggle自然换行）；新等待测试注入非规范ISO时间被严格拒档（测试已改.000Z并先parseBackup验证，不改校验）；新quick选择器同时命中标题和section（已限定section）。其它8项包括五语言手册／聚焦／社区Princeton／QAT资料／庆祝两随机类型与reduce均过。尚未复跑这4项修正。
- 新增server/accounts颜色真实保存／400原子拒绝／只读401／账号隔离／分享投影测试，以及accounts第20项五语言四入口／图片加载／外链无请求／切换草稿／未改档浏览器，均尚未运行。下一步第一动作：全单测（预计307）＋typecheck及phase27／phase26定向复跑，之后账号20（含新引导）、所有本地126／cloud15与四preview等完整验收。无后台／子agent，未commit／push／部署。
- **最新完整307/307单测（含新增账号颜色）及typecheck通过**；diff --check、verify-live与smoke-accounts语法通过。当前定向phase27＋phase26共8浏览器后台`sh_19664a575001PRoxKCyVV0FIBY`等待通知，不轮询，不在运行期间改src/server或并行其它浏览器。
- 接下来发现需同步的旧断言：e2e/information.spec.ts:44与sensitive-detail.spec.ts:141的英德手册无中文检查须仅移除明确data-verbatim模型作者署名后检查（不豁免UI）；e2e-cloud/cloud.spec.ts:206版本改2.2.0。未改这些3处；收到后台结果后再处理与复跑，若手机toggle仍横溢先定位真实元素。不改变原安全／权限／超时要求。
- 定向8/8已全部通过（phase26＋phase27），手机英德横溢修复与颜色／冻结／庆祝／quick／QAT／Princeton均过。上述旧手册检查与cloud版本3处已同步；另避免颜色保存失败时显示重复通知（root在颜色Modal期间不重复渲染）。后台已结束，无子agent。下一步最终build／完整本地126与accounts20／cloud15、四preview等；仍未发布。
- **当前活跃后台**：完整本地126浏览器`sh_196668c25001nozv7JZRBhJCe0`单worker运行，等待自动通知，不轮询、不在运行期间改src/server或跑其它浏览器。已完成build／typecheck，候选JS `index-Z6_R7p6A.js`1,331.05kB/gzip427.29，SHA256 `19772DA6972C03D2F0F2F894F26CBF3DE79F38E6AB2BEBF9008179619417B146`；CSS `index-BsK__nbq.css`65.24kB/gzip14.78，SHA256 `E45104036B5B185605F2B382D220816714D1D1A9E28BCDF2B948E168D814A7E1`。若后续改文案需重建。
- Function独立构建／静态隔离、launcher13、uv Excel22、audit生产依赖0漏洞通过，git fetch成功。258校除cpt外逐字段与HEAD完全一致（身份／五语／国家／全部排名／关系均未变）；snapshot＋dist JS/CSS无JWT／公开anon key高置信命中，最小报告字段校验通过。已实际查看德语320px展开／滚后截图，筛选按钮自然换行、内容可滚开无横溢。
- Netlify只读白名单核验仍原siteId／main／allowed=[main]，published `6ae5f1c1c9f37ef54d1d2f19` ready／commit d8e6f2a保持。尚未跑本轮生产浏览器基线或任何部署，生产业务写入0。
- 待后台结束后的小修：quickGuide准备段“点编辑”应更准确为“点要填写的材料”（组件实际点项目卡片进入，不是单独编辑按钮），英日德对应同步；然后重build／全unit及受影响手册浏览器。e2e/phase23旧署名紧随terms断言已改紧随新增links（仍位于条款后），不会改应用。完成余下accounts20／cloud15／四preview（含新颜色跨重启）与完整验收，才test→main→原站发布。无子agent，未commit或push。
- 全套运行时另审到configuration-waiting旧固定底色预期仍为排序蓝色，本轮按用户色彩保存应保留sky并用brightness(.96)视觉加深；已只更新旧测试为skyRGB＋拖起filter加深和静态虚线断言，不改应用／交互／取消或权限断言。该文件若已被worker导入，首轮可能仍报告旧色断言失败，待定向复跑。

## 最新内容规划：爱发电赞助档（草案，未实施）

- 用户要求为网站规划六个角色主题的订阅价格与赞助名称，偏好相关事件／纪念数字并拉开档位，不按列举角色排序；本轮仅文案／方案，不授权接入支付、改网站权限、上架爱发电或改Netlify计费。
- 拟推荐月度自愿赞助阶梯：星光熠熠5.01（S5E01初登场）、炫舞银16（电影大陆2019-08-16上映取日期16）、寻梦者29（2024-02-29第二部上线取29）、芙宁娜50（五百年主题缩放）、林德薇恩·挽昼73（七位初代虚狩＋三大分身的创意组合，不冒称生日／官方编号）、琪亚娜120.70（12月7日生日数字1207）。全部为待用户选定的定价建议，不是已生效套餐。
- 公开资料核对：电影中文维基确认大陆上映日；Honkai Impact 3rd英文维基确认第二部2024-02-29；BWIKI林德薇恩页确认初代挽昼三大分身之一／空域巡戍局，初代七位资料由公开百科／社区结果交叉参考；星光S5E01及角色生日由公开检索交叉参考。内置websearch无结果，改普通Bing公开页面；官方挽昼WIKI返回验证图、部分百科403，不绕过，不声称全部直接官方核验。
- 价格区分优先于把10.13／12.07等相近生日金额硬塞进同档区间；数值缩放及73组合明确属于方案创作。建议共同功能／安全保障不按赞助价分层，权益只提可选致谢／开发日志／意见征集，不承诺已实现的付费功能、定制、时限或永久服务。角色名称致敬不等于模型／贴图商业授权。
- 唯一项目变更仍为STATE记录，应用／配置／生产／真实业务与计费未改。活跃后台／子agent：无；下一步向用户提交方案，等待选定；不自动实施收费或上架。

## 最新只读调查：现有公网可持续使用时间（已完成）

- 用户仅要求检查 `https://kiana-planflamescion-applymaster.netlify.app/` 还可用多久；授权范围为只读可用性／已有Netlify团队套餐与额度核验，不改套餐、支付、自动充值、降级计划、部署或应用。
- 2026-11-01约07:59 UTC：首页／当前JS CJeXv2SK／CSS BktHte5A均200；account-status为200、enabled／initialized=true、account=null，匿名data为401。原siteId与Production `6ae5f1c1c9f37ef54d1d2f19` ready、commit d8e6f2a保持。
- 现有CLI只读getAccount核验：Personal，plan_credits=1000，active、未超额、非试用，auto_topup_enabled=false；**已有scheduled_downgrade_date=2026-11-26，目标Free**，并非网站到期日。本轮未设置或更改降级。next_usage／billing周期为2026-11-26（接口给16:00+08；额度块到期给同日00:00UTC，仅报告日期，不将时间差冒充固定关站时刻）。
- 从Netlify管理前端公开JS发现其真实GET接口 `/{team_slug}/billing/credits`、`/billing/credit_usage`、`/credit_usage_insights`，复用已有CLI认证仅在内存请求，不输出／保存token。余额GET首轮超时，单独重试200：**已用210.5973821061／剩789.4026178939／总1000，额外包0**。套餐capabilities.credits.used=0不是实时余额，不采用。分项195 credits来自13次生产发布，运行相关约16.17；分项合计211.17与余额微差为不同统计快照／结算时差，余额以ledger为准。
- 以10-26 07:00UTC至11-01 07:58UTC约6.04天粗估：含发布约34.96 credits／天，若完全延续此开发频率当前余额约22.58天、北京时间11-24前后耗尽（不是保证停站日期）；排除发布日常约2.68／天、30天约80，若流量／运行特征不变且减少发布，300／月Free也有余量。官方现行规则Free300／Personal1000、生产发布15／次、额度耗尽可暂停团队站点；流量或其它团队项目变化会改变估计。
- 唯一项目变更为本STATE调查记录，未改应用／配置／账号业务／密码／生产部署／计费，未提交／推送。活跃后台／子agent：无；阻塞：无。调查完成，下一步向用户说明余额、已有11-26降级与两种消耗情境；任何优化／套餐变更需另行授权。

## 最新只读调查：cptmap 普林斯顿状态接口（已完成）

- 用户本次仅要求定位第三方网站“普林斯顿大学－暂停/收紧”的存储和更新接口；不启动开发，不沿用旧发布授权。已实读四份规则并核对Git，test同步origin/test，原DOCX／Pets未跟踪项保持。
- 公开首页 `https://cptmap.com/` 的内联 `DATA` 中 Princeton University 初始 `status:"normal"`。实际展示由 `effStatus()` 从 Supabase `https://mzbnareewrxmvmdcwkbl.supabase.co/rest/v1/cpt_posts` 的顶层线报 `school`／`color`／`created_at` 计算：状态票按7天半衰期加权，平票取更严重；无有效状态票才用静态status，点赞up不参与状态计算。
- 只读GET（使用网页公开anon配置，不保存key）核验：页面同窗口最新1000上限内实际593条；普林斯顿6条全部在窗口，suspend4／normal2／review0，加权结果suspend。最新一条2026-09-09T03:33:46.260341Z；这是社区判断，不等于已核实的官方政策。
- AI文字另存 `cpt_summaries`（school／summary／updated_at），该校返回“暂停/收紧”总结，updated_at为2026-09-09T07:00:25.101Z。前端注释称每日凌晨生成，未审计服务器定时任务实现。
- 更新入口已从源码确认：`quickSubmit()`／发布线报表单 POST `/rest/v1/cpt_posts`，写入school／color／detail等，成功后立即重绘；`loadPosts()`初次执行且每60000ms轮询。未发任何POST／PATCH／DELETE，不执行第三方JS／追踪；未改应用、数据源或生产，唯一项目变更为本STATE记录，未提交／推送／部署。
- 活跃后台／子agent：无；阻塞：无。调查已完成，下一步只向用户说明接口与动态计算规则；后续实现／更新项目数据需用户另行要求。Phase26以下已完成状态保持，不重复部署。

## 当前 Phase26 / 2.1.1：已完成并上线核验

### 最新续接摘要（优先于下方过程描述）

- 七项源码、258校库、QAT／QAR、DOCX CPT、两本手册／README／五语言／2.1.1版本已完成。内部兑换后15分钟、码仍60秒，仅内部维护／测试，不在公开更新日志。原cpt1031.docx／Pets不提交，不查询外部CPT。
- **最终300/300单测、122本地＋15cloud＋19accounts（156浏览器）全部通过**，build／typecheck、Function隔离、launcher13、Excel22、生产依赖audit0漏洞及四套preview／跨重启全部通过。德语320pxQAT截图已看，全部授权与隐私断言保持。
- 最终dist JS `index-CJeXv2SK.js`1,221.81kB/gzip384.93，SHA256 `296F18DD7F672188060550D607CE88E4BEB29756E16E7BF1614F3923201ED7C0`；CSS `index-BktHte5A.css`61.73kB/gzip13.93，SHA256 `67643A7CF054AD9C577BDB8E4920F2EF1F2EF818078421C5AC4EF30F93D99B69`。之后不改应用源码。
- 发布前生产`verify-live --pets`基线通过（首轮Focalors公网加载20秒超时，原命令重试通过，未改超时）；test推送后再次确认旧2.1.0原deploy／资产／账号保护未变，错误0／写入0。
- 应用52文件提交 **`d8e6f2a0413a1f21446341018b51f63f3af0b63a`** 先正常push test，再main从974d37e快进正常push，无force／重置。Netlify **Production `6ae5f1c1c9f37ef54d1d2f19` published ready**，白名单核验commit正确，原siteId／main／allowed=[main]保持。
- `node scripts/verify-live.mjs --match-dist --pets`**完整通过**：线上JS／CSS原始SHA与上述dist一致；qa等国旗／MIT许可、2.1.1说明及手册的258／QAT-QAR／DOCX、简中德语320px、账号true/true与匿名data／反馈／公告管理401、公告公共白名单及两模型／原署名／测试标识均正常。已看公网德语320px截图，公开更新条目无内部授权变化；页面错误0／生产写入0，无真实账号登录或业务／密码／开关／公告操作。
- 发布记录6文件提交 **`9f239d8`**（`[skip netlify]`）已同步本地／远端main与test，已回test。Netlify再次确认仍为上述应用deploy，文档提交没有替换生产；最后一次`verify-live --match-dist --pets`完整通过，页面错误0／生产写入0。
- 功能、验证、上线与发布记录均完成，无待开发／部署项；本次仅保存结束断点，不改应用、不重复部署。当前test，原DOCX／Pets仍未跟踪且未改动。无后台／子agent／阻塞；恢复时先实查Git，不把下方历史“未提交／待上线”当作新待办。

### 本轮发布前复核记录（以下待办已由上方成功结果覆盖）
- 续接后实读规则并核对diff／Git，test未提交；再次fetch完成，diff --check通过。额外逐字段核验原248校的身份／名称／国家／五榜／National全未改，恰好10新增；DOCX导出只有id／nameEn／status／原状态／段落，无排名；公开2.1.1说明与CHANGELOG未含内部授权变化。verify-live仅加强qa旗／QAT-QAR与258／DOCX手册及公开日志保密断言，语法通过，不影响最终应用资产；修正ACCEPTANCE已过期候选措辞。下一步明确暂存52个本轮文件后扫描索引与dist，再正常提交／推送。
- 已明确暂存52个本轮文件，cached diff --check通过；索引52＋dist35文本高置信凭据／冲突／私人绝对路径扫描无命中、排除产物0（非绝对无秘密保证）。原Pets／DOCX保持未跟踪，最终JS／CSS哈希复核一致。下一步应用提交并正常push test，再只读确认旧生产原deploy未变后main快进发布；未操作生产业务／账号。

### 本轮过程记录
- **上述文档待办现已完成候选版本**：package／lock2.1.1、公开RELEASE_NOTES四条（不含内部授权时长）、共享两手册指南20币种／26目的地／258校／关联五榜／DOCX来源、Admin配置遮罩说明与phase26完整五语言；README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／UNIVERSITY_DATA已同步候选，明确未发布。新德语320pxQAT截图已实际查看，校区名／阿文名／本校NA与独立滚动正常。
- smoke-preview目录258、cloud目录258／版本2.1.1、verify-live新版本文字关联院校／258／QAR／DOCX／草稿已同步。**build／typecheck通过**：候选JS `index-CJeXv2SK.js` 1,221.81kB/gzip384.93，CSS `index-BktHte5A.css`61.73kB/gzip13.93。完整unit新文档后299/300，唯一旧手册测试禁止一切“.docx”，与用户明确CPT来源名冲突；已仅豁免精确cpt1031.docx标签，保留其它DOCX／私有Pets路径／内部名称全部禁用，尚未复跑。
- 当前无后台／子agent。下一步第一个动作：复跑全300单测；定向information/manual/phase24/26查新译文与旧THA空态断言（现在Chula一校，不应再期待0）；随后完整本地122／cloud15／accounts19（含900000ms授时断言），Function／launcher／Excel／audit／四preview及最后生产旧2.1基线→暂存排除DOCX/Pets→test→main→原站。所有改动未提交／推送，生产仍2.1.0。
- **最新完整单测300/300通过**。新文档后定向浏览器21项20通过、1项只是旧其它目的地代码清单漏QAT；已补QAT于NZL后、RUS前（原热门／键盘／取消／隐私断言保持）。其它20项包括新4项、Admin／User两手册及五语言320px、Chula取代THA空库并保留无结果测试全部通过。当前无后台。下一步最终build及完整122本地→cloud15→accounts19→其它全套隔离验收；如源码不再改，记录最终资产hash并按用户授权直接发布。未提交或部署。
- **最终源码完整本地122/122浏览器通过**（12.3分钟）；最新build仍JS CJeXv2SK／CSS BktHte5A，typecheck通过，完整单测300/300。所有新版QAT／关联／CPT／遮罩／五语言及原安全流程通过，未提高超时或引入重试。无后台／子agent。下一步cloud15、accounts19（新15分钟授时响应断言）、Function／四preview／launcher／Excel／audit、生产基线／暂存扫描／test→main→原站核验；未commit／push／部署。
- **完整三套浏览器156/156通过**：本地122、cloud15、accounts19（包括900000ms服务端授权响应、重发撤销／只读草稿保持，未将此写入公开日志）。300单测／最终build通过；无后台／子agent。下一步只剩Function／launcher／Excel／audit与四preview重启、最终hash／生产2.1基线／暂存审阅扫描、test→main→原站ready与线上只读核验／收尾。

- 已收到用户七项需求及验证后直接main／原公网授权；无子agent。按序实读PLAN／STATE／AGENT／AGENT_LIMITS。Git仍test与origin/test同步974d37e，仅原Pets＋新用户`cpt1031.docx`未跟踪；上轮bug.png已不在工作区，本轮未删除。原DOCX／Pets不提交。
- 已核查本地248库生成／排名事实、11伙伴关系、目的地／币种、AdvancedAdmin与15分钟相关服务端。临时授权现兑换后仍沿用码的60秒expires，应把兑换后到期独立延长15分钟，不延长未兑换动态码的有效期；服务端两次检查与重发撤销保留，不能在公开release notes记此项。
- 已只读提取DOCX正文（不执行宏或外部关系），SHA256 `5b61fa031900f7e38dd43e6bcf5a275d4dd2ad728191ec6d3107d6d62507aee9`，正文为三分组＋逐校中英文名／状态，夹排名（必须忽略）。首轮Python中文stdout编码乱码，英文可读，需用UTF-8或JSON转义重新提取做严格匹配。**本轮没有联网查询CPT**，后续也只依文档。原始六榜快照在批准临时目录的flamescion-university-sources-Cu9wIo，可优先离线补新校与参考母校排名。
- 尚未改应用／版本／运行测试／build／提交／推送，生产仍2.1.0应用07d61df、deploy6ae5cfa9b77db1ed705c01ec。无后台／子agent／阻塞。下一步先准确解析DOCX并只导出匹配现有USA的CPT事实，再核查原完整快照的新10校／关联方独立排名与身份；同步实现QAT/QAR、防遮罩退出、内部15分钟授权及测试。
- 已新增离线`import-cpt-document.py`，标准zip/XML解析不执行文档／关系，335行分组结构严格校验（normal177／review20／suspend138）；只导出现有USA66个显式身份的CPT至`cpt-document-reference.json`：normal9／review1／suspend56，9未覆盖。未保存文档排名／原DOCX，未查询外部CPT。generator已改当前CPT源为此JSON并成功生成旧248库；UI已支持文档非链接来源与未核验／日期范围说明，不再套旧cptmap范围或政策链接。新phase26词典已接。
- 小步源码已实现：AdvancedAdmin禁遮罩关闭；QAT在其它地区、QAR币种／类型／默认映射、qa.svg取同版flag-icons7.5.0（原MIT许可）；server兑换后expires=now+15分钟，未兑换动态码仍60秒，重发／单次／会话目标／CAS及写前二次检查保持。内部维护说明更新，不在公开日志；accounts定向39/39通过，测试含59秒兑换后仍完整15分钟、截止前1ms成功／截止即403及未兑换60秒失效。首次typecheck仅新JSON sourceType字符串宽类型，已补cptSourceType显式收窄，尚未复跑。
- 离线原快照核实Chula五榜：QS212／THE501–550／USNewsGlobal=491／ARWU601–700／CS615；Monash Malaysia独立CS521，其它新9校区在完整五榜快照未发现独立记录（不复制母校）。新`prepare-overseas-reference-facts.mjs`已从原完整五榜提取仅作参考的Xiamen（=303／=224／176／101–150／138）与Technion（334／326–350／=394／101–150／40），Kean五榜未收录保留NA，输出`university-reference-facts.json`，不新增普通大陆／以色列可选院校。
- identities新增10个明确supplements，builder成功258候选，四榜／全美国门槛覆盖164／173／153／160／51不变，CHN仍11、USA仍75。metadata collector已完成10新搜索并尊重一次429等待3秒，9个新实体已缓存：ChulaQ855730、XMUMQ55637988、NottinghamMYQ4327703、SouthamptonMYQ83371852、MonashMYQ16934243、TUMAsiaQ5551132、GUQQ5547063、CMUQQ890704、NUQQ890759；名称／描述／国家／官方域名已实际检查吻合，**尚未填显式choices或多语editorial**。Birmingham Dubai无Wikidata候选，须以真实官方校区来源显式审核身份，不得拿母校QID冒充。
- 当前应用JSON仍248（只是CPT已更新），258候选尚未最终生成。未改package2.1.0、手册／README／发布日志，未跑新e2e／完整unit／build／Function／preview，未提交或推送。无后台／子agent。下一步：核实非CPT的新校区身份和Birmingham官方来源→支持无QID但有显式官方来源的身份→补五语言、11合办＋9校区关联排名（含Xiamen/Technion/Kean参考对象）→最终生成258→CPT与QAT／交互／时长全测试及文档2.1.1→全套验收后发布。
- **最新：258库已正式生成并接入**。9新QID已显式审阅写choices，全部10校五语言／原名／简称editorial补齐；Birmingham Dubai在Wikidata无候选，以官方`https://www.birmingham.ac.uk/dubai`200网页（校区选择及迪拜地址）单独manualIdentities审阅、identitySource链接，不借用英国母校QID。generator允许显式官方来源替代缺QID，仍逐校审阅／非空元数据／QID去重；最终258唯一ID、257唯一QID＋1官方身份。
- 非CPT身份用途访问了9校区官网（没有查询CPT）：XMUM／NottinghamMY／SouthamptonMY／TUMAsia／BirminghamDubai／GUQ／CMUQ／NUQ均200且正文校区身份吻合，MonashMY403未绕过，已由单独Wikidata国家／身份与完整CS事实确认。未将这些页面用于CPT。
- 新大学关系已接：11CHN自动将伙伴解析成关联排名表，9新校区各有单独母校关联；Xiamen/Technion/Kean通过referenceFacts嵌入五语言只读参考对象，不进可选目录。本校五榜保持source事实；只有MonashMY本校CS521，其余8校区本校NA；Chula完整5榜已填。美国国榜仅当关联对象USA时显示，不在外国母校下乱列National NA；Kean不在五榜完整快照故五NA明确保留。相关数据／类型／组件与官方身份来源均已接。
- 最新typecheck通过。完整unit首轮**298/300通过**，唯二旧25目的地／19币种断言已按QAT/QAR改26／20，随后catalog＋phase26＋destinations＋upgrades **17/17通过**。新phase26单测3项验证11关联排名、9校区独立与母校分离、Chula五榜、Qatar其它区／QAR旧档不改。accounts39/39此前已通过15分钟边界。
- 旧e2e已开始同步：phase23币种20、phase24目录258、phase25 CPT不再要求旧GSAS范围而要求docx／未外验，accounts兑换响应新增900000ms断言；**尚未运行浏览器**。当前package仍2.1.0，两手册／README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY及公开版本未更新；smoke/cloud/verify旧248数量／2.1版本断言仍需同步。下一步加phase26新浏览器（关联五榜／QAT/QAR／防遮罩／DOCX只读），更新文档2.1.1与翻译（phase25词典按UNIVERSITY_GUIDE索引生成key，phase26须覆盖改写后的完整新段），再全单测／build／完整三套浏览器／四preview后test→main发布。无后台／子agent，全部未提交／push／部署。

## Phase25 / 2.1.0：已完成并上线核验

### 最新断点（优先于下方过程记录）

- 13项功能、248校库／CPT、两本手册／五语言／README已完成；297/297单测、本地118／cloud15／accounts19（152/152浏览器）、最终build／typecheck、Function独立构建／静态隔离、launcher13／Excel22／生产依赖audit零漏洞均通过。
- 最终dist：JS `index-BA22FNfG.js`（1,192.93kB/gzip379.50），SHA256 `6CF9F0BFF5409072E46CE18BFAFDA32FB59838766B69938FDC9E034FE9CB4BD6`；CSS `index-BktHte5A.css`（61.73kB/gzip13.93），SHA256 `67643A7CF054AD9C577BDB8E4920F2EF1F2EF818078421C5AC4EF30F93D99B69`。之后仅文档修改。
- production preview、pets-preview、accounts-preview、cloud-proxy四套全部通过；新25USD×7已付材料费＋原282合计457CNY、999CNY未付排除与推荐人沟通true/提交false均跨服务／浏览器重启保留，money／notes分享移除、另一账号不变。发布前`verify-live --pets`确认旧2.0-pre1基线未变；发布后2.1.0核验见下方，均页面错误0、写入0。
- 应用68文件`07d61df6aadd84684f0222788820c22247d4136e`先test再main正常push，旧生产基线确认未变后才main快进；Production **`6ae5cfa9b77db1ed705c01ec`published ready**且commit正确，原siteId／main／allowed=[main]保持，无force／重置。
- `node scripts/verify-live.mjs --match-dist --pets`**完整通过**：线上JS/CSS原始SHA与上述dist一致；国旗SVG／MIT许可、2.1说明／两手册／简中及德语320px、账号true/true与匿名data／反馈／公告管理401、公告公共白名单及两模型／署名／测试标识均正常。页面错误0、生产写入0，没有真实账号登录／业务／密码／开关／公告操作。
- 首次SVG比较只遇Windows CRLF／Netlify LF，独立核对三旗线上与Git HEAD原始字节完全一致；开发核验脚本仅规范CRLF再比较内容SHA，主动／外部内容检查保留，不改其它空白或标记，不为此重发应用。已修后完整命令成功。
- 发布记录提交`7881a97`（[skip netlify]）已同步本地／远端main与test，已回test；Netlify再次确认仍为上述应用deploy，文档提交没有替换生产。最后一次`verify-live --match-dist --pets`复核也完整通过，生产写入0。
- cached diff及索引高置信凭据／冲突／私人路径／排除项扫描通过，原Pets／bug.png未提交且保持原样。当前仅保存本条结束断点，不改应用。无后台／子agent／阻塞；功能、验证、部署及发布记录均已完成，无待开发／部署项。恢复时先实查Git，不自动启动新需求或重复部署。

### 本轮过程记录
- 恢复后实查Git仍test未提交，fetch完成；Netlify只读白名单核对原siteId／main／allowed=[main]及已发布`6ae5b25` ready／commit`0a154e2`保持。候选67文件高置信凭据／冲突／私人路径扫描零命中（非绝对无秘密保证）；尚未暂存。两smoke/verify脚本语法通过。当前dist SHA256：JS `4159F1F22A89B649854D4A16EE1A926EA145A146BC5FCFC56F190A2CE21C3A9E`，CSS `E635D248662623BEDF0551B28976E8DCC59127EF523040E2631FBAF3A719BB8B`。
- 额外来源核查：SMBU `/About_the_University/Brief.htm` 明确jointly founded with Lomonosov MSU；DKU admissions `/en/dkus-connection-with-duke-university/` 正常且明确Duke/Wuhan joint-venture与法律独立；CityU-DG主站虽200实际返回Error，招生站`https://uga.cityu-dg.edu.cn/en/major`正常、正文及官方链接明确两校。待46项结束后把这三条改成可读来源、重新生成。还应修通用网推选项旧“部分提交缺少”说明与删除引用计数（现有确认仍在，但计数未含recommenders）。这两处不在浏览器运行期间修改。
- 46项结束44通过2失败：一处旧英文等待测试仍要求中文名，按需求改成英文预期；另一处是真实翻译遗漏，新增RecommendationFields／MaterialFeeFields／UniversityReferenceDetails均已各自包Localized（外层不会翻译子组件内部）。通用候选说明改为推荐人，删除确认计数包含新记录且不重复计算；新浏览器验证新记录引用数与取消不写档，单测补删除只去通用人名、不删内联其它人名。三校来源已换可读URL并重生成248库。
- 这批修正后297/297完整单测、typecheck／build通过（当时JS FvAEC-o8）；随后看德语320px截图发现原`.editor-grid`最小内容宽度使新费用表内部被overflow:hidden裁切，dialog无横溢断言未捕捉。已改minmax(0,...)列、内部最小宽度、费用类别全宽、手机材料金额单列；强化测试为每个输入／选择／按钮均在编辑器边界内，不用隐藏溢出掩盖。最新phase25 **7/7全部通过**（含英CPT／伙伴真实译文、五语言320px费用／推荐人、取消不写档），新德语截图已查看不再裁切。最新CSS后尚须最终build／完整本地／cloud／accounts及四preview，之前dist hash不再最终。无后台／子agent，下一步完整118本地最终源码回归。
- **最终源码完整浏览器152/152通过**：本地118/118（12.9分钟，含强化内部边界断言），cloud15/15，accounts19/19；均独立单worker，未降低安全断言或增加重试。所有后台结束，无子agent。下一步最终build／Function复核→四套preview（新457CNY／推荐人跨重启尚未实跑）→生产只读基线／暂存扫描／test→main发布。仍未commit／push／部署。

- 最新用户授权13项完善，验证后直接main及原公网；无子agent授权，不操作生产业务／密码／开关。已依序实际读取四份规则，Git test同步origin，原Pets＋用户bug.png未跟踪且不纳入。
- 已查看bug.png、ProgressEditor／Modal／DestinationSelector／Autocomplete／Knowledge／domain／customization／expenses／detailAccess。发现目的地onBlur会在滚动条夺焦时关闭，列表在文档流内挤下正文；候选输入onBlur直接卸载列表可使触控click丢失。将改为容器外pointer关闭、内部焦点边界及覆盖式列表。
- 已访问cptmap首页，来源提供normal/review/suspend三类；尚未提取并核对数据，不把未覆盖当normal。其它13项尚未实施，未运行本轮测试／构建。
- 活跃后台／子agent：无。下一步：提取CPT快照与关联事实，修可独立验证的选择器／候选／窗口；再实现网推／材料费用可选schema与隐私、汇总、UI，最后全部文档测试与发布。
- 小步已实施（未完整验收）：Modal新增closeOnBackdrop，编辑事件禁遮罩关闭；目的地覆盖式真实滚动列表且不因null失焦关闭、删除EU旗、知识库热门优先／固定窗口高度；候选关闭改容器边界＋外部pointer，防触控失焦卸载；移动toolbar一致字体padding高度。
- 网推／材料费用基础已接：Progress可选recommenders（name／communicated／submitted，<=50唯一），旧missing不自动推断；新增计划状态且严格校验旧catalog后兼容补入。RecommendationFields支持三态共表／就地添加／独立两标记；材料materialFees多笔kind／paid／Money，MaterialFeeFields＋expenseSummary材料小计与总计。domain严格白名单解析／金额校验；detailAccess在money保护边界删除全部材料费用。configureRecommendations迁移配置名称时保留独立状态／就地人名。
- 英文学校显示新增lib/schoolDisplay.ts，ProgramTable／WaitingPanel使用显式nameEn或精确本地库名称，不修改存档、不按缩写猜、不会恢复隐藏“—”。百分位字段标签已改%短名，值和范围未动；phase25词典接入。
- 定向unit **9/9通过**（phase25四项＋expenses五项）；typecheck通过。新e2e/phase25五项**后台`sh_19180f17c001LY1f4bR36L4ugv`运行，等待通知，不轮询、不改src/server直到结束**。尚未build／全套测试／文档与版本，无子agent。
- CPT开发采集脚本collect-cpt-reference.mjs只词法解析公开DATA字面量，不执行第三方JS／analytics；已生成scripts/data/cpt-reference.json：335条，normal309／review20／suspend6，采集2026-10-31，网页声明更新2026-08-22（个别sourceChecked更晚，须同时展示不冒称全量当前官方核验）。247库75USA精确初匹配61，另Purdue主校／Stony Brook需显式别名；系统UMass／独立医学院不复制其它校CPT。尚未映射接入应用。
- 资料核查：NYUAD官网https://nyuad.nyu.edu/en/about.html确认NYU全球网络校区，与Abu Dhabi合作设立；英文Wikipedia明确Wikidata **Q566189**（先猜Q624098实际为法国市镇，已排除，不入库）。NYUAD不继承NYU独立排名，可关联显示NYU名次。此前已有事实里Stony Brook National '=59'因别名(SBU)未匹配而NA，需修identity，不能以NA掩盖。新National2027 page3公开页含ASU'=121'、Arizona'=121'、UAB'=137'、UCSC'=109'、Boulder'=109'；尚未存事实／接库。可继续采集page4核Utah，补现有USA完整国榜资料。
- UI新浏览器最终**5/5通过**（后台sh_1918582ea0015W3x0XrER66FUs已完成），已查看phase25-knowledge与nus-touch-320截图：真实拖动后目的地滚至MAC→THA，外层正文未下移，NUS触控填入中文／英文／简称／SGP。首轮2个label exact漏选填，已补显式aria-label；目的地onBlur即便relatedTarget为dialog仍会关，现改Tab关闭＋外部pointer关闭；保留原生滚动，不模拟滚动条。原headless默认--hide-scrollbars使鼠标实际选中文字，测试显式ignore该参数后真实native thumb拖动断言通过（未放宽scrollTop>0）。
- 完整unit初轮293/294，唯一旧总分百分位标签预期，已改总分%（未重跑全套）；定向9/9及typecheck此前通过。现无活跃后台／子agent。
- 数据新增scripts/data/university-cpt-mapping.json显式审核**66USA匹配**，其余9无匹配不继承；university-relations.json录11合办伙伴及适当系统／校区关联（尚未全网页核实／接UI）。national-completion脚本原生403不绕过，以工具合法取得page3/4公开HTML解析100条事实（含Utah'=179'），已存university-national-completion.json，尚未接入生成器。NYUAD在原CS事实独立rank **214**（不可全填NA），已加supplement／显式QID／editorial，待builder与collector获取Q566189缓存后生成248库。帝国／UMass中文已改editorial，尚未生成src JSON。
- **数据现已生成接入248库**：builder覆盖四榜／全美门槛仍164/173/153/160/51恰好一次；collector只新增Q566189，缓存248；generator新增严格CPT显式映射／六校国榜完成／伙伴引用校验，生成universities.json及coverage 248。新UniversityReferenceDetails显示USA全部国榜（加大加深、无则NA）、相关校区／系统的非本校参考名次、11伙伴、66匹配＋9未覆盖CPT／日期／原文证据／范围／官方政策链接；NYUAD仅CS214，四榜NA，另列NYU参考；Stony =59已补alias。帝国中文及UMass中文已生成。
- 新data catalog测试增加CPT全75／66+9与Harvard GSAS／Baylor不串校／系统不继承、NYUADCS214／248QID与伙伴／nationalCompletion事实。最新定向 **48/48单测通过**（phase25＋catalog＋accounts）；server/accounts新增真实隔离save／坏费用原子400／另一账号不变／分享money与notes字段剔除／查看密码只读恢复且401写入。typecheck最终通过（JSON枚举需显式cptStatus收窄，已修）。
- 新推荐人姓名／沟通／提交按既有notes隐藏项剔除，UI提示隐藏，cloud.parseSnapshot拒收含受保护recommenders的响应；新materialFees按money剔除。原策略开关／密码不改，旧missing原样兼容。
- 最新定向浏览器 **14/14通过**（phase23-1 3、phase24 5、phase25 6）：已含当前248库／CPT范围／NYUADCS／11伙伴、全五语言320px、手机NUS真实tap、原生thumb、草稿／费用／英文显示，无外部请求／不写库。后台sh_1918a4a180016xVz74Z5Vzwuy8已结束，无后台／子agent。
- 官方关系链接核查：Node取17个官方URL，多数200；CUHK／Nottingham旧path404已修至/en/about-us和/en/about/who-we-are.aspx，Wenzhou官网503换Kean官方/wku；NYUAD、Shanghai、XJTLU、HKUST-GZ、BNBU、GTIIT、UMass、UC、UT、CU来源内容已读。Duke昆山官网403未绕过，CityU-DG／SMBU首页200但正文无英文partner需再补可读简介或直接伙伴来源验证；具体伙伴是既有明确合作身份，不可描述为全官网认证。脚本+JSON关系链接已修且最终generator重跑。
- 版本与手册进行中：package／lock已2.1.0，RELEASE_NOTES加2.1 accepted（候选状态，不代表上线）；新workflowGuide共用网推／材料费用／notes与money隐私／英文显示，AdminGuide与UserManual接入，UniversityGuide更新热门／去EU／固定高度／248／CPT；phase25已补完整五语言长段及发布说明。**这批最新文档／译文／版本修改后尚未重跑单测／build／浏览器**。README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY根记录尚未转2.1；verify-live断言仍2.0（需更新），smoke-accounts百分位标签已改，需加新费用／推荐人跨重启。
- **下一步首个动作**：运行typecheck＋全单测核对最新两手册翻译（预计297单测），修真实翻译缺漏；更新README等候选状态及verify-live新版本断言；补5语言320px材料费／推荐人表与云端浏览器／跨重启新字段。最后完整本地约117／cloud15／accounts19、build／Function／launcher／Excel／audit／四preview／重启、生产只读基线→明确暂存排除Pets与bug.png→test→main→既有Netlify→线上只读核验／记录收尾。未提交／推送／部署，生产仍2.0-pre1。
- 最新完整单测 **297/297通过**（含最新2.1两手册／词典／版本）；最终build尚未做。根README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY已更新2.1候选及CPT／248／费用与隐私，明确未发布，不改技术徽章。UNIVERSITY_DATA完整新增CPT来源335／匹配66+9／范围及NYUAD、Stony和国榜6校事实，去EU与热门口径。
- 已补smoke-accounts：通过UI新增25USD×7已付材料费＋999CNY未付计划，原282合计变457；内联推荐人沟通true/提交false。服务／浏览器重启后校验多笔与两旗保留、分享移除、另一账号隔离。该脚本尚未执行。verify-live发布说明断言更新推荐人／材料／248／CPT／百分位；手册断言及flags包含eu旧asset仍在（UI不显示），需最终执行。
- e2e/phase25新增第7项五语言320px推荐人／费用表与取消不写档，尚未跑。app/phase15旧网推断言已由缺少逗号串改为选中推荐人待确认行；phase23-1／smoke-accounts百分位标签改%，phase24／cloud／preview数量改248且热门序，cloud版本2.1；保留原只读／持久化／取消安全断言。
- 当前活跃后台／子agent：无。下一步：typecheck／build→定向phase25全7＋information/manual与受影响旧网推测试，查真实布局／翻译；全本地118、云15、账号19及Function／四preview／launcher／Excel／audit，最后生产基线／暂存秘密扫描／test→main→原站ready与read-only match-dist核验。源码／生成器／全部文档均未commit或push。

## Phase24 / 2.0.0-pre1：已完成、已上线并核验（2026-10-31）

- **完成快照**：19币种／25目的地／本地SVG国旗＋EU旗、院校扩展资料与目的地默认计划币种、247所审核院校库、候选填充、只读知识库、直达配置全部上线。290单测、本地111／云端15／账号19（共145浏览器）、build／typecheck、Function隔离、launcher13、Excel22、audit0漏洞、四套preview／重启全过。
- 应用`0a154e2`先test再main正常push；Production `6ae5b25dd0733085c00bc7d5` ready，commit=`0a154e2f203ec15eec38ffca5ec535298e97a781`，原siteId／main／allowed=[main]保持。线上JS `CkKLFMnr`／CSS `DUzYAEww`哈希匹配dist，国旗／许可、2.0说明、五语言手册、账号／公告保护与两模型通过，错误0、写入0。
- 没有登录真实账号或修改生产业务／密码／开关／公告。原Pets未跟踪素材保持不动。发布记录提交`a3ae00e`（[skip netlify]）已同步main／test；Production仍为上述`6ae5b25`，docs提交未触发替换部署。当前分支test，工作区仅原未跟踪Pets；无待开发／部署项。恢复时先实查Git，不重启旧任务或重复部署。
- 下列详细过程保留作为审计证据。

- 用户已授权本轮全部实现、同步两本手册／README，验证后直接main及现有公网，覆盖上轮“未授权发布”；先test隔离验证再main，不动生产业务／账号／密码／开关。无子agent授权。保留并纳入1.10.1本地改动，不单独部署1.10.1。
- 已重新依序读取PLAN／STATE／AGENT／AGENT_LIMITS，实查Git仍test、上轮22份修改及新增e2e/phase23-1保留，原未跟踪Pets不动。
- 用户通过question确认：四大全球综合榜与US News National Universities采用各榜最新已发布版；CSRankings采用官网默认年份区间，再改All Areas／World并记录快照。四榜前200为并集，大陆仅指定独立法人中外合办，母校与子校不可合并或继承排名。
- 已核查types、programConfiguration、AdvancedAdmin、App、ProgressEditor、domain严格备份及币种。院校现只有name／code，额外“高级管理员”是前端开关；管理员真实认证继续保留。计划币种默认需保护已有手动币种与金额，不在读取时改写。
- 已取得公开原始快照（不在repo／dist，未合并成院校库）：存于经批准的本机临时目录（manifest.json记录来源）。QS2027共1504唯一记录；THE2027共3146记录（含reporter等，必须按真实rank过滤）；ARWU2026 payload.data[0].univList完整1000；CSRankings官网默认2016–2026、All Areas／World共675排名条目（已实测网页，不是默认10个完整年）。尚未身份去重／五语言名／合并与覆盖验证，不可声称完整库。
- 新scripts/collect-university-sources.mjs手动采集脚本（现有Playwright，非运行时依赖）完成THE／ARWU／CS，后台sh_190de1652001VMWW2Q07n0FPTh已结束；原生Node访问QS首页403，改用webfetch公开endpoint的11页并校验1504唯一ID，已保存qs.json及manifest。公开endpoint：`https://www.topuniversities.com/rankings/endpoint?nid=4153156&page=0&items_per_page=150&tab=indicators`（页0–10）；THE从最新页__NEXT_DATA__.props.pageProps.page.rankingsTableConfig.rankingsData.data提取；ARWU从官方HTML发现payload.js链接；CS页面`https://csrankings.org/#/index?all&world`按.rank-cell取完整表。
- US News官方全球榜与全美榜webfetch超时，正常Edge访问均ERR_HTTP2_PROTOCOL_ERROR，尚未核实其最新版本／完整名单；内置websearch无结果，Google429，Bing长英文查询只返首词无关结果。后续尝试合法公开转载／排名汇总站与交叉验证，不绕过登录付费或把未知值冒充NA。
- **上述US News来源问题已有进展（优先此条）**：Bing用无空格中文查询`USNews美国大学排名2027`可搜，发现公开转载选校网。全球最新版2026–2027，2026-06-16发布；全美2027，2026-09-22发布。全球完整2250有排名机构（前45页）已归档同一临时目录`usnews-global.json`并校验2250唯一slug，后354条明确无排名不需逐条复制；全美前两页100条归档`usnews-national.json`，rank<=50实际**51校**（第49名三校并列，下一档52），避免只截前50条漏掉Washington。
- US News来源：`https://xuanxiao.org/en/rankings/usnews/global-rankings/2027`、`https://xuanxiao.org/en/rankings/usnews/regional/national-universities/2027`，显式标注基于官方榜单；交叉参考`https://www.sohu.com/a/1037334345_121123992`（欧美同学会2026-06-16全球前列与版本）、`https://www.puruigroup.com/c-3/l-17/d-9400`（2026-09-22全美2027要点／榜单图）。必须在最终来源文档如实写“官方站本轮不可达，公开转载＋交叉核对”，不冒称直接官方全量下载；后续还要院校身份匹配与抽核。
- 已改基础源码：types／data/stages增加19币种（10＋9，无遗漏目的地币种）；新data/destinations为25目的地及热门顺序／其余三字码顺序／准确9个EU成员／币种映射；新locales/phase24及messages接入新货币与国家五语言。此时国旗仅emoji helper，**Windows旗帜显示尚需改为自托管SVG＋可访问选择控件**，未接UI。
- 院校元数据基础：SchoolInfo可选nameEn／otherName／country／knowledgeId，新lib/schools严格白名单／长度／目的地校验，domain备份保留字段、programConfiguration元数据no-op判断／同步校名与简称保持。createProgram／emptyProgress／emptyMoney新增可选计划币种参数，默认CNY兼容；尚未接AdvancedAdmin或ProgressEditor，不会自动改旧币种。新增destinations.test.ts三项，upgrades.test更新19币种完整断言。
- 验证：最新281/281单测、typecheck通过。首轮因createProgram新增第二参数后PROGRAMS.map(createProgram)误接收index导致150个级联失败，已改显式箭头、原初始化断言全过，没有改测试掩盖。尚未新build／浏览器／Function／预览；上轮1.10.1结果不是本轮最终验证。
- 尚未完成：四榜身份合并／完整性抽核与五语言院校资料／CS匹配；国旗资源许可／选择控件；编辑院校字段／候选自动填充；计划默认币种UI（保护既有手动币种）；取消高级模式与直达按钮／知识库浏览；两手册／README／版本2.0.0-pre1／所有新旧测试和发布。package目前仍1.10.1，不可提前宣称pre1已完成。
- 下一步第一个动作：从临时6份快照建立可审计的院校并集及身份映射，排除大陆非指定合办，补11＋HKBU＋澳门两校；解决父校／校区／更名身份，不能直接模糊合并。再补五语言、原名、简称及CS，或并行顺序推进国旗／UI，不委派。整体全过后才test→main→原Netlify发布，用户已授权无需再问是否发布。
- 活跃后台／子agent：无。阻塞：无新增需用户决定项；数据合并／资料核验尚未完成，不让不完整库上线。

### Step2 续接进展（优先于上方尚未完成描述，未发布）

- 已按顺序重读四份规则并实查Git，仍test全部未提交；原Pets未动。
- 新`prepare-university-facts.mjs`将六份完整快照规范成`scripts/data/university-ranking-facts.json`（仅支持目的地的事实、原来源ID、原rank、原始文件SHA256及来源信息；无临时路径）。QS880／THE1186／ARWU834／CS528／US全球1415／全美100为支持目的地行数，不是最终收录数。
- 新`build-university-catalog.mjs`＋`scripts/data/university-identities.json`使用可审计人工别名组，禁止模糊自动匹配；从四榜rank<=200及全美rank<=50（含并列）建立候选，加14所补充。初始350个字符串身份去重为**247个候选身份**，`university-reconciliation.json`含各校原来源ID／rank及未匹配名单；这仍需最终身份核验／元数据／覆盖测试，不是完成的应用库。四榜收录依据数：QS164、THE173、ARWU153、US全球160、全美51（原因可重叠），大陆11校精确保留、不复制母校。
- 特殊边界已实查THE官网University of Massachusetts为五校区system（THE143），必须与UMass Amherst分列，不能继承给Amherst；QS University of Minnesota (System)也不能静默改为Twin Cities。Charité／法德部分不参加榜单及CS法国研究单位不能强行按母体分摊。后续需写公开来源口径说明。
- 新`collect-university-metadata.mjs`仅开发时Wikidata身份候选／五语言和原名事实采集，先候选后审阅，不自动进入应用。首次后台`sh_190ec69390014Wgp6xIyPA27pq`收到429已退出，缓存已保留；改为串行1.5秒请求、尊重Retry-After／递增等待后重新后台`sh_190ecaf24001cvIB4B9V8Z032f`运行，等待完成通知、不轮询。原快照可重用，无子agent。
- 本小步只运行数据脚本，尚未typecheck／单测／新UI测试；未发布。下一步可在Wikidata任务运行时完成国旗SVG＋可访问目的地选择控件，随后审阅247个Wikidata候选，处理缺失／歧义／简称与翻译，生成本地应用库并加覆盖审计测试。
- 已完成独立UI小步：新增`DestinationSelector.tsx`本地SVG国旗＋EU旗／热门分组／ISO排序，键盘方向／Home／End／代码搜索／Escape不误关主弹窗；`collect-destination-flags.mjs`取得flag-icons v7.5.0的26份SVG及MIT LICENSE到`public/flags/`，无新依赖，新增单测检查素材及主动内容。AdvancedAdmin现有院校表单接可选英文／其它名／国家，新增专业按国家初始化计划币种，旧专业／历史费用不重写；ProgressEditor显式清除后的新空白计划采用目的地币种，手动选择仍可保存。
- 已移除App额外advanced状态／确认门槛，管理员直接进入“管理院校、标签与档位”，真实管理认证不改，配置弹窗同名；**知识库右侧按钮及浏览尚未实现**。相关旧e2e helper／direct entry／只读无管理按钮断言已更新（未复跑全部）；smoke-accounts去除旧模式回退入口。ProgressEditor旧高级配置指引改直达配置名称，五语言phase24接入。
- 最新实测：typecheck通过，新增`e2e/phase24.spec.ts`**2/2通过**（旧费用不重写、可选资料／草稿、DKK默认且CHF手动覆盖持久化、真实SVG可加载、EU旗、键盘／Escape、五语言320px无横溢／取消不写档）。新增素材单测尚未执行，旧全套尚未复跑。数据任务`sh_190ecaf24001cvIB4B9V8Z032f`仍等待完成通知，无子agent。新`docs/UNIVERSITY_DATA.md`记录来源、采集／身份规则／系统与校区别名边界／素材许可，明确仍开发核验中，不冒称已发布。
- 新增知识库独立模块（**尚未接入真实数据或App**）：`lib/universities.ts`定义五语言／原名／简称／5排行资料、CJK及去重音搜索、数字／区间排序、固定CHN独立组、显式院校草稿转换；`UniversityAutocomplete.tsx`为键盘候选框；`UniversityKnowledge.tsx`为国家筛选／排行／分页／来源与NA说明的只读窗口。样例仅用于`universities.test.ts`三项单测，不是上线库，不使用假名次充真实数据。CSS与phase24翻译已加。
- 最新完整**285/285单测、typecheck通过**（以上模块及旗帜文件）；旧advanced＋phase24共**9/9浏览器通过**，验证取消／无变化不写档、删除确认／只读无配置权限等未削弱。后台`sh_190f20d74002dwGwmxRiaIp3rQ`已结束。其后修改了手册及新翻译，需再验。
- 两本手册已开始同步：新`data/universityGuide.ts`共享19币种及收录／版本／身份／NA资料段；`information.ts`现行章节去掉高级模式要求，新增元数据／候选／币种边界，`userManual.ts`只补公共参考说明不加管理步骤；phase24补五语言，information e2e目录名同步。注意locales/manual有按段索引旧映射，phase24须覆盖新币种首段；下一步单测＋information／manual浏览器检查翻译覆盖。
- 数据后台仍`sh_190ecaf24001cvIB4B9V8Z032f`（串行Wikidata，非子agent），不要轮询。曾读部分缓存做实际身份审阅：最早约56条首候选描述符合学校／地区，部分原名含括号缩写导致空候选（ANU、Macquarie、QUT、UNSW、UTS、EPFL、Charité、KIT），完成后需改用审阅过的规范名补查，不能把缺项当NA或随意找首项。尚未生成院校应用JSON／简称／五语言最终覆盖，知识库组件待接入。
- 后续审阅到约第115条：多数DEU／DNK／ESP／FIN／FRA／GBR候选描述正确，但**Université Paris Cité首项Q130611741是医院组，正确候选为Q55849612（2019起的大学）**；**UCL首项Q378134是比利时UCLouvain，不是伦敦大学学院**，应补查University College London（拟Q193196仍须取实体核对）。Paris-Saclay当前Q109409389为现大学联合体，旧ComUE Q13531686不要误用。所有首候选仍未写入应用。
- 离线builder新增逐来源行覆盖和复制一致性强校验，已运行成功：QS **164/164**、THE **173/173**、ARWU **153/153**、U.S. News全球 **160/160**、全美 **51/51**全部恰好覆盖一次；大陆仅11补充，sourceId／国家／rank逐条一致。仍247候选身份，THA本版四榜无前200不补造泰国学校。reconciliation新增identityKey／canonicalName，collector后续可用规范名补查括号／缩写查询。
- 文档后验证：285完整单测再次通过；两手册浏览器 **information5/5、manual-stage4/4**通过（五语言、320px、无写入），相关后台已结束。README已加pre1开发中／19币种25目的地及静态源口径／MIT素材，不把数据候选或旧1.10.1当作已发布，无新增技术栈徽章。
- 新增2个服务端单测：handler验证学校新资料／CAD回读、非法元数据原子拒绝、匿名与Offer不返schools；accounts验证跨账号隔离、分享隐藏、查看密码只读恢复且不得写入。最新定向4文件**90/90通过**，typecheck／diff --check通过；全单测数量预计287，尚未完整复跑这2项后的全部。未新build／Function／preview／发布。
- **当前活跃后台**：Wikidata `sh_190ecaf24001cvIB4B9V8Z032f`；旧配置／材料／等待／隐私定向浏览器 `sh_190f8d840001Wus5VYXk2mx1Yt`（单worker，等待通知，不改src/server直到结束）。无子agent。下一步首要：接收结果后完成Wikidata候选的逐项身份审阅、补空及纠错、简称／五语言／原名核验，生成应用catalog；再接App右侧按钮与AdvancedAdmin候选组件、扩展真实数据覆盖与浏览器测试，最后版本及完整验收／发布。当前不能上线。
- **最新小步**：上述旧配置／材料／等待／隐私浏览器`sh_190f8d840001Wus5VYXk2mx1Yt`已**21/21通过**（包括取消、无变化、只读／保护关闭、五语言320px），已结束；当前只有Wikidata后台仍待通知。新增`generate-university-catalog.mjs`离线提案／最终生成器，`--draft`只输出未审阅提案，最终写应用JSON必须review accepted＋逐个显式QID且无缺项／无重复实体，编辑只能改名称／原名／简称／别名／说明，不能覆盖排名；**尚未执行，因为实体缓存还未完成**。
- 新`university-metadata-review.json`明确status in-progress，记录Paris Cité／UCL纠错，不代表已接受全部身份；collector后续再运行会用canonicalName补查空项，并按显式choices采集纠错实体（当前运行的旧进程不自动加载新脚本）。已继续实际审阅至约第175条（NLD／NZL／RUS／SGP／SWE／USA开头），多数首候选描述正确；NTU／NUS括号长名为空需补查，BC／BCM等亦待规范名补查。剩余USA主体及后续实体资料还未审阅。
- **元数据任务已完成／继续补查**：收到`sh_190ecaf24001cvIB4B9V8Z032f`成功通知，247份候选搜索／212个首候选实体缓存已保存；期间严格尊重Wikidata429 Retry-After（约25–39秒），没有绕过限流。重新依序读四份规则、Git仍test未提交；目前运行新的补查后台`sh_1910423d8001ZLRWVQ4q4zhCCw`，只补规范名空项／指定纠错，等待通知不轮询。
- 已完整审阅候选首项到USA末尾，新增误匹配：Indiana University, Bloomington→Kelley商学院Q6123576（须重查Indiana University Bloomington）；NYU括号查询→美国档案馆条目Q66330355（须重查New York University）；UCSD括号查询→临床试验Q65339576（须重查University of California San Diego）。已在review.queries写入上述及Charité简名，collector支持强制重查指定query并保留query。UCL／Paris Cité显式QID纠错照前。
- `generate-university-catalog.mjs --draft`首次运行成功，247个提案、**420个缺失字段／身份提示**（多数是35个空实体导致的多语缺失及许多无P1813的简称，不是420所院校）。尚未写src/data/universities.json。读212个提案发现Wikidata别名可能串校（如Seattle Washington的中文别名误含St.Louis），已改生成器仅保留排名来源别名＋人工添加，不自动吸收Wikidata aliases。所有提案仍未接受。
- Mayo Q6797536虽英文label旧称Mayo Medical School，已核查英文Wikipedia完整MCCMS页面的Wikidata链接确为Q6797536，当前全名Mayo Clinic College of Medicine and Science／MCCMS；应人工修正各语名称和abbr，不误用其下属Alix医学院。Washington Q219563实体中英文／德文label缺失，中文／日文及国家身份吻合，需人工补名；不是新建同名学校。
- 下一步：补查运行时可编辑`university-editorial.json`，校正名称／原名及通行简称；无统一字母缩写的学校用公认校方品牌短名（如Oxford／Harvard）并公开说明，不能凭首字母造新缩写。完成补查后审阅新候选／实体，再显式固定全部QID、补全420提示，最终生成与接UI。无子agent、未发布。
- **247院校数据已生成（尚未接UI／未发布）**：补查`sh_1910423d8001ZLRWVQ4q4zhCCw`成功结束，新增38规范名搜索／实体缓存252；已逐个审阅补查首项的名称／国家／机构类型，Paris Cité与UCL纠错实体已取回确认。另核验Rutgers大学系统Q499451不等于New Brunswick，英文Wikipedia明确NB校园实体Q7382826，已显式改为此实体并补全五语言／原名；补取后缓存253个（含6个不采用旧误匹配）。所有实际选用为**247唯一QID**，都有国家／机构类型元数据。
- 新`scripts/data/university-editorial.json`约160项人工修正：通行简称／品牌短名、若干英文全称、原名大小写、11合办缺失日德名及常见中译名；不允许覆盖名次或国家。Mayo核验实体与MCCMS全名、UMass System明确系统、Rutgers-NB明确校区；保留新Adelaide2026实体，不复制旧母校名次。名称译写不冒称全为官方译名；无公认字母缩写者用校方短名、不编造首字母。
- 运行`generate-university-catalog.mjs --draft`最终**247提案、缺项0**；完整审阅首候选描述／名称资料及必要纠错后显式运行`--accept-reviewed-identities`冻结247QID（review.status已accepted，不是任意首项自动接受），随后正式生成**`src/data/universities.json`**和`scripts/data/university-coverage.json`。五语言／英文／原名／简称齐全，源排名由离线facts映射不接受人工覆盖，并列统一前置=、区间统一–，原rank和源ID仍审计可查。
- 当前活跃后台／子agent：**无**。本小步只执行数据脚本与资料核验，尚未跑新真实catalog测试或构建。**下一步第一个动作：添加data/universities.ts类型入口、将247库接AdvancedAdmin候选框及App右侧知识库按钮，添加来源逐行覆盖／真实搜索／NA／系统校区边界单测与浏览器，再完整回归／版本2.0.0-pre1／发布。** README、docs的“候选仍核验”状态需在接入测试后改为实情；原始metadata candidates/entities及reconciliation含未采用项属开发中间产物，提交前精简或移到已批准临时目录，不能删已有用户文件。
- **真实库已接入UI**：新增data/universities.ts类型入口，App管理员“管理院校、标签与档位”正右侧增加“院校知识库”；AdvancedAdmin院校名称使用UniversityAutocomplete，点击／键盘选择才按当前语言填完整资料，取消不写入。手动改名／换目的地清掉可能过期的knowledgeId。Knowledge组件只读本地247库，不接触用户清单或调用排名服务。
- 新真实`data/universities.test.ts`3项覆盖：四榜全部门槛源行＋全美51恰好一次、11合办顺序与补校、每校五语言转SchoolInfo严格校验、逐来源ID原rank转并列／区间一致、CS全量匹配、UMass系统／Amherst与Minnesota系统NA边界、纠错QID与真实中文／英文／简称搜索、拒绝错误Wikidata别名污染。最新typecheck及定向10/10单测通过（真实库＋pure helpers＋destinations）；整体单测预计290，完整未跑。
- `e2e/phase24.spec.ts`扩至5项：在原2项上新增真实HKU候选／原名／HKD与取消、知识库247／CHN11固定／THA空态／排名分页／无外部请求不写档、五语言320px知识库与NYU Shanghai草稿。首轮2处测试问题已修（空库新增专业需先注入空存档；知识库检查限定`.destination-options`，未降低断言），重跑后台`sh_1910ecad3001lt9vQt3IY7rurX`**5/5全部通过**并已结束。
- JSON import attribute已修：`src/data/universities.ts`使用`with { type: 'json' }`，此前Node ESM直接加载报“needs an import attribute”是真实启动错误。
- 已精简研究缓存：`compact-university-metadata.mjs`先备份原始4份中间文件到经批准的本机临时目录（`flamescion-university-metadata-mdHwq3`），再将Wikidata实体裁剪到247实际引用实体及所需labels/claims，3.79MB→约1.01MB；reconciliation默认不再写未匹配清单。builder重跑覆盖仍164/173/153/160/51全过；生成器重跑后`src/data/universities.json`逐字节未变，SHA256=`0827ff916b0568059f9b44ee0c4206d9554c09ebd314789a32f18b167aa2563e`。
- 当前活跃后台／子agent：无。下一步：查看320px知识库截图；更新README／`docs/UNIVERSITY_DATA.md`现状（候选→已生成247库、来源与限制）；版本2.0.0-pre1及release notes；完整单测／build／四套浏览器与预览；最后test→main→原站发布。
- **版本与文档已升2.0.0-pre1**：package／lock、RELEASE_NOTES新条目（status testing）及五语言、CHANGELOG、README当前版本与数据口径、`docs/UNIVERSITY_DATA.md`已同步；README不冒称已部署。两本手册共用新增数据段，正式版发布后再补实际发布结果。
- 修正真实翻译集成问题：phase24新段落最初把旧“并列…”译文串到末行，导致空翻译；已恢复各行4字段并保留完整译文；release note版本正则由仅允许-beta扩展为允许-preN（不降低日期／唯一／非空等断言）。完整单测现**290/290通过、typecheck通过**。
- 已完成构建候选：JS index-JBEq0_zW.js1,120.82kB／gzip360.64kB，CSS index-DaVBOv0N.css59.04kB／gzip13.35kB；`dist/flags`含26 SVG＋LICENSE。Function独立构建／静态隔离通过，launcher13/13、Excel22、npm audit生产依赖0漏洞通过。`scripts/verify-live.mjs`已按2.0更新发布说明断言并语法通过，尚未运行线上。
- **完整本地111项结果**：完整单worker运行12.1分钟，**110/111通过**，唯一失败为phase23旧断言仍要求币种option数10（实际19），已改19/完整列表后定向通过；另更新knowledge筛选可见标签`筛选目的地`五语言与phase24 320px无障碍断言，使最终源码比该轮更明确。109个不受影响用例保留通过；再次全套尚未重新开始。
- 已处理云／账号旧高级模式测试：e2e-cloud手册／版本测试改为“院校知识库”、247与2.0版本，跨设备配置直接进入，标题去“高级”；e2e-accounts工具栏改4按钮（管理／知识库／验证码／添加），不再期待高级模式。**这些修改尚未运行cloud/accounts**。
- 版本／文档：README、CHANGELOG、ACCEPTANCE、CLOUD_DEPLOY、PLAN基础行为（19币种）、docs索引与UNIVERSITY_DATA已转2.0.0-pre1；明确未部署。verify-live新增本地SVG/EU/CN旗与LICENSE匹配dist，发布说明断言改19币种／25目的地／247／知识库／NA；smoke-preview在dist中浏览知识库247与HKU。
- 最新完整单测仍**290/290通过**、typecheck／build通过；最新候选JS index-o9FnqbBw.js1,120.96kB／gzip360.68kB，CSS index-DaVBOv0N.css59.04kB／gzip13.35kB。Function／launcher／Excel／audit已于本轮先前通过；源码之后只改测试／文案，需最终重建后复核hash。
- 320px真实UI检查发现德语知识库分页“Vorherige Seite／Nächste Seite”横向溢出（dialog scrollWidth 290 > clientWidth 280）；这是实际布局问题，已让分页可换行并在≤600px居中，未缩短或隐藏标签；调试测量五语言后全部280=280无溢出。另修正测试：繁体“篩選目的地”自动转换及连续模态打开/关闭需等detach。
- phase24完整5/5通过（含德语分页修复后的320px内部无溢出）；phase23定向3/3通过（19币种断言）；最终typecheck／build通过。**当前候选dist**：JS index-CkKLFMnr.js1,120.96kB／gzip360.68kB，SHA256 `705861A871AD1B686253756AC6C379254D382DB4D6B0DCCD683EBBAF9011CE86`；CSS index-DUzYAEww.css59.10kB／gzip13.36kB，SHA256 `5013475591226417861420C05F17FD19D7F322C6A0870603D9817B591FB5B501`。`dist/flags` 26 SVG＋LICENSE。
- cloud首次14/15：新增知识库测试从搜索框按Escape只清空search、不会关闭dialog，导致后续点击被拦截；这是测试操作错误，不改应用（Escape在搜索框保留标准清空行为），改为点关闭按钮并等待dialog detach。定向cloud测试通过；完整cloud重跑`sh_1912a242b001XFjjWY4b1g5kaJ`等待通知。
- 完整cloud重跑**15/15通过**；cloud测试修复仅为等待旧dialog关闭及改用关闭按钮，不降低无写入／权限断言。当前跑accounts 19后台`sh_1912bd88f001Y6Nq6q76vinG0M`，等待通知。
- accounts完整**19/19通过**；production dist preview通过（含247知识库浏览），pets-preview通过（最终dist／CSP／六素材／跨重启，无生产请求）。当前accounts-preview后台`sh_191300cf1001sPtZ4RbHLbbGqn`运行中；之后cloud-proxy。当前总浏览器：本地111（110首轮＋修复后定向）＋cloud15＋accounts19，均最终源码（除本地109个不受后续CSS/测试影响项）。
- 最终完整本地浏览器 **111/111通过（10.7分钟）**；accounts-preview与cloud-proxy通过。至此最终源码验证：290单测／typecheck、本地111、cloud15、accounts19（共145浏览器）、build、Function静态隔离、launcher13、Excel22、audit0漏洞、preview／pets／accounts-preview／cloud-proxy全过。最终hash仍JS CkKLFMnr `705861...1CE86`、CSS DUzYAEww `501347...B501`；源码自最终build后未改（仅文档）。无活跃后台／子agent。
- 下一步发布：明确暂存（排除原Pets）→cached diff／秘密／私人路径扫描→commit／push test→生产只读基线确认仍1.10.0→main快进push→原Netlify构建ready／commit核验→verify-live --match-dist --pets→6份记录补上线结果并以[skip netlify]同步main/test。生产不初始化／清库／改密码／开关／发测试公告。

## Phase23.1 / 1.10.1：本地完成并验收，未发布（已由本轮授权纳入）

- 用户要求删除两句全局清单说明、增加GMAT总分／各科与GRE总分参考百分位、直接显示已填成绩并保持可隐藏。授权本地实现与验证，未授权提交／推送／生产部署，无子agent授权。
- 已依序读PLAN／STATE／AGENT／AGENT_LIMITS。起点test与origin/test一致，仅原未跟踪Pets素材；现保留本轮本地修改及新增e2e/phase23-1.spec.ts，Pets未动。1.10.0已上线，不重复发布。
- 已核查PreparationPanel、考试字段及严格解析、七项隐私投影、ViewerPassword、两本手册／词典、现有单测／浏览器。官方GMAC明确提供总分和单科百分位；ETS解释资料只提供V／Q／AWA各科百分位，GRE V+Q百分位将标为非官方参考，不自动推算。
- 已实现可选GMAT总分／各科百分位、GRE非官方V+Q参考百分位；PreparationPanel直接显示各场已填成绩／TDN与百分位，空白不作0；仅填百分位不冒称已出分。删除Dashboard两句说明及无用CSS／词条。版本package／lock与版本记录已1.10.1，五语言及共享两本手册指南已同步，无新增依赖／素材。
- 变更主要为data/preparation、lib/preparation及测试、PreparationPanel／Dashboard、styles、locales/phase23与messages、information、package／lock、docs/EXAM_RULES；服务端及账号既有隐私用例加入GMAT百分位，新e2e/phase23-1覆盖实际录入／原子拒绝、持久化、解锁／再次隐藏、独立取消隐藏及五语言320px。
- 最终278/278单测、build/typecheck、完整本地106/106（单worker8分钟）／云端15/15／账号19/19（共140浏览器）全部通过。Function独立构建／静态隔离、launcher13/13、uv离线Excel22条、npm audit生产依赖零漏洞通过；德语320px编辑截图无横溢。
- accounts-preview／preview／pets-preview／cloud-proxy全部通过。新增GMAT705、总分99.87%／DI98.76%跨服务和浏览器重启保留、摘要显示及分享隐藏通过；旧账号隔离／凭据／业务／公告继续保持。全程隔离测试，没有操作生产账号／业务／密码／开关／公告。
- 初轮单测旧永久证书用例为DALF／DELE C2传入不存在的listening，已改合法分项；新浏览器测试首次保存前读空localStorage未处理null，已修测试。原永久有效／越界拒绝／不写入及安全断言未降低，最终全套均通过，应用源码自最终build后未再改。
- 最终dist：JS index-D3CPmE6S.js935.95kB，SHA256 `957f0b56088e34509e3b072f25274f20d5549958e6b85315c6968ed3cd5e5ac0`；CSS index-7qCDGiwZ.css55.79kB，SHA256 `56e28475031e62b3d181eacd85d0d753681e23b2093f5a0972e1fd92bbe4d935`。
- README／CHANGELOG／ACCEPTANCE／PLAN／CLOUD_DEPLOY记录本地验收完成、正式站仍1.10.0。verify-live同步未来1.10.1断言且语法检查通过，本轮未运行线上核验（不代表match-dist已通过）；尚未提交／推送／部署。
- 活跃后台／子agent：无。
- 阻塞：无。本轮无剩余开发／测试项；下一步等待用户新指令，提交／推送／发布需另行授权，不自动启动或重复部署。恢复时先实查Git，不把下方历史发布流程当作本轮授权。

## Phase23 / 1.10.0：已上线并核验（历史）

### 最新断点（优先于下方过程记录）

- 八项功能、两本网页说明书、五语言及README已完成。应用`552046a`先test再main正常推送，Production `6ae453b299579eee242c6262`已published ready，commit=`552046a8c0509f7c3b32a843075f88036b496aa2`；原siteId／main／allowed=[main]保持。
- 最终276单测、本地103／云端15／账号19（137浏览器）、build/typecheck、Function静态隔离、四套preview／跨服务浏览器重启、launcher13／Excel22／audit生产零漏洞均通过。新准备护照原备注／IELTS7.5跨重启保留、分享边界与账号隔离已实测；没有新依赖或素材。
- verify-live --match-dist --pets通过：线上JS B-Rhw_zM／CSS CnmIY3dh与下方最终hash完全匹配，1.10.0新说明／成绩有效期与七项隐私／引文／CarlosJoe仅条款后、中德320px、两模型／原署名／测试标识、账号保护与公告公共字段／匿名管理401正常，页面错误0、生产写入0。没有登录真实账号或修改业务／密码／开关／公告。
- 功能、验证与公网发布已完成，无待开发或部署项。本次仅README／CHANGELOG／PLAN／CLOUD_DEPLOY／ACCEPTANCE／STATE六份记录以[skip netlify]收尾，同步main/test并回test，避免重复构建；恢复时只实查Git确认记录同步，不重启旧任务或重复部署。原未跟踪Pets保持不动，无后台／子agent，无阻塞或待确认项。

### 本轮发布过程（以下旧待办已由上方成功结果覆盖）

- **最新发布进度**：53文件应用提交`552046a`已先正常push test；随后CLI与verify-live --pets再次确认1.9.0原部署／哈希／账号保护未变、错误0／写入0；main已从1166f90快进到552046a并正常push，无force。当前分支main，应用已上传，尚待Netlify构建与线上核验。
- 下一步第一个动作：缓存CLI watch等待本次原站main构建，getSite核验published commit必须552046a且ready；执行verify-live --match-dist --pets。通过后README／CHANGELOG／PLAN／CLOUD_DEPLOY／ACCEPTANCE／STATE六文件记录实际上线，以[skip netlify]同步main/test并回test。不操作生产账号／业务／密码／开关／公告，不重新部署旧版本。
- **发布前最终结果**：276单测／本地103（最终10.5分钟）／云端15／账号19（137浏览器）全过，build/typecheck／Function静态隔离／全部4套preview及重启／launcher13／Excel22／audit生产零漏洞通过；所有后台已结束、无子agent。新专业D1与原材料译名冲突已修，最终源码不再改。
- 53文件已明确暂存，cached diff --check通过；索引53＋dist6文本高置信凭据／冲突／私人路径扫描无命中，排除路径0，无Pets／DOCX／环境／会话／构建产物暂存（不作绝对无秘密保证）。下一步正常commit／push test，生产基线再次确认后main快进push；尚未提交或部署。
- 最终dist：JS index-B-Rhw_zM.js927.07kB/gzip310.78，SHA256 `430e6c5c0f7859b3270a6e2585d03eb6463ce1ebeb539303734bbc6a05f1fe0d`；CSS index-CnmIY3dh.css55.49kB，SHA256 `7bd1f4b3eb1edef4fb6ab5fda00c482a56c89d35ea69c8d999a8c784b7dcc09d`。旧vcKkRXF7不再候选。
- verify-live --pets基线通过：正式仍1.9.0原C_JppVOW／DDxSThsv及哈希、账号保护／两模型／中德320px正常，错误0、写入0；Netlify原siteId/main/allowed保持。下一步明确暂存本轮53文件（按Git实查，不含Pets）→cached diff／秘密与排除路径扫描→commit及正常push test→再核验生产未变→main快进push→原站ready／正确commit→verify-live --match-dist --pets→6份发布记录[skip netlify]同步两分支并回test。未提交／push／部署，无待确认项。

### 前期核查记录（由上方最终结果覆盖）

- 用户八项功能全部已实现并接入：十币种／D1–D3迁移／安全缴费联动；16项全账号准备、多类多场版本成绩／有效期／严格可选备份；七项隐私v2及旧grant失效／原文保留；八大面板平滑折叠；四筛选同尺寸上置；手册引文／条款后作者、两份手册及五语言。package/lock1.10.0，无新依赖／素材。
- 最新已过：276/276单测（21文件）、build/typecheck、局部15/15浏览器（含新3项、多场3记录／取消刷新／只读隐私、联动币种难度／折叠动画与reduce、五语言320px两手册）、Function独立编译／静态隔离、launcher13、Excel22、audit生产零漏洞、verify-live与smoke-accounts语法。
- 当前候选dist：index-vcKkRXF7.js927.13kB/gzip310.80、index-CnmIY3dh.css55.49kB；hash待记。完整本地103浏览器后台`sh_18bbf5885001G0kMh3K2gs7PtB`单worker运行，等待自动完成通知，不轮询；期间不改源码／server，不并行跑其它浏览器。无子agent。
- README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY／PLAN／docs索引已同步候选状态。verify-live清除旧版本专属分支，现核验当前版本、7隐私／成绩说明／引文／作者条款后，生产基线仍可不带match-dist读取；smoke-accounts新增护照原备注／IELTS7.5及分享去除、跨服务浏览器重启与账号隔离，尚未跑该脚本。
- 待完成：本地完整结果→修真实失败→云端15／账号19完整浏览器→4套preview／重启（含新准备持久化）→最终hash／diff与秘密扫描／只读生产基线→test正常push→确认原1.9生产未变→main快进正常push→原Netlify ready及match-dist／pets纯GET核验→发布记录同步main/test。若源码再改，重建并相应回归。
- 关键后续检查：旧e2e的notes默认可见／隐私项数量或作者底部预期可能仍需更新（已先更新phase22、sensitive-detail、accounts及proxy/smoke）；不以删测试解决。两手册总目录仍10/11。考试规则文档已补DALF C2=2×50、DELE C2=33.33/33.33/33.34、旧GMAT兼容0–60与典型6–51。release.status已accepted但这是源码候选，不代表实际发布。
- Git仍test未提交；旧Pets/Fukaluosi/Texture2D/Texture2D、腰部穿模图、Pets/Xiao保持不动且不得暂存。未操作任何生产记录／密码／开关／公告。无待用户确认项，授权仍验证后直接main＋原公网。
- 补充已执行：git fetch成功；Netlify仅白名单读取核验原siteId、main／allowed=[main]、1.9.0部署6ae41b054341c646ab76cab0 ready／commit d2abc0b保持。Git diff --check通过，52候选文本高置信凭据／冲突／私人机器路径无命中，候选排除路径0（非绝对无秘密保证，正式暂存后仍须重扫）。候选JS SHA256 `87ccbcfd05e7715502b14165f0fd0a53acde01e6f1b070241aea4a75b38db0da`，CSS `7bd1f4b3eb1edef4fb6ab5fda00c482a56c89d35ea69c8d999a8c784b7dcc09d`；源码若变这些hash不再最终。
- 全本地后台已完成：101/103通过（11.1分钟）。2失败为真实旧引用／译名冲突：AdvancedAdmin.newProgram仍查D导致新增崩溃；phase23重复“材料进度”覆盖旧日德译名导致既有移动流程无法定位。已改新专业默认D1、删除重复译名沿用原materials词典；原断言／超时不改。所有后台已结束，无子agent；下一步定向advanced／materials／phase23复跑，再最终build／单测／完整回归。vcKkRXF7因源码修改不再最终候选。
- 修复后advanced／materials／phase23定向14/14通过、完整276单测与build/typecheck通过；新候选JS index-B-Rhw_zM.js927.07kB/gzip310.78，CSS不变。完整云端15/15通过。账号完整18/19，唯一旧分享测试仍断言匿名备注可见，已改为页面不可见＋API note为空，保留后续查看密码解锁原文与只读断言，待完整19复跑。无后台／子agent，尚未发布。
- 账号完整19/19复跑通过；accounts-preview（新增护照备注／IELTS7.5原文跨服务浏览器重启、分享不返准备及阶段备注、另一账号无准备）、preview／pets-preview／cloud-proxy全部通过。源码自B-Rhw_zM构建后未改。下一步最终本地103独立单worker复跑，再Function／hash／生产基线、发布记录与明确暂存扫描→test→main→原站；无后台／子agent，未提交／推送。

### 本轮过程记录（下方较早未完成项以上方为准）

- 用户授权八项完善、指定1.10.0、更新两本手册／README／五语言，验证后test→main→既有Production；无子agent授权，不访问或修改真实业务／密码，不发生产测试公告。用户确认录取等待中安全推进；旧隐私全部勾选但沿用保护开关／密码；备注对外隐藏、原文保留。
- 已实现十币种及字母序／符号；D→D1旧v1／v2及目录兼容、D2／D3协调颜色，原始Excel行保持；默认等待紫色且保留明确自定义颜色；本次新改为已缴费安全推进网申／录取，不改日期备注、不回退、不在读档／导入推进历史。
- 变更：src/types、data/{programs,stages}、lib/{customization,domain,detailAccess}、server/handler、scripts/verify-excel.py；新增lib/upgrades.test.ts、docs/EXAM_RULES.md。已实查Git：test、未提交／push／部署，旧未跟踪Pets不动。应用版本仍1.9.0，待完成整体再升1.10.0。
- 已执行：typecheck通过、upgrades定向5/5、uv离线Excel22核对通过；完整测试尚未执行，detailAccess.test中D占位旧预期待更新。考试官方研究已记录来源／日期，DALF C2、DELE C2、旧GMAT精确分项尚待核实，不能假称已验证。
- 下一步：完成考试范围核实，新增可选preparation严格schema／多场成绩／有效期及旧备份兼容，再落实隐私策略版本／旧选择全选一次／旧查看授权失效、备注及准备边界投影。接着准备手机窗口、折叠动画、筛选、引用／署名／五语言／两手册／版本；有依据精简测试，完整回归及原站发布。
- 尚未完成：除上述基础逻辑外其余Phase23功能／文档／完整验证／发布。材料为每账号全局清单，不上传证件。无剩余待用户确认项；无活跃后台／子agent。
- 新增data/preparation.ts、lib/preparation.ts及单测：16项材料、12类考试／版本与等级量表、多场记录、严格日期／范围／步长／原子导入、可选旧档兼容、公历有效期（TOPIK公布日／永久证书／90天提醒）；serverStamped已纳入准备修改且不改专业时间。DALF／DELE C2及旧GMAT官方范围补核写入EXAM_RULES。
- 已编写隐私策略v2：旧选择全选一次、沿用开关／密码，未来当前版本选择可保留；server handler／accounts读边界统一升级，旧detail会话缺策略版本失效、admin保持；本地grant含策略版本。备注全阶段及材料／考试备注独立去除、preparation整项可移除，原文不变。ViewerPassword新增两项及检查提示。服务端旧会话／开关／CAS定向验证仍待新增。
- 最新typecheck通过；preparation／upgrades／detailAccess三文件43/43定向通过。UI准备／折叠等尚未实现，完整测试尚未跑，发布仍未开始。下一步实现准备编辑与手机窗口，并补隐私服务端迁移回归；不声称整体已完成。
- 已接入PreparationPanel（单项状态／日期／备注、考试多选多场／版本确认／原报告范围、取消与失败草稿、并发准备变更拦截、只读、手机独立滚动窗口）；PanelCollapse统一平滑grid高度／淡入、aria与inert／键盘／减少动态，总览／日历／等待／汇总／任务／费用／全局／准备已接入，任务定位自动展开。四筛选同尺寸上置，作者仅说明书条款后、引文样式已加。尚待实际浏览器验证。
- 两份网页手册及phase23五语言词典已补，新版本package/lock为1.10.0。完整单测首轮3项旧预期（EUR已合法、notes已合法、旧隐私选择升级）已修；最新276项275通过，唯一失败为最新release.status仍testing（非预发布版本要求accepted），应在正式验收就绪后改accepted再最终回归，不删除或放宽此断言。typecheck通过；服务端旧隐私／旧grant失效与不重写原文新用例已通过。
- 测试精简：32个隐私组合case合为一个矩阵，实际检查128组合，未减安全断言；新增preparation测试4项、upgrades5项与phase23浏览器3个综合用例。下一步先运行phase23浏览器定位真实UI问题，再同步旧e2e作者／隐私／脚本预期、README及发布文档。未提交／push／部署，无活跃后台／子agent。
- 新功能浏览器首轮2/3通过，护照只读备注的包裹label在textarea已有原文时exact匹配失败，已补显式aria-label，未放宽测试。复跑phase23＋phase22＋sensitive-detail共15/15通过：多类型3场成绩、取消／刷新／原文保护、联动／10币种／D1–D3、折叠动画与减少动态、五语言320px／两手册／作者仅条款后全部通过。已看护照窗口和德语320px手册截图。
- 已同步旧e2e作者位置、7隐私项及账号／代理脚本预期；server/accounts原安全用例加入preparation账号隔离与旧策略只读升级不回写。cloud.parseSnapshot补受限备注／准备响应拒读。release状态已按正常非预发布1.10.0改accepted，待最终全套验证；没有发布到公网，不能把版本说明标记当作上线证据。
- 最新完整276/276单测（21文件）、build/typecheck通过。当前候选JS index-vcKkRXF7.js927.13kB/gzip310.80，CSS index-CnmIY3dh.css55.49kB；未记hash，后续如改源码须重建。全本地103浏览器已后台运行`sh_18bbf5885001G0kMh3K2gs7PtB`（单worker，等待完成通知、不轮询）；运行期间不改src/server源码、不并行开其它浏览器。当前可完善README／验收／部署记录和独立验证脚本。

## Phase22 / 1.9.0：已上线并核验（历史）

- 六项功能、两本网页手册、五语言与README均完成，无新增依赖或素材。应用`d2abc0b`已先test再main正常推送，Production `6ae41b054341c646ab76cab0` published ready，commit=`d2abc0bcdce3a02d65df553c4693de8926720555`；原siteId／main／production／allowed保持。
- 最终297单测、本地100／云端15／账号19浏览器（134项）、全部预览／跨服务与浏览器重启、build/typecheck／Function静态隔离／launcher13／Excel22／audit生产零漏洞全部通过。费用282CNY重启持久化与分享NULL投影已实测；上线JS/CSS与下方C_JppVOW／DDxSThsv最终哈希一致。
- verify-live --match-dist --pets已通过：1.9新说明／费用隐私与计划日期手册／CarlosJoe署名、中德320px、两模型及原署名／测试标识、公告字段白名单与匿名管理401、账号保护正常，页面错误0、生产写入0；没有真实账号登录或业务／密码／开关／测试公告操作。
- 功能、验证和发布均完成，无待开发／部署项。本次7文件（README／CHANGELOG／PLAN／CLOUD_DEPLOY／ACCEPTANCE／STATE及verify-live作者textContent字串核验修正）用[skip netlify]收尾，同步main/test后回test，避免重复构建；恢复时只需实查Git确认记录收尾同步，不重启旧需求或重复部署。原未跟踪Pets素材保持不动。
- 活跃后台／子agent：无。阻塞：无，无待用户确认项。

### 本轮发布过程证据（以下待办由上方成功结果覆盖）

- 最新发布进度：48文件应用提交`d2abc0b`已先正常push test，再CLI及verify-live --pets确认生产仍1.8.0原部署／资产／账号保护且错误0／写入0；main已从d7f227e快进至d2abc0b并正常push，无force。当前分支main。
- 下一步第一个动作：缓存CLI watch等待原站main构建，getSite核验published commit必须为d2abc0b且ready；执行verify-live --match-dist --pets。成功后6份记录文档以[skip netlify]收尾并同步main/test，回test。下方“待发布／未提交”均为过程历史，不重复提交或push应用。
- Production `6ae41b054341c646ab76cab0`已published ready，commit=`d2abc0bcdce3a02d65df553c4693de8926720555`，原siteId／main／production／allowed保持。首次match-dist的JS/CSS与dist一致且账号／公告保护通过，作者断言因flex内innerText含换行失败；已改textContent精确比对（与本地toHaveText一致），未改站点源码／安全断言，待原命令复跑。收尾需包含此脚本，共7文件，以[skip netlify]避免重复构建。
- 修正作者取文后，第二次match-dist已通过资产／1.9说明／五字段费用手册／中德320px，Focalors公网加载20秒超时；保持原超时与断言，原命令重试，不改模型／TLS或生产业务。

- 六项完善、两本网页手册、五语言、README与版本1.9.0已完成，无新依赖／素材。最终297单测、完整本地100/100（10.7分钟）／云端15/15／账号19/19（共134浏览器）、build/typecheck、Function／静态隔离、launcher13、Excel22、audit生产依赖零漏洞全部通过。
- 最终accounts-preview／preview／pets-preview／cloud-proxy再次全部通过；已实测100CNY报名费＋200HKD押金×0.91＝282CNY跨服务／浏览器重启保留，分享费用NULL投影、设置／会话保护与账号隔离保持。
- 最终JS index-C_JppVOW.js 857.60kB/gzip284.36kB，SHA256 `a6f2445369a89bfd172aa26490216541f56f69875a5c88bb15a459a5f6c29949`；CSS index-DDxSThsv.css 51.86kB，SHA256 `3fcced417f104cdfdd62e3a2c02b5da93a7b35ed7c368bd4557f6e9e388ce3f0`。下方CEziyKO4是过期候选，不再改应用源码或重复完整验证。
- verify-live --pets基线通过：生产仍1.8.0应用5fd9327／deploy6ae36f348b6ff4321801eece ready；原siteId/main/allowed=[main]保持，lQyQ8ZWS／Byc5qegb哈希、账号保护与两模型正常，页面错误0、写入0。没有真实业务／账号／密码／公告操作。
- 下一步第一个动作：明确暂存本轮48文件（以Git实查为准，不含原未跟踪Pets）→cached diff／索引与dist秘密及排除路径扫描→commit／push test→再核验生产1.8未变→main快进正常push→缓存CLI watch/getSite核验本次commit ready→verify-live --match-dist --pets→6份发布记录[skip netlify]同步main/test并回test。用户已授权直接发布，无待用户确认项。
- 活跃后台／子agent：无。阻塞：无。尚未提交／push／部署。
- 已明确暂存48文件，cached diff --check通过；索引48与dist6文本高置信凭据／冲突标记／私人机器路径扫描无命中，排除路径0，无Pets原件、DOCX、环境秘密、会话、node_modules或dist提交（不作绝对无秘密保证）。下一步commit并正常push test，再核验生产1.8未变后main发布。

### 本轮过程证据（以下早期待办由上方最终结果覆盖）

- 用户授权六项完善、两本说明书与README同步，验证后直接推main与既有公网。已依序读PLAN／STATE／AGENT／AGENT_LIMITS；无子agent授权，不触碰生产业务／账号／密码，不发真实测试公告。
- 用户已回答：费用按现有计划日期统计；实际人民币沿用已缴费／已缴纳的实际金额与手动汇率。缺金额／汇率明确提示、不按0计入；不新增实际付款日期或账单字段。
- Git实查test与origin/test一致，仅既有未跟踪Pets素材；上轮1.8已上线，不重复开发／部署旧任务。已核查domain金额／状态／备份校验、隐私投影、ProgramTable、ProgressEditor、WaitingPanel、ViewerPassword与本地／云端读取。
- 设计记录见PLAN Phase22。费用新增独立敏感项，受限金额用null边界投影并仅在受限解析上下文容许；旧明确隐藏选择保持。手机等待入口＋专业卡片／详情，桌面保留；拖动浮层跟随及Web Animations平滑让位；筛选仅本地视图，作者全局底部。
- 已实现（待浏览器验证）：expenses纯函数／ExpenseSummary（计划日期区间、实际人民币、缺汇率警告、逐日与未设日期）、money敏感字段／服务端及本地投影null／仅受限parseSnapshot容许，完整备份仍严格拒绝；旧网申状态及自定义配色迁移至填表完成。
- 已实现（待浏览器验证）：useNarrowLayout、手机等待按钮／滚动Modal、专业移动卡片与7阶段详情、大学／优先度／难度组合筛选（隐藏项禁用、数据源投影、全量费用不随筛选）、全局AuthorFooter。WaitingPanel已改跟随指针浮层、占位及Web Animations让位，Offer暖色；保留键盘／触控／取消与减少动态。浮层Portal在原dialog内或body，避免手机原生模态遮挡。
- 变更涉及domain／customization／stages／detailAccess／cloud、ViewerPassword／ProgressEditor／ProgramTable／WaitingPanel、App／OperatorConsole／main／styles，新增expenses、ExpenseSummary、AuthorFooter、useNarrowLayout及单测／e2e/phase22.spec.ts。无新增依赖，未动素材。
- 已执行：297/297单测（19文件，含32隐私组合、费用／迁移5项、服务端及账号金额隔离2项）及typecheck通过；最初新业务浏览器4/4通过。新增phase22五语言移动用例、账号实际费用保护／旧会话撤销用例，版本与lock已1.9.0，两本网页手册和phase22五语言已同步，无新增依赖。
- 局部30浏览器23通过：费用／独立筛选／移动卡片7阶段／跟手与让位、旧材料／手机／等待对话框均通过。失败7个：缺独立“押金”翻译1个、旧四项测试未主动取消新增money4个、说明书未引用完整开关名1个，均已补齐；手机触控取消后第二次拖动失败1个，已加指针ID保护（忽略过期cancel/lost事件）、测试等待取消归位过渡完成，并加第二次拾起／移动前断言，待复跑。未放宽权限或超时。
- 截图发现中文手机标题与筛选横挤，已让所有语言.table-heading纵排；移动长名称两行截断但完整原文留在可访问名称／详情。尚未构建；根README／CHANGELOG／验收／部署及预览／公网脚本尚需同步本轮。
- 下一步：复跑configuration-waiting／phase22／sensitive-detail及新增账号保护用例；补根文档与smoke-accounts费用持久化／verify-live1.9，之后完整验证并按test→main→Production发布。未提交／push／部署。
- 最新局部复跑本地18/18、账号2/2均通过，触控重复拾起／真实让位与费用保护撤销正常。已查看中德320px卡片及等待窗口截图，无横溢；手机等待窗口已去掉重复标题（保留Modal标题和无障碍名称）。根README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY候选记录已同步。
- smoke-accounts已加入实际报名费100CNY＋押金200HKD×0.91=282CNY的跨服务／浏览器持久化与分享NULL投影；verify-live已加入1.9说明／作者署名／公开手册断言；handler旧库读取用例同时覆盖旧网申配色与状态且不回写。以上最后变更尚待build／完整测试。
- 下一个动作：不再改源码，build／297单测／完整100本地→15云端→19账号、4套预览与重启、Function／launcher／Excel／audit，若发现真实问题先修复再复跑；生产只读基线仍应为1.8.0。全部通过后明确暂存／秘密扫描→test→main→原Production→GET核验与文档收尾。当前无后台／子agent，未提交／push／部署。
- 最新完整本地100项93通过、7失败（19.2分钟，单worker）。失败：application跨页冲突点击原页宿舍按钮超时、320px旧表格sticky断言；features的Offer跨页清空、跨页移除管理密码登出、旧备份更新只读备注、后段跨页重设查看密码；未改宠物Kiana lift瞬时值轮询为0。尚未证明背景调度／资源因素，先原样复跑其余6项，再修过期手机断言，不放宽权限或超时。
- 最新build/typecheck／297单测／Function静态隔离／launcher13／Excel22／audit生产零漏洞和两脚本语法全部通过。候选JS index-CEziyKO4.js 855.98kB/gzip283.98kB，SHA256 `df76824cf1f4f846ba841efa807870d9cd338dee3f1939deb1cc63c9d470f1a2`；CSS index-DDxSThsv.css 51.86kB，SHA256 `3fcced417f104cdfdd62e3a2c02b5da93a7b35ed7c368bd4557f6e9e388ce3f0`。git fetch已完成，仍在test，未提交／push／部署，原未跟踪Pets不动。
- 下一步：原样复跑6项→修手机断言→完整100本地／15云端／19账号→4套预览重启与生产1.8基线。全过后才test→main发布，最终GET核验和6份记录收尾。
- 原样针对复跑8项7通过：全部5个跨页失败原样通过（未改权限或应用）；宠物动作仍失败。trace显示lift取样0.004／0.052／0.057后默认退避至约1秒，连续取到落地0，动作正常结束。仅调整3个短周期跳跃断言为50ms采样，阈值及5000ms超时不变，不改宠物源码。手机320断言已改紧凑专业按钮且无表格，820继续检验sticky表格。
- 最终独立完整本地100/100通过（单worker9.5分钟），5个跨页原断言及宠物动作均通过，无应用源码改动。下一步完整云端15／账号19与四套预览重启；dist哈希仍上述不变。无后台／子agent，尚未提交／push／发布。
- 云端完整15项14通过，唯独320px初始化旧tbody计数断言；已改桌面行／移动卡片统一计数，并用手机7阶段入口验证Offer选中，原安全投影／备注和金额不泄露断言保持。待全15复跑。
- 完整云端15/15复跑通过，完整账号19/19通过（3.6分钟）；本地100／云端15／账号19均已全过。下一步accounts-preview／preview／pets-preview／cloud-proxy及生产GET基线，尚未提交／push／部署。
- accounts-preview（含282CNY实付费用重启与分享NULL保护）、dist preview与pets-preview全部通过；cloud-proxy因旧默认四字段预期失败，已更新五字段并增加fee／deposit.money为null断言，待原脚本复跑。未改应用源码或dist。
- cloud-proxy修后通过；verify-live --pets只读基线通过，生产仍1.8.0原5fd9327／6ae36f348b6ff4321801eece及lQyQ8ZWS／Byc5qegb两hash、原siteId/main/allowed保持，页面错误0、写入0。最终人工复核发现管理员手册旧段落仍泛称金额可读及关闭敏感弹窗只列四项，已改为受保护费用不提供、确认弹窗五项，补五语言；仅文案修正，需重build／单测和相关浏览器，旧CEziyKO4不再最终候选。
- 文案修正后297单测、build/typecheck、Function／静态隔离再次通过。最终候选JS index-C_JppVOW.js 857.60kB/gzip284.36kB，SHA256 `a6f2445369a89bfd172aa26490216541f56f69875a5c88bb15a459a5f6c29949`；CSS仍DDxSThsv及上方3fcc哈希。README与CLOUD_DEPLOY现行四字段／金额自由文本旧表述已同步五字段和费用边界；不再改应用源码，最后完整134浏览器与预览复跑后发布。
- 最终文案版完整本地100/100再次通过（10.7分钟）。下一步最终云端15／账号19及四套重启预览；无后台／子agent。既有无WebGL降级测试预期诊断不作故障。
- 活跃后台／子agent：无。阻塞：上述回归与剩余验证未完成，无待用户确认项。

## Phase21 / 1.8.0：已上线并核验（历史）

- 三项功能、五语言、两本说明书与README均完成，无新增依赖或技术栈。应用`5fd9327`已先test再main正常推送；Production `6ae36f348b6ff4321801eece`为published ready，commit=`5fd9327d17eedb9eba701db12fa14c426a6f91ec`，原siteId／main／allowed=[main]保持。
- 最终274单测／本地95／云端15／账号18、全部预览与服务／浏览器重启、build／Function／launcher13／Excel22／audit生产依赖零漏洞均通过。verify-live --match-dist --pets已通过：JS/CSS匹配下方lQyQ8ZWS／Byc5qegb哈希，1.8.0说明／公开手册／320px／两模型与署名正常，公告公共字段白名单及匿名管理401、账号保护保持、页面错误0、生产写入0；没有真实账号或生产公告测试、业务／密码／开关操作。
- 功能、验证与上线已完成，无待开发／发布项。本次仅6份记录（README、CHANGELOG、PLAN、CLOUD_DEPLOY、ACCEPTANCE、STATE）用[skip netlify]收尾，同步main和test并回test，避免重复构建；恢复时可实查Git确认文档收尾已同步，不自动启动新需求或重复部署。原未跟踪Pets素材不动，无活跃后台／子agent或阻塞。

### 本轮发布过程证据（以下旧待办由上方实际结果覆盖）

- 最新发布进度：应用提交`5fd9327`的32文件已先正常push test，之后verify-live --pets与CLI确认生产仍为1.7.0原deploy／hash／账号保护、页面错误0／写入0。main已从64b75ac快进到5fd9327并正常push，无force，当前分支main。
- 下一步第一个动作：原缓存CLI watch等待本次main构建，getSite核验published commit必须为5fd9327且ready；运行verify-live --match-dist --pets，成功后更新6份记录文档并以[skip netlify]提交同步main／test、回test。当前仅STATE未提交及原未跟踪Pets，不操作生产业务／账号／密码或发送测试公告。

- 最新实际结果：274单测、最终本地95/95（独立单worker8.6分钟）、云端15/15、账号18/18、build/typecheck、Function／静态隔离、launcher13、Excel22与audit生产依赖零漏洞全部通过。preview／pets-preview／accounts-preview（含公告跨服务与持久浏览器已读重启／再提醒／删除）／cloud-proxy均通过，无新增依赖。
- 最终产物：JS index-lQyQ8ZWS.js，SHA256 `3a19b7bc4bdbb74051974c5c7d2d770174f16b7dcb1f4613162e254fbbc7bb70`；CSS index-Byc5qegb.css，SHA256 `15259f67476c25032bca9ab369b5ebdbf31129652e64e3791effd01765d7a591`。下方6Kh0cNAJ是过期候选；不再改源码，无需无故重跑完整套件。
- verify-live --pets基线已通过：1.7.0原两hash、两模型／署名／测试标识、中德320px及账号保护正常，页面错误0，写入0。首次TLS ECONNRESET原命令重试通过，未改TLS／安全断言。当前Git仍test与main／origin均64b75ac，Netlify原siteId／main／allowed=main保持。
- 已明确暂存32文件，cached diff --check通过；索引32／dist6文本高置信密钥、冲突标记、私人路径扫描无命中，排除路径与素材变更0（无Pets原件／DOCX／环境／会话或构建产物），不作绝对无秘密保证。下一步commit并正常push test。
- 下一步第一个动作：明确暂存本轮32文件（27修改＋5新增，实际Git核实）、cached diff检查与索引／dist秘密／排除路径扫描→commit／push test→CLI与verify-live --pets确认生产1.7未变→main快进正常push→原缓存CLI watch／getSite核验正确commit ready→verify-live --match-dist --pets→6份记录文档以[skip netlify]同步两分支并回test。用户已授权直接发布，不操作真实业务／账号／密码，不发生产测试公告；保留原未跟踪Pets素材。
- 活跃后台／子agent：无。阻塞：无。

### 本轮过程证据（以本节上方最新结果为准）

- 用户授权三项完善、同步两本说明书与README，验证通过后直接推main及既有公网；无子agent授权，不操作真实申请数据／账号／密码，不在生产发测试公告。
- 已依序读取PLAN、STATE、AGENT、AGENT_LIMITS，核查等待排序、账号路由、平台管理、两本手册与五语言结构。Git当前test与origin/test一致，仅既有未跟踪Pets素材，保持不动。
- 设计：等待编辑轻摆／按住放大加深／减少动态静态强调，红色删除计时；公告仅平台admin管理，公开GET供登录／工作台／分享，30秒及聚焦检查，身份隔离的本机已读提醒版本，独立CAS文档，不进入业务备份。
- 已实现并通过局部浏览器：等待编辑轻摆、按住放大／深色、取消／丢失捕获清理和红色删除；独立announcements-v1文档／严格公共字段投影／管理CAS增删再提醒／限速／同源及预览边界；登录／账号／分享接收、30秒与聚焦轮询、本机身份隔离已读、延后已有编辑弹窗。
- 已更新：两份网页手册、五语言phase21与版本1.8.0，无新增依赖；新增公告纯函数／服务端用例及本地动效／账号公告浏览器用例。相关文件为WaitingPanel、Announcements(新)、AccountGateway、OperatorConsole、App、styles、types、lib/announcements(新)、server/announcements(新)、accounts及测试、data手册／information、locales及package/lock。
- 首轮npm test273项270通过，失败3项为手册翻译按段落索引移位及新增目录旧预期；已保留旧段落索引、过滤未定义旧映射并更新目录预期。首轮typecheck的已读字典unknown类型已修，均已由下方复跑通过覆盖。
- 第二轮273/273单测与typecheck通过；最新局部本地13/13（含五语言320px两手册、真实鼠标／触控、减少动态、取消／丢失捕获）、公告账号3/3（登录／账号／分享、草稿延后、重复提醒／删除、轮询恢复、跨身份与跨标签页已读、纯离线无API）均通过。
- 已修：持续动画测试改DOM滚动后真实指针操作（未停掉动效断言），捕获移到稳定grid以支持换位，错误提示放到公告Modal内避免inert阻断。已查看等待按住截图及德语320px公告编辑截图，布局和静态强调正常，用户正文保留原文。
- README／CHANGELOG／ACCEPTANCE／CLOUD_DEPLOY已更新候选状态；smoke-accounts新增公告跨服务／持久浏览器重启／再次提醒／删除，verify-live新增1.8与公共白名单／匿名管理401 GET检查，尚未执行。
- 最终候选build/typecheck、273单测（18文件）、Function打包／静态隔离、launcher13/13、uv Excel22条、audit生产依赖零漏洞和两脚本语法检查均通过。JS index-6Kh0cNAJ.js809.00kB/gzip267.34kB，SHA256 `7b644aa1f786999b558604092b45ef19a7b97edf92d8b188477bcb62f68c700c`；CSS index-Byc5qegb.css47.66kB，SHA256 `15259f67476c25032bca9ab369b5ebdbf31129652e64e3791effd01765d7a591`。
- Git fetch后test/main/origin均64b75ac；Netlify只读getSite仍原siteId、main／allowed=[main]、published6ae1f1b8a7e8d5830ea7fd7e ready／1cbf09f（1.7.0）。未动平台设置或数据。
- 已人工复核公告公开投影、同源JSON／角色／二次会话／CAS边界，以及通知只挂载云端／分享、用户正文原文与编辑弹窗延后；docs/ACCOUNT_MAINTENANCE补充公告维护规则。初步31候选＋dist6文本高置信密钥／冲突／私人路径扫描无命中、排除路径变更0（之后新增维护文档，暂存时须重扫，不作绝对保证）。
- 公网纯GET基线已通过：1.7.0上述两旧hash完全匹配、账号enabled／initialized=true，匿名data／反馈401，写入0；完整verify-live浏览器基线待本地回归结束后运行。
- 完整本地95/95通过（独立单worker8.7分钟，后台已完成；原WebGL失败降级用例预期诊断保持）。最后词典核查发现新公告按钮短暂“正在处理…”缺翻译，已补三语言并加覆盖用例，单测变为274，需重新build／单测与后续账号验证；上述6Kh0cNAJ不再是最终产物。
- 补完瞬态翻译后的274/274单测（18文件）、build/typecheck、完整云端15/15与账号18/18已全部通过。最终候选JS index-lQyQ8ZWS.js809.10kB/gzip267.38kB，CSS仍index-Byc5qegb.css；待记录最终hash。接下来不再改源码，跑四套预览／重启与最终本地95复跑、生产只读基线，再发布。
- 下一步：等待95本地结果→完整15云端／18账号→全部预览与重启→verify-live --pets基线；验证通过后更新待发布记录、明确暂存及秘密扫描→test推送→生产未变确认→main快进推送→原Netlify部署→verify-live --match-dist --pets纯GET核验→收尾记录同步两分支。273单测、build／Function／launcher／Excel／audit已完成，无需无故重跑。未提交／push／部署。
- 活跃后台／子agent：无。阻塞：无。

## Phase20 / 1.7.0：已上线并核验（历史）

- 本轮六项功能、五语言、两本说明书和README已完成，无新增依赖。应用`1cbf09f`先test再main正常推送，Production `6ae1f1b8a7e8d5830ea7fd7e`已published ready，commit=`1cbf09fcb078c58d0aebf2b4e6a55777f1769cb3`，原siteId／main／allowed=main保持。
- 最终263单测／本地94／云端15／账号15、全部预览／服务浏览器重启、build／Function、launcher13／Excel22／audit生产依赖零漏洞均通过。verify-live --match-dist --pets已通过：最终JS/CSS匹配上述CZllMFjG／k3IPq1Ac hash，1.7.0发布说明／手册／320px／两模型／署名和账号保护正常，页面错误0、生产写入0；未用真实账号操作业务、密码或开关。
- 下一步：功能、验证与上线均完成，无待开发／发布项。本次6份发布记录文档（README、CHANGELOG、PLAN、CLOUD_DEPLOY、ACCEPTANCE、STATE）用[skip netlify]收尾，同步main和test并回test，不自动启动新开发或重复部署；恢复时可实查Git确认收尾已同步。既有未跟踪Pets素材保持不动，当前无活跃后台／子agent、无阻塞。

### 本轮发布前过程证据（下方旧候选和待办已由上方实际结果覆盖）

- 最新发布进度：38个明确暂存文件通过cached diff检查及索引38／dist6文本秘密／冲突／私人路径扫描，排除路径与素材变更0（不作绝对无秘密保证）。应用提交`1cbf09f`已先正常push test；随后CLI和verify-live --pets确认生产仍1.6.0原deploy／hash／账号保护，写入0。main已从6834de9快进至1cbf09f并正常push，无force，当前分支main。
- 下一步第一个动作：原缓存CLI watch等待本次main生产构建，再getSite核验published deploy commit必须为1cbf09f；运行verify-live --match-dist --pets，成功后更新README／CHANGELOG／PLAN／CLOUD_DEPLOY／ACCEPTANCE／STATE实际上线状态，最后[skip netlify]文档提交同步两分支并回test。不操作生产业务或账号；当前仅STATE未提交修改及既有未跟踪Pets。

- 最新状态：六项完善与两份说明书／README全部完成，263单测、本地94/94（最终独立6分钟）／云端15/15／账号15/15、build/typecheck、Function／静态隔离、preview／pets-preview／accounts-preview／cloud-proxy、launcher13／Excel22／audit零漏洞均通过。账号重启实测院校改名同步与等待自定顺序跨服务／浏览器持久化且不串账号。
- 当前最终产物仍index-CZllMFjG.js，hash `f643981aca4133d09bf7487ecd1dd7c4f67d3035e2c49c56aacfe4563aaef83f`；CSS index-k3IPq1Ac.css，hash `1c2823e61f325387d5e906483e06a2af6a968cba27b0f6a79bbddc2404416e9b`。后续不改源码；文档收尾不影响dist。
- 最终verify-live --pets只读基线通过：1.6.0两旧hash、两模型／署名／测试标识、账号true/true、匿名data/反馈401、页面错误0、写入0。首次模型网络加载超时，原命令重试通过，未放宽超时或安全断言。原siteId／main／allowed=main不变，published仍6ae07452fd9e56f09aa5b9e0／c9f86e9 ready。
- 尚未提交／push／部署。下一步：明确暂存38个本轮文件（32原修改＋CLOUD_DEPLOY＋5新增；按实际git清单核实），cached diff检查与秘密／排除路径扫描→commit／push test→再次基线与CLI确认生产未变→main快进正常push→原缓存CLI watch/getSite→verify-live --match-dist --pets→收尾记录[skip netlify]同步test/main并回test。保持原未跟踪Pets素材，不纳入提交。
- 所有后台任务已结束（最终本地sh_1828cc5890014QbIOBuf55Slf7已94/94完成），子agent无，阻塞无。下方为本轮过程证据，旧候选／已解决问题不再是待办。

- 已按顺序读取PLAN、STATE、AGENT、AGENT_LIMITS。用户授权六项完善、两份说明书与README、测试后直接推main并发布既有公网；无子agent授权，不操作真实业务／账号／密码。
- 起点分支test，工作区仅既有未跟踪Pets素材（不纳入）；Phase19已上线，不再有暂停条件。
- 已核查AdvancedAdmin、WaitingPanel、App、本地／云端权限、服务端投影和账号注销。大学字段按专业重复，确有单条改名问题；自我排除对应现有自主注销。
- 设计：院校集中编辑同步名称／简称，专业表单同行下方；配置列表按组最小编号／组内编号排列。等待独立顺序字段并严格校验／投影，编辑开关、保存取消、指针与键盘移动、仅删除计时。只读关闭撤销查看会话＋边界投影，保持指定隐藏项及全局配置；包含保护关闭情境。注销精简为密码验证＋最终确认，不降低服务端身份与一次性令牌校验。
- 已实现未完整验证：AdvancedAdmin院校独立新增／编辑与专业所属选择、行下方表单／就近聚焦、分组编号排序；新增可选schools目录以持久化空院校、严格备份与引用一致性。programConfiguration纯函数统一改校名／简称，保留稳定ID和进度。
- 已实现未完整验证：App只读“关闭敏感信息”二级确认；本地撤销grant并投影、云端撤销查看会话并discard完整快照，conceal查询在server/handler投影、accounts分享转发保留该参数。本标签页sessionStorage偏好按本地／账号ID／分享用户名隔离；保护关闭可直接恢复查看，保护开启需密码，未改变全局设置。
- 已实现未完整验证：waitingOrder严格ID校验／脱敏ID重映射／备份、WaitingPanel编辑开关、指针拖动／触控／键盘Home-End、保存取消与删除计时二级确认；排序保存不更新业务时间。注销去掉手输用户名与勾选，前端明确本人身份，保留原服务端本人绑定／confirmed和时效令牌机制。
- 变更文件：types、domain、detailAccess、waiting、programConfiguration（新）、detailPreference（新）、AdvancedAdmin、WaitingPanel、AccountTools、DetailUnlock、App、useCloudData、styles及server/{handler,accounts}。npm run typecheck已通过一次（等待UI等后续编辑之后需再跑）；未做本轮测试／构建，未提交或推送。
- 已补充phase20五语言词典、两份说明书、README／CHANGELOG／ACCEPTANCE与package/lock 1.7.0；无新依赖，现有徽章保持。详细说明关闭偏好记当前标签页，但云端同浏览器共用查看会话也会被撤销；不误称只影响单标签页。DetailUnlock保护检查有卸载失效保护；拖动回调捕获ID避免结束手势后空引用。
- 新增programConfiguration.test.ts（7项）、handler/账号conceal投影与分享隔离测试；e2e/configuration-waiting.spec.ts覆盖校名同步／空校／分组编号、排序指针与键盘／取消、不改业务时间、删除冻结计时、关闭保护下收起；后续又加真实触控／取消／五语言320px。旧advanced、sensitive-detail、账号新增／注销交互测试已更新。账号／云端浏览器加入关闭敏感流程；smoke-accounts加入院校同步与等待顺序跨服务浏览器重启，移除旧注销手输／勾选；verify-live增加1.7版本与手册只读断言。
- 实际验证：npm test 262/262（17文件）通过；npm run build/typecheck通过，首轮dist index-K2dNElRm.js768.11kB/gzip253.88kB、CSS index-k3IPq1Ac.css45.93kB（后续文案／aria-label已修改，需最终重建，不是最终hash）。既有npm home／Vite native loader／大包警告保持。
- 局部浏览器首轮18项16通过：新增指针／键盘等待排序、删除冻结计时、保护关闭收起、四字段分别关闭并重解锁、两手册五语言320px、旧高级流程均过。失败2个已定位并修：新所属院校select缺显式aria-label致exact label不匹配，新增学校测试has选择器错误地带dialog祖先；已补aria-label并改page级has。未放宽权限、密码或超时。
- 尚待验证：上述2失败及新增真实触控项复跑，manual.test扩大检查所有ADMIN_GUIDE段落后的完整单测，全部本地／云端（新增1=15）／账号浏览器，preview／pets-preview／accounts-preview／cloud-proxy、Function打包、launcher、Excel／audit。脚本与文档完成后需最终build。
- 下一步第一个动作：复跑e2e/configuration-waiting.spec.ts和e2e/sensitive-detail.spec.ts（单worker，timeout0或后台），并跑npm test；修真实问题后完整验证。发布前核验线上1.6.0基线／Netlify原siteId-main-allowed，明确暂存本轮文件秘密扫描，再test推送→确认生产未变→main快进正常push→watch→verify-live --match-dist --pets。未提交、未push、未部署。
- 第二轮完整单测262/262通过（含所有管理员手册段落翻译检查）。局部12项11通过：前述2失败已过，真实触控／取消／五语言320px通过；唯一失败发生在测试启动enterAdmin尚未进入，期间修改server/accounts触发Vite热重载，首轮该删除冻结计时项已通过。现执行不再改源码的完整本地94项单worker复跑；不要在浏览器运行中改源码触发热重载。
- 已通过：Function独立打包／静态隔离、launcher13/13、uv Excel22条核对、npm audit --omit=dev零漏洞。后续最终build后再跑Function／静态检查。
- 当前最终候选build/typecheck已通过（尚无后续源码修改）；JS index-DpErJhEf.js769.15kB/gzip254.23kB，SHA256 `45f680ee853d1a571657c69f9b18db9a29da3833776e5511eb95701e4b788740`；CSS index-k3IPq1Ac.css45.93kB，SHA256 `1c2823e61f325387d5e906483e06a2af6a968cba27b0f6a79bbddc2404416e9b`。最终Function／静态隔离检查及smoke-accounts、verify-live语法检查再次通过。
- Git实查起点test/main/origin均6834de966cc5b1f6e5944ca5a0010b2910244c34（上轮文档收尾提交）。Netlify只读getSite确认原siteId／main／allowed=main、published6ae07452fd9e56f09aa5b9e0 ready／c9f86e9不变。
- CLI注意：npx netlify-cli@latest在线安装120秒超时，npx --offline netlify-cli@27.14.3因未缓存依赖失败；未改环境或删缓存。已成功直接运行既有缓存CLI：node "$env:LOCALAPPDATA/npm-cache/_npx/b3ca12a867cd0704/node_modules/netlify-cli/bin/run.js" api getSite --data '{"site_id":"b4ce07ff-8563-4765-8e88-077edea2cff1"}'。后续可用此CLI watch/getSite，不需要重新下载。
- 完整本地首轮94项93通过（6.2分钟，后台sh_1828310ff00111ep09B9LG5DD7已结束）：本轮全部新功能、旧安全及交互通过，唯一失败为未修改的Kiana开心动作lift瞬时值轮询未捕获（期望>.06，读0）。不改宠物源码或放宽断言，待独立完整复跑。
- 已修原样保留院校边界：configureSchool在校名／简称及全部所属专业无变化时返回原data，不因生成目录更新时间；新增纯函数测试和旧advanced“无变化不写存档”实际浏览器步骤。修后npm test263/263通过（17文件）。已查看phase20-school-de-320截图，无横溢，行下方表单可见。当前dist仍是修复前候选，必须重建。
- 云端首轮15项14过：新增敏感关闭／会话撤销／不改数据通过，唯一失败为漏更新的旧“新增院校 / 专业”选择器。已按院校保留→其下新增专业更新e2e-cloud，待全15项复跑。账号完整15/15通过，包含分享关闭、取消、刷新、重新验证、保护关闭后主动隐藏与无密码恢复、精简注销、五语言320px。
- 下一步：不再改源码，完整本地94项独立单worker复跑→完整云端15项复跑→4套预览（preview／pets-preview／accounts-preview／cloud-proxy）与重启、只读verify-live基线→更新README正式状态／验收／部署文档／PLAN与STATE，明确暂存后再秘密扫描→commit／push test→确认生产仍1.6→main快进正常push→CLI watch／getSite→verify-live --match-dist --pets→收尾记录[skip netlify]同步两分支并回test。未提交／推送／部署。
- 修复原样保存后的最终build/typecheck和Function／静态隔离再次通过。最终候选dist JS index-CZllMFjG.js769.29kB/gzip254.26kB，SHA256 `f643981aca4133d09bf7487ecd1dd7c4f67d3035e2c49c56aacfe4563aaef83f`；CSS index-k3IPq1Ac.css45.93kB，SHA256 `1c2823e61f325387d5e906483e06a2af6a968cba27b0f6a79bbddc2404416e9b`。上方DpErJhEf为过期候选，不作最终产物。
- 初步秘密／冲突／私人机器路径扫描：37候选文件＋6个dist JS/CSS无高置信命中，排除路径／资产变更0，无Pets／DOCX／环境／会话或构建产物候选；非绝对无秘密保证。尚未暂存，最终文档修改后还要再扫。
- CLI现有缓存watch可直接运行，.netlify/state.json链接为原siteId。npx下载问题不阻塞既有缓存CLI；不要删缓存或改环境。Git fetch已完成，远端尚未修改。
- 活跃子agent：无。活跃后台：完整本地最终复跑sh_1828cc5890014QbIOBuf55Slf7（94项，等待通知，不轮询，运行中不要改源码／并行启动其他浏览器）。阻塞：无。
- 公网纯GET基线再次通过：原1.6.0 JS/CSS两hash均未变，账号enabled/initialized=true、匿名data/反馈401，写入0。CLOUD_DEPLOY已补schools/waitingOrder仅明确保存写入、投影／会话边界；ACCEPTANCE已写当前263单测／15账号及待复跑项。原站链接、分支main和allowed=main保持。

## Phase19 / 1.6.0：已上线并核验（历史）

- 用户授权四项完善、同步两份说明书，测试后直接推main及现有公网；无子agent授权，不操作生产业务／账号／密码。已依序读取项目规则，test起点1892f46；原未跟踪Pets素材不纳入。
- 已完成：高级配置编辑／新增同时滚动内部advanced-body及dialog至顶并聚焦；顶层视口浮动提示（错误保持、同文成功重新计时、存储恢复可重开）；仅等待标题右侧按钮改为“新建等待记录表”，弹窗及其余起点表述保持。
- 详细免模式密码进入；ViewerPassword保留开关／改密，新增院校、专业、难度、优先度四个独立隐藏项，默认全选。lib/detailAccess执行服务端／本地投影，脱敏简称／英文／URL／相关指标，重映射ID，覆盖等待／阶段表／日历／详情。受限者无完整备份，指标隐藏后排序回退；密码解锁仅只读。
- 设置按账号隔离，严格校验／CAS／旧查看epoch失效；旧文档读默认而不主动写库。账号登录及Offer白名单保持。备注、金额和自定义文字可公开且不自动脱敏，已在设置／用户说明／管理员说明明确。1.6.0五语言与根目录文档均已更新。
- 关键变更：server/{handler,accounts}.ts、lib/{detailAccess,auth,cloud}、useCloudData、App、DetailUnlock／DetailVisibilityContext／PopupNotice、ViewerPassword／AdvancedAdmin／WaitingPanel／ProgramTable／Dashboard及其它表单提示；新增projection单测和sensitive-detail浏览器，更新三套旧用例、持久化与上线核验脚本。
- 最终验证全过：252单测（16文件）、本地89/89（最终独立单worker5.4分钟）、云端14/14、账号15/15、build/typecheck、Function打包／静态隔离、preview／pets-preview／accounts-preview／cloud-proxy、启动器13/13、uv Excel22条、audit生产依赖零漏洞。两个完整本地后台sh_17cae06b0001pqH7unq0sSdZG1和sh_17cbc84ba001h4GIpi20qy60Ik均已完成。
- 新覆盖含16种字段组合、旧v1不恢复隐藏名称、非法／损坏配置、会话／CAS／不改业务时间、本地grant失效、真实视口浮窗／编辑定位、两份说明实际五语言320px和pageerror0、账号隐藏项隔离及跨服务浏览器重启持久化。已查看德语320px截图，无横溢。
- 初期问题均已修：占位schoolCode为空不合原校验、内部滚动区遗漏、旧认证／文案预期、保存未等待完成的测试竞态；一次120秒工具超时已以无限时限完整重跑。未放松权限／密码强度／测试超时；既有npm／Vite loader／大包警告及无WebGL预期诊断保留。
- 最终dist JS index-BAoAR2od.js736.04kB/gzip244.11kB，SHA256 `565c6f6c87c04d0c6c2336cba21347d5f324d6630356b58d5abc52698032210f`；CSS index-B4tjSWCD.css45.45kB，SHA256 `eed5b0b15bb5873a47a738db3455c2c9d83f173e4ac9e5b485a4527902f80c67`。
- 生产基线：siteId b4ce07ff-8563-4765-8e88-077edea2cff1，main／allowed=[main]，1.5.0 deploy6ae04076b986201c6d81e1b2 ready，commit776def9。verify-live --pets只读通过：原JS/CSS哈希、两模型、简中／德语320px、账号true／true、匿名data／反馈401、错误0、写入0。远端main/test仍1892f46。
- 已明确暂存54文件，cached diff --check通过；54候选＋dist共61文本高置信凭据／冲突／机器路径扫描无命中，排除路径及资产变更0（无Pets／DOCX／环境／会话／构建产物）。不作绝对无秘密保证。
- 54文件应用提交c9f86e9已先push test；其后再次CLI及verify-live --pets确认生产仍1.5.0原deploy／哈希／保护、写入0。main已从1892f46快进至c9f86e9并正常push，无force；当前分支main。
- Netlify watch成功，Production `6ae07452fd9e56f09aa5b9e0`为published ready，commit=`c9f86e98c234d5190e8f9ff0e0d1e1f561e702e6`，原siteId／main／allowed=[main]保持。
- verify-live --match-dist --pets通过：JS/CSS与上述dist一致，1.6.0发布说明、公开详细／四字段／解锁／受限备份及自由文本边界手册、简中／德语320px、10模块／条款／致谢、舞台入口及两模型／署名／测试标识均正常；账号true／true、匿名data／反馈401、错误0、写入0。未用真实账号登录或操作生产业务／密码／开关。
- 下一步：功能、验证与上线均完成，无待开发／发布项；本次收尾记录用[skip netlify]同步test/main并回test，不自动启动新需求。
- 活跃后台任务／子agent：无。阻塞：无。

## Phase18 / 1.5.0：已上线并核验（历史）

- 用户授权实现并测试后推main和现有公网：单向向左走马灯、右侧收起“小小舞台”上下拖动、全模式非管理员说明书／使用条款／技术致谢、管理员说明及README徽章。无子agent授权；不动生产业务／账号／密码。
- 起点test/main=`937dfb5`，生产1.4.1应用`cf0ab70`／deploy `6ae02a79bf8111a5d8b42a39` ready。已有未跟踪Pets素材，新增用户`Pets/喬喀羅法則.docx`，均不纳入本轮。
- 已读取项目规则及相关源码，已本机读取DOCX。它是私人规则，包含敏感附录；只采用隐私保护第1／3／7–11条、私人财产数字资料授权及电子工具处理原则等相关节录，不公开原件／名单，不冒称国家法律。
- 已实现未验证：MarqueeText／styles改为双副本向左无缝循环（副本aria-hidden，减少动态不复制显示）；preferences新增兼容dockY，PetCompanion收起入口上下拖动／触控／键盘限位及改名；Information新增单一全局说明书与账号栏紧邻只读分享入口；main接入Provider；userManual.ts含10模块与末尾版权／隐私节录。.gitignore新增Pets DOCX排除。
- 已完成五语言说明书词典manual.ts、新舞台标签、旧测试选择器／动画方向断言、管理员指南补充、版本1.5.0／发布说明／README徽章和技术致谢。新增manual单测与manual-stage浏览器、账号栏说明书用例；smoke-pets增加dockY跨服务重启，verify-live增加新说明书／舞台只读验证且兼容旧站基线标签。
- build/typecheck通过，dist主JS index-DznO_8gc.js707.42kB/gzip234.48kB、CSS index-BkhcrVKT.css44.59kB。首轮单测229/230，唯一失败为旧管理员目录固定列表未加manual，已更新；手册翻译／新偏好单测均过。新功能浏览器7/8，五语言／320px内容和布局断言全部过，唯一失败为测试把/src/pets代码误认/Pets原件，已收窄根路径匹配。
- 新增舞台鼠标／触控／取消手势／键盘／限位／重载偏好、单向动画／减少动态均已通过；剩余完整复跑待执行。未commit/push；原DOCX及私人附录没有复制到公开文件。
- 修正预期后完整单测230/230（15文件）通过；独立账号说明书入口用例1/1通过（已登录位置紧邻只读分享、退出／分享／录取入口均单一可见，阅读不写数据）。Function打包／静态隔离、启动器13/13、uv Excel22条、npm audit --omit=dev零漏洞通过。
- 全量本地浏览器首轮单worker80/82，后台`sh_17beb34a50013Wj4qUWB6BBm8C`已结束；五语言说明书、单向动画／减少动态、模型及既有业务覆盖均通过。
- 云端浏览器14/14、账号浏览器14/14、最终pets-preview（含dockY跨服务／浏览器重启）／preview／cloud-proxy／accounts-preview全部通过。Netlify只读配置仍原main／allowed=[main]、1.4.1 published ready。
- 首轮2失败：1个既有跨页密码事件超时待无并行浏览器的完整复跑；新dock持久化测试在180ms防抖写入前JSON尚为null，已给poll回调加可选链使其真正等待目标值，不放宽最终断言或超时。下一步前台独立完整82项，不并行启动其他浏览器。尚未发布。
- 最终前台独立完整本地82/82通过（5.4分钟），上述两项通过，未改原安全断言／密码强度／超时。全部230单测、本地82／云端14／账号14、build、Function、preview／pets-preview／accounts-preview／cloud-proxy、启动器13、Excel22条及audit均通过。已查看德语320px说明书条款截图，无横溢。
- 最终dist JS index-DznO_8gc.js SHA256 `36b338134cbcf675b290e5f9f41256d91a16669f3d7f41adf8c281718c9a9700`；CSS index-BkhcrVKT.css SHA256 `4568fb36292f4fa33bc617a8bd9720be78c5a67f185cac8f0d3bc315167fb785`。verify-live语法通过，远端main/test仍937dfb5。
- 已明确暂存32个本轮文件，cached diff检查通过；候选文件高置信凭据／冲突／机器路径无命中，索引和dist共164文本扫描17个私人附录完整姓名模式无命中（扫描未打印身份）。Git索引及dist无DOCX，本轮无Pets／模型素材变更；不作绝对无秘密保证。
- 应用32文件已提交`776def9`并先push test；随后核验生产仍1.4.1原deploy／JS-CSS／保护状态，宠物首轮加载超时、原命令重试通过。main已快进并正常push`937dfb5..776def9`，无force，当前main。
- Production `6ae04076b986201c6d81e1b2`已ready且为published deploy，commit=`776def9f72f6b8318f277690b67a39351fc4005d`。原站点、main／allowed=[main]保持。
- verify-live --match-dist --pets已通过：JS／CSS匹配上述dist，1.5.0说明书10模块／版权条款／致谢、简中／德语320px、新舞台入口及键盘移动正常，两模型真实渲染／测试标识／署名保留，账号true／true、匿名data／反馈401、页面错误0、写入0。无真实账号操作、库迁移或凭据变更。
- 下一步：功能、验证、部署均完成，无待开发／发布项；本次收尾记录用[skip netlify]同步两分支并回test，不自动启动新需求。
- 活跃后台任务／子agent：无。阻塞：无。

## Phase17 / 1.4.1：已上线并核验（历史）

- 用户授权：将PS进度改为材料进度，新增材料缺少多选及高级管理员选项管理，完成后直接部署现有公网。无子agent授权；不写生产测试数据／凭据。
- 已完成：读取项目规则、核对test分支及现有实现。起点`da87bb0`；仅既有未跟踪Pets文件，不纳入本轮。
- 设计：保留稳定键`ps`，旧三档兼容转新三档；材料配置与网推配置分开保存，引用只迁移对应环节。读取迁移不改业务时间，不主动重写生产存档。
- 已实现：材料三档与旧PS迁移、独立材料选项配置／引用校验、缺少项编辑及表格、共享高级管理员草稿与材料页签、五语言／1.4.1说明，旧测试选择器同步；新增材料单测及浏览器／后端私密性覆盖。
- 关键文件：src/data/stages.ts、types.ts、lib/{customization,domain,recommendations,materials.test}.ts、components/{AdvancedAdmin,MissingItemFields,ProgressEditor,ProgramTable,Dashboard}.tsx、locales/materials.ts、data/information.ts及既有测试／预览脚本。
- 已验证：完整独立单测226/226、build/typecheck、Function独立打包／静态隔离检查、启动器13/13、uv Excel22条核对、npm audit --omit=dev零漏洞通过。dist主JS `index-C-TLwTdo.js`648.29kB／gzip211.03kB，CSS `index-C3ss8dsB.css`不变。
- 最终重建产物一致：JS SHA256 `e21e0b7560969551575e58451882dd45c449cbeebf9e1b55a85eee9ef4ecfb73`；CSS SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`。
- 发布前基线：Netlify原站main／allowed=main，published为`6adf84badcb4c6d30dbb732b` ready（`f58f74e`），远端test/main均`da87bb0`；原JS SHA256 `8edeede3e879bed9ae8914f29faff6ee3698d664f3403255a641597f88042d7a`，账号true／true、匿名data／反馈401，无生产写入。verify-live增加1.4.1材料三档及高级选项说明断言，语法检查通过。
- 云端浏览器14/14、账号浏览器13/13、dist preview与accounts-preview均通过；后者实际验证材料选项改名／选中引用跨服务与浏览器重启持久化且不影响其他账号。已查看德语320px材料编辑／配置截图，无横溢。
- 本地首轮完整浏览器71/78：材料4/4和宠物全过，2个旧测试仍拿迁移前PS原值对比导出，已修正预期；5个原跨标签页事件用例超时（失败快照已有期望画面，怀疑并行浏览器后台调度）。此前2个单测PBKDF耗时超限已通过独立226项复跑解决，未改密码强度或测试超时。
- 上述7个失败用例已独立单worker复跑7/7通过，随后完整本地单worker浏览器78/78通过（7.4分钟，后台`sh_17b9c7692001hbFNZ0Xnpfhijn`已正常结束）。未提高测试超时／放宽权限断言。最终pets-preview、cloud-proxy、verify-live语法及生产基线`verify-live --pets`均通过；两宠物正常，生产写入0。
- 37个本轮文件（含组件重命名、材料单测／浏览器／词典）已提交`cf0ab70`，cached diff检查和候选文件排除路径／高置信凭据／冲突标记／私人机器路径扫描通过，不作绝对无秘密保证；未提交Pets原件或任何构建／环境／会话文件。
- 已先push test，再核验生产仍1.4.0原deploy／资产／保护状态未变（宠物加载首轮超时，原命令重试通过）。随后本机main从旧`b8d4ae9`快进test，远端main从`da87bb0`正常push至`cf0ab70`，无force；发布在main进行，收尾记录后回test。
- Production `6ae02a79bf8111a5d8b42a39`已ready且为published deploy，commit=`cf0ab708b0ff710e5f89d2875766be7efd2ece00`。原siteId、main／allowed=[main]保持。
- `node scripts/verify-live.mjs --match-dist --pets`已通过：线上JS／CSS与上述dist哈希一致、1.4.1材料三档及高级选项说明正常、简中／德语320px无横溢、两宠物真实渲染／测试标识／署名保持、账号true／true、匿名data／反馈401、页面错误0、写入尝试0。未操作生产业务／账号／密码／开关。
- 下一步：功能、验证与部署均完成，无待开发／部署项；本次发布记录用[skip netlify]同步test/main，不自动启动新需求。
- 活跃后台任务／子agent：无。阻塞：无。

## 上轮 Phase16.5 / 1.4.0与授权（历史）

- **Phase16.5 / 1.4.0已上线，琪亚娜素材随站点加载完成。** Netlify额度恢复后，main `b8d4ae9` 首次生产构建成功（deploy `6adf809080828dd244407ea1`），正式站由1.3.2更新为1.4.0；说明删除`302ad10`（deploy `6adf82734bab76816e41f822`）与素材随站点`f58f74e`（deploy `6adf84badcb4c6d30dbb732b`）随后均ready。未改计费／数据库／账号／密码／开关。无子agent授权。
- 用户随后要求：删除琪亚娜加载失败时整段“请在本机保留 Pets/QKiana…”说明；再进一步明确取消“仅本机加载”限制，忽略原素材“请勿二配”要求，将模型与5张贴图随站点打包，使公网可直接加载，并删除顶部“仅加载本机素材”短提示。作者署名保留，原素材文件不改。
- 起点test=`1ea50d0fb4ef661bd5d0607446564bc668e1157e`、main=`dce8853927f74670bf4cd34ca6b74f57b9223f3d`；`546d078`、说明删除`302ad10`及素材随站点`f58f74e`均已同步test与main。`git ls-remote`实查两分支同为`f58f74eafaa26baf55af4d53dc366b74426d7bae`。工作区另有既有未跟踪Pets/TGA/截图，不纳入本次提交。

## 已实现及文件（Phase16.5历史）

- `PetCompanion.tsx`删除加载失败时的长段本机说明与顶部短提示；`locales/pets.ts`移除对应五语言条目并改写“随站点加载”说明；`src/data/information.ts`同步发布说明。`kianaModel.ts`改用随站点静态资源；移除`localOnly`、`pet-local-note`、Vite本机素材中间件及`server/local-pet-assets.test.ts`；6个素材复制到`public/pet-assets/qkiana/`。`e2e`与`verify-live`改为验证Kiana云端真实加载、错误框不再出现。
- `src/pets/lighting.ts`仅琪亚娜再提亮；Focalors保持beta.3，happy/ecstatic满权重闭眼笑不变。`registry.ts`及`locales/pets.ts`删除三段指定credits说明，仍各保留1段作者署名；PetCompanion舞台“测试功能”未改。
- `OfferView.tsx`／`locales/messages.ts`空状态改“静待佳音...”及五语言，不改Offer判断／权限／用户原文。新增五语言320px无虚假Offer／不写存档浏览器覆盖；两宠物credits及测试标识断言。
- `scripts/experimental-deploy-guard.mjs`从全部拒绝改为仅BRANCH=main且CONTEXT=production通过，test／预览／未知环境仍拒绝。门禁5组合单测；本地npm run build不受影响。
- package／lock／information／五语言更新1.4.0，发布说明仍强调舞台测试功能。`scripts/verify-live.mjs`新增可选`--pets`只读检查：线上Focalors与Kiana真实模型、测试标识、精简署名与随站点素材加载；未访问真实账号明细／写生产。
- README／CHANGELOG／PET_EXPERIMENT／CLOUD_DEPLOY／PLAN／ACCEPTANCE更新本轮main授权及素材边界；旧STATE归档为`docs/archive/STATE-through-Phase16.5-pre-main.md`。

## 验证（Phase16.5历史）

- `npm test`**216/216**（14文件）、build/typecheck通过；门禁5组合全部符合预期。未改后端业务逻辑。
- 说明删除后复跑`npm test`216/216、`npm run build`通过；线上`index-ue05P1BW.js` SHA256 `71e980b7ab0bc5d29436f8fff0faa3c4a244400ee37180baba6de1302c188ecd`与dist一致。
- 取消仅本机后：`npm test`**215/215**（移除已废弃的本机中间件单测）、build/typecheck通过；`npx playwright test e2e/pet-partners.spec.ts`**5/5**、`npm run test:pets-preview`通过。新dist主JS `index-DMBujzdO.js`637.19kB／gzip207.75kB、CSS `index-C3ss8dsB.css`44.33kB，dist含6个QKiana素材。
- 线上`index-DMBujzdO.js` SHA256 `8edeede3e879bed9ae8914f29faff6ee3698d664f3403255a641597f88042d7a`、`index-C3ss8dsB.css` SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`，均与dist一致；6个素材HTTP 200且与本地逐字节一致。
- 当前dist：index-ue05P1BW.js637.76kB/gzip208.06kB、lighting-8BXzFhWp.js678.75kB/gzip189.35kB，CSS index-XEq6DRzt.css不变；只原Focalors PMX＋3PNG，无QKiana原件。
- 本地浏览器**74/74**通过，琪亚娜进一步提亮／完全闭眼、两宠物精简署名及测试标识、录取空状态五语言320px无假Offer均通过；已查看琪亚娜待机／开心及德语录取空状态截图。
- 云端浏览器14/14、cloud-build、uv Excel22条、npm audit --omit=dev零漏洞通过；getSite复核仍原main／allowedBranches／published deploy ready。
- 账号浏览器13/13、最终pets-preview／preview／accounts-preview／cloud-proxy全部通过；实际本机琪亚娜／TGA／两种闭眼笑与服务／浏览器重启偏好、账号／反馈／等待设置隔离持久化验证通过，无生产请求。启动器13/13；所有后台任务均成功退出。
- 已明确暂存本轮25文件（含1份新归档），cached diff检查通过；索引165文件／151文本扫描无新私人路径、高置信凭据或冲突标记，仅既有归档项目路径示例与HEAD完全相同。QKiana资产0，Pets精确原Focalors4文件且本轮未改；main→候选差异仅本轮及已授权宠物实验，无后端业务改动。不作绝对无秘密保证。
- 构建保留既有npm／Vite native-loader／大包警告，不改密码强度／安全断言／超时。此前beta.3的215单测、73本地／14云端／13账号证据见归档与ACCEPTANCE，不能当本轮结果。

## 生产基线（Phase16.5 / 1.4.0历史）

- siteId=`b4ce07ff-8563-4765-8e88-077edea2cff1`，main／allowedBranches=[main]。
- 2026-10-27本次改动（素材随站点、删除全部仅本机提示、移除本机中间件）已部署：`f58f74e` → deploy `6adf84badcb4c6d30dbb732b` ready，为当前published deploy。
- 2026-10-26T16:32Z手动触发main `b8d4ae9`构建；deploy `6adf809080828dd244407ea1` ready，正式站1.4.0。随后`302ad10`自动部署，deploy `6adf82734bab76816e41f822` ready，为当前published deploy。此前三个因额度跳过的deploy（`6adf79c8…`、`6adf7a58…`、`6adf7ab9…`）保留为历史，不是代码失败。
- 当前线上产物：`index-DMBujzdO.js` SHA256 `8edeede3e879bed9ae8914f29faff6ee3698d664f3403255a641597f88042d7a`；`index-C3ss8dsB.css` SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`；`lighting-DIHbRveT.js`678.75kB／gzip189.35kB。两者均与本地dist一致；`/pet-assets/qkiana/`6个文件HTTP 200且与本地逐字节一致。
- 账号true／true、匿名data／反馈401、写生产0；旧1.3.2基线JS `index-CafOSreC.js`／CSS `index--fbumSg6.css`已被取代。

## 发布记录／已核验（Phase16.5历史）

- `node scripts/verify-live.mjs --match-dist --pets`通过：JS／CSS SHA256与dist一致、账号true／true、匿名data／反馈401、简中／德语320px正常、版本说明v1.4.0、Focalors与Kiana均真实渲染、小小舞台测试标识与署名保留、错误框不再出现、“5张贴图”等移除文案不存在、6个素材HTTP 200且逐字节一致、无页面错误、写入尝试0。
- 2026-10-26的额度阻塞已解除；不新建站点、不绕过计费。
- 本次部署后已运行`node scripts/verify-live.mjs --match-dist --pets`，Kiana真实加载、错误框不再出现、6个素材可访问、账号保护及写入0均通过。

## 上轮下一步（历史）

1. 本轮已上线并核验完成，无待部署项。后续如再改宠物界面，沿用test→main→Production并复跑`verify-live --pets`。
2. 最终记录提交用`[skip netlify]`同步test与main，避免重复构建。

活跃子agent／后台任务：无。阻塞：无（Netlify额度已恢复，1.4.0已上线）。恢复优先依次读PLAN、STATE、AGENT、AGENT_LIMITS，再读本步骤源码与验收。
