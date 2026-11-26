# 本轮验收与发布

## Phase40 / 2.6.4

- 隔离验收范围：多队列生命周期、长按与无拖动操作、三种视图和独立分支、四种模拟标记及校徽，桌面与 320px、备份兼容、引用校验、并发及只读隐私；等待排序无摇晃、指定文案移除和成功临时提示。生产只匿名核验，不操作真实档案。

- `npm run test:release` 通过：类型与生产构建、46 文件 **391/391** 单测、两个 Function 打包和静态隔离、7 条本地与 3 条隔离账号关键浏览器流程。另实测普通等待拖排不摇晃／键盘保存取消、320px 真触控拖入及无拖动分支操作、五语无整页横溢。桌面和手机截图已核对；旧备份、陌生引用／环、解锁分享、跨账号与冲突不覆盖均有隔离验证。无新增依赖。

## Phase39 / 2.6.3

- 验收范围：多地区并集、与搜索及分页联动；跨地区五校上限、移除和清空、五榜及独立全美榜、并列／区间／NA、320px 表格和键盘操作、五语双手册及不写申请存档。生产仅匿名只读核验。
- 发布门禁的类型／生产构建、45 文件 384 单测、两项 Function 隔离打包、静态隔离和 6 条本地／3 条隔离账号关键浏览器流程全部通过。另实测五语 320px 选校、表格独立滚动、单选资料编辑、关联排名和数据不变。旧弹窗尺寸用例改为动画结束后精确测量；旧等待刷新用例改在页面挂载前固定时钟，原断言均保留并复验通过，未重复构建相同产物。
- 应用 `897d77d10b502a586202066887c04fbbbae9cbf2` 已直接正常推送 `main`；原站生产部署 `6b06a661d5c50ed21bd9bc2c` 于 `2026-11-25T09:12:20.091Z` 发布，production/ready，分支配置未动。
- `node scripts/verify-live.mjs --match-dist` 匿名通过：`index-DROW5tZG.js`、`index-B7WGzXBT.css`、`UniversityKnowledge-BnG1O1ZC.js` 与本地 SHA 一致；账号权限、五语动向、320px 版本及公开手册中的地区筛选和五校对比正确。无生产登录、写请求、第三方请求或页面错误。

## Phase38 / 2.6.2

- 关注桌面标签／下拉筛选（含键盘与日历定位清除）、320px 触控、等待计时／日历提醒、两个面板独立折叠、五语网推与交易货币设置、双手册及历史版本。存档写入只在隔离数据验证。
- 精简门禁已通过：1 次构建／类型检查、45 文件 381 项单测、Function 隔离打包与静态隔离、6 条本地与 3 条隔离账号浏览器。首轮仅既有全量城市测试超 5 秒，减少并发后全套单测按原阈值复验通过；未改测试阈值或重建相同产物。另通过五语管理配置、备注保护及等待刷新定向核验；实看桌面和 320px 截图。
- 应用 `0b1077c4fc95c22f4898a26aa3d4f0e52f37271f` 直接正常推送 `main`，未推 `test`。原站部署 **`6affef1a5323c121579b862a`**，`2026-11-20T06:56:46.868Z` 发布，production/ready；站点及分支设置保持。
- `node scripts/verify-live.mjs --match-dist` 通过：入口 `index-Blgx0MM7.js` 与 `index-B2jy7kS0.css` 和本地逐字节一致；匿名账号权限、五语动向、英语回退、320px 登录／2.6.2 版本／公开手册的新筛选、等待和币种说明均通过。无生产登录、写请求、外站请求或页面错误。

## Phase37 / 2.6.1

- 发布验证采用 `npm run test:release`：构建／类型、单测、Function 隔离打包与 `@release` 浏览器流程。舞台专用浏览器／重启／公网资源探测已退役；其余功能的完整回归和按需验证命令保留。
- 目标覆盖：系统语言及 320px 登录／双手册、动向审核与语言可见性、同浏览器跨账号地图、标签编辑／多选、面试跟进／手动只读刷新／隐私、全推荐信祝贺、结算币种与原付款记录。只在本机隔离数据上验证实际写入。
- `npm run test:release` 已过：类型与构建、45 文件 381 项单测、Function 打包与静态隔离检查、6 个本地与 5 个隔离账号浏览器流程。最终窄屏布局细调完成后再验证两条受影响的 320px 流程，以及构建与 Function 打包，均通过。最终入口 `index-BvYR-Eky.js` 与 `index-H8FLOuOv.css`。
- 应用 `9010783d06490b6ad12cf269f563374b2fad732d` 已正常推送 `main`。原 Netlify 生产部署 **`6affc9658a1258ed3619c08d`** 于 `2026-11-20T04:15:53.427Z` 发布，production/ready，原分支与站点设置保持。
- 公网 `node scripts/verify-live.mjs --match-dist` 通过：入口 JS/CSS 与本地逐字节一致，未授权接口保持保护，五语动向与红点元数据同口径、简繁一致，320px系统语言回退、登录和公开手册与版本正确。无生产登录或测试写入，页面错误和第三方请求为0。

## Phase36 / 2.6.0（完整隔离及最终产物验收通过，待发布）

- 授权范围为九项体验／注册／地图更新及双手册、五语言、README；完整隔离门禁后正常test→main发布原站。未提交、未推送、未部署；原生产账号、密码、申请、隐私选择、计费及用户原件不动，无子agent。上轮独立安全审查报告及无关改动不夹带。
- 已实现：三入口、共享test不绕过原管理密码、直接注册5院校／总15专业、原激活码免费扩容、服务端容量与CAS一致性；等待候选去重、任务栏淡校标；退休舞台与首屏减重；默认地图总览、可选有限动画3D与按国城市；六校补图达221／258、保留37无图文字；备注投影补候选和旧missing、原档不变。
- 定向证据：账号新增10项后端测试含原码并发／超限绕过／体验隐私解锁，账号三浏览器含实际直接注册／扩容与五语320px通过；等待／任务两浏览器通过。地图12单测与后续10浏览器、六新增校标四处展示1浏览器通过。notes／cloud／preparation／branding等23单测最后复跑全部通过；这些存在交集，**不相加冒称完整套件计数**。
- 双手册与元数据：2.6.0／2026-11-16，当前状态accepted，原2.5.1四条历史与其余版本保留。22项文档／翻译单测和8项实际手册／版本浏览器全部通过，覆盖五语言、320px、共享test／5-15／免费／原管理密码、退休历史作者、隐私／存档不变／键盘焦点与无模型请求。原舞台词典中11条历史版本翻译单独保留，不恢复运行时操作。首次失败是漏历史译文、旧215断言及延迟占位dialog被替换前提前读尺寸，逐一修复并重跑，不删除安全或宽度断言。
- 性能为隔离本机、1440×1080、CPU4倍降速。旧首屏JS gzip202653bytes；早期优化版175862bytes（约−13.2%），三次中位首屏887→855ms／知识库2412→2316ms／旗选择2719→2634ms，时延改善小且有波动，不作公网保证。后续地图单次实dist：总览3040ms、可选3D2533ms，总览脚本gzip179261bytes＋190876bytes静态PNG，无首轮Three／全量城市／完整地形；600ms空闲额外绘制0、pageerror0、存档不变。**这是文档最终同步前的中间构建，最终测量仍待**。
- 六图采用准确Khalifa／Wollongong／McMaster／LSHTM／Milan／Rutgers New Brunswick，图案、来源、双作者和SHA保留；奥克兰候选因BY-SA→BY衍生链不明确暂拒。221图总3,804,359bytes，本地静态与定向浏览器通过，尚未生产核验。原25项用户提供素材不改许可声明。
- **完整功能门禁已通过并在任务表／城市优化后整套复验**：44文件371单测，local154／cloud15／accounts29＝198浏览器；typecheck/build、两Function隔离及真实ZIP、preview／stage-removed／accounts跨服务浏览器重启／cloud-proxy、launcher13、uv原Excel22、生产及全依赖audit0、304份运行/静态文本高置信秘密与禁运产物检查、git diff --check通过。19项舞台单测退役/新增21项，故369→371；14项旧舞台浏览器退役/新增13项（含无入口替代及新鲜闭包测试），故199→198，未删除其它安全门禁。真实重启新验证含limited保留、6校拒绝且原档不变、原码UI免费扩容及再次重启不限额/原密码/单次消费；test体验仍需原管理密码。
- **性能调查与最终优化**：中间候选曾测1291／5733／3742ms且地图连续超过原5000ms等待，原失败不抹去、不调超时。随后同机detached旧e8ec942离线构建，按旧→新→新→旧各6冷上下文，旧1227／4895／2771.5ms，新1246.5／5625.5／3778ms；事件到绘制诊断又显示两版均出现约3倍变化，不能只引用早期887ms或挑最好样本宣称全面提速。已实查并隔离开工具时154格任务表的无关重渲染，新增存档／排序／置顶／语言／重载浏览器，连同配置与敏感项17/17通过；该变化后的三次中位1348／4003／3272ms，仍有明显设备负载波动，不作固定时延保证。
- **城市串行等待已定位并修复**：同机旧默认3D6350ms／全计划10027ms，新总览4454ms／全计划7008ms的一对诊断请求，明确新Map脚本完成后还等约2.15秒才请求CN，并非CN下载慢。现在只在点击后的Map模块就绪时预先启动该国家同一pending请求，与组件挂载并行，不增加首屏／全国家／外站请求，不写原偏好。新构建原测量（**5秒未放宽，无Profiler**）成功：总览3878ms、可选3D4072ms、总览脚本gzip179310bytes＋PNG190876bytes；600ms空闲额外0帧、错误0、原档不变。静态221图／258主题／13国／唯一地形SHA通过。该候选主入口581671bytes／gzip160493，加i18n与detailAccess首屏合计626517／gzip176352，较旧约−9.6%／−13.0%。这是本机证据，不保证所有低内存设备或公网都在5秒内。
- **最终accepted产物复验也已通过**：完整371单测／198浏览器／四preview与重启后，只切换验收标记并重建；再过22文档单测、10手册／版本浏览器、preview／stage-removed重启、Function边界、静态／语法／差异检查。最终主入口index-BR50lx8m.js为581672bytes，SHA `577338bfac2b1989536b55404be4a4e1b0d55b6bf6634e07a73801784b4043a0`；29JS/CSS、221PNG、13国及唯一地形符合最终dist。原协议CPU4×三冷上下文中位首屏654／知识库889／旗658ms，单次总览1798／可选3D1731ms、idle0/errors0/原档不变，首屏626518原字节／gzip176352。前面的慢样本和超时仍保留，环境已明显变化，不把这组最快最终值直接与旧历史作提速百分比。应用源码冻结，下一步精确提交和正常发布。
- 只读公网脚本已更新221图／2.6文案／无舞台并通过语法检查，生产尚未执行。发布前仍须精确暂存不夹带原安全审查与素材，核原站基线后正常test→main；发布后只做匿名GET和页面只读检查，不注册／登录真实账号、点击体验或兑换、不写生产测试数据。

## Phase35：联名功能拆分与本站移除（已发布并完成公网只读核验）

- 源码和三原件已完整移至独立本机项目，本站移除入口／路由／Function／测试钩子和包依赖。新项目20单测／8浏览器／1000人32卡两卷／原CSP／重启通过，独立仓库不推送或部署。
- 仅本站移除获发布授权；旧独立Blobs全部记录及密钥保留，不读取真实签名验证。原账号／密码／申请／隐私／计费及五语保持。原站完整回归与移除部署结果见STATE，未到结果不标通过。
- 原站本轮**369单测、199浏览器（15cloud／26accounts／158local）、typecheck/build、两Function隔离、四preview/proxy与服务浏览器重启、launcher13／uv原Excel22／全依赖audit0全部通过**；真实Netlify打包仅剩planner与cpt-refresh两ZIP，无联名或原件。移除专用公网脚本仅匿名GET检查，不读取旧名单或做生产试签。
- 移除应用`e922dbb07820e85467a2324b8c1006c4fd460643`正常test→main，Production `6aef5383303b82711a6836e7` published ready（2026-11-07T16:36:41.987Z）。`/10043`两路径／API／直接Function离线，22代码SHA全匹配、CSP／原账号保护／320无入口／原件404通过，页面错误／CSP／外站请求／生产写入0。旧store与全部记录及密钥保留，未读取真实PDF或名单，原cron保持。

## Phase34 / TEMP-10043（历史发布记录，功能已移出本仓库）

- 当时独立中英双语页面及紫色登录旁入口、绿／蓝签署、私有建议、三种签名、家长豁免、二次确认、重复提醒不拦截、回执撤回、平台admin管理、版本绑定和蓝删绿留已实现。旧目录现已移出，以下旧验证不代表目前本站仍有联名功能或当前生产没有真实记录。
- **387/387单测（43文件）通过**，其中18个模块后端测试覆盖认证加密／权限／版本／重复／删除和并发失败恢复。最后一项先复现再修复在途PDF上传与删除可能留下旧对象的问题，发布现在也持有CAS在途lease并清理失败对象。模块此前**6/6真实浏览器通过**：真实三页正文、匿名管理阻拦、蓝签撤回、家长绿签与真实下载、320鼠标及真实触屏、文字／PNG-JPG、重复保留及admin删PDF蓝清绿留；修后同套及1000人专项复验中。已看窄屏与管理截图、四页原文＋单签样例。
- **1000人真实构建专项通过**：现行生产CSP原样使用，4卷×250人，每卷35页（原3＋附页32）、约10–11MB，单卷本机生成13.7–15.6秒。实际看首两附页及两卷尾页，签名卡无裁切、身份部分遮罩、绿蓝／家长标记与连续编号正常。CSP违规0／页面错误0／外站请求0；服务和浏览器均重启后1000条加密记录保留，读取不改写密文。仅虚构本机数据，不代表生产已有签署者。
- build／typecheck、原两Function及新增临时Function独立隔离通过；**Netlify真实三Function ZIP打包也通过**，临时ZIP约855KB，实际含pngjs／pdf-lib，未含fixture、单测或原PDF-DOCX。launcher13、uv原Excel22、全依赖audit0通过。完整原站**cloud15／accounts26／local158共199浏览器及四preview／proxy／跨重启全过**；最后只改临时后端，原站和最终客户端构建不变。
- **修后最后复验也全部通过**：模块6/6及1000人四卷／原CSP／重启专项成功，387单测／原199＋模块6共205浏览器全部通过；最终ZIP实查855,219bytes／217项含新lease及失败清理、无测试或原文。客户端27个JS/MJS/CSS，主index-CaajFTws.js648,850bytes／SHA `3f9f7b8b100cef79f3b6b91a35573485ff347fd0b8ab3b0974680f77fc008735`。源码冻结。
- 发布前按用户最新授权直接test→main→现有公网；独立密钥与启用配置production，当前套餐不支持粒度scope，使用默认all-scope且不改计费。最终40文件索引及28静态文本高置信秘密／实际密钥与CLI令牌0命中，原件／测试产物及独立安全审查工作未提交，diff通过。原生产baseline保持2.5.1，匿名私有接口401；初稿由既有admin明确上传，不自动种PDF或测试签名，原账号、密码、申请、隐私及计费保持。实际发布与公网结果如下。
- **实际发布完成**：应用`d777e81b6f44e819586ea773f3c254e951c0b885`正常push test，核原生产未变后，通过独立clean main工作树ff-only合并／正常push main。Production `6aee22cfd4643d27371fba35` published ready，publishedAt2026-11-06T18:56:41.303Z，原site／main／allowed=[main]及每日cpt-refresh保持；未重置原账号或业务。
- **公网verify-live完整通过**：全部27 JS/MJS/CSS逐字节SHA匹配最终dist（包含PDF worker），两个页面路径／原CSP／安全头正常，独立enabled=true／publication=null，匿名4个临时管理与原5个私有入口401，三原件公网404。320px声明、原登录旁紫入口和匿名管理拒绝实际可用；页面错误0／写请求0／外站请求0／CSP违规0，已看notice-320.png。没有登录真实账号或试签生产。首次正文仍须admin明确上传，不以“上线”冒称已发布上书正文或已有签署记录。

## Phase33 / 2.5.1（已发布，核心公网核验通过；全量校徽远程核验受限）

- 已完成A0彩票／旧目录兼容、等待四种独立排列、最终大卡最小明文投影及撤销恢复、删除拒信句与新加载提示；两手册／五语／2.5.1同步，无新增依赖或技术栈。用户明确授权提交上线，已发布原站，主资源／界面／账号保护核验通过。
- **369/369完整单测、build／typecheck、两Function独立隔离、launcher13／uv Excel22／生产audit0通过**。22JS/CSS与215PNG静态一致；入口index-CQHRanWX.js647,920bytes／SHA `df7bc1d916bc37bed34f6ce9073e3d55966d73cd27f141e9cadced9ad21f11d1`，CSS index-Db3TMtzn.css81,044bytes／SHA `8d282360bf1a0e911251bfbd4b570543ff0affeb40de4335fa27cfaed1d99cd8`，源码此后冻结。
- 定向phase32＋performance9项，以及phase33四项＋information／manual-stage最终13/13通过。新五语测试已修正日语汉字误判，不改应用或放宽布局／安全／超时；已看de320／1440等待控件和受限详细最终明文大卡／普通行隐藏截图。
- **完整cloud15/15、accounts26/26、local158/158，共199浏览器全部通过**。A0旧目录读取不写／配置取消／实际选择保存刷新／深蓝白字、等待排序并列／Offer优先／隐藏优先度／readonly不写、自定义保留、最终明文大卡与普通行隐藏／撤销恢复、五语两宽与加载失败恢复均已实测。THREE日志为既有WebGL故障恢复测试的预期路径，测试全部通过。
- **accounts-preview、preview、pets-preview、cloud-proxy四套全部通过**，新增等待偏好跨服务／浏览器重启、最终身份最小共享／撤销恢复、duration→custom原顺序／业务时间保留均通过。首轮smoke旧custom断言与新增duration状态冲突，仅补明确切换与完整不改时间检查，原断言未放宽；应用和最终dist未变。
- 最终35候选文本（含5新文件）＋22dist文本高置信凭据／JWT／私钥／冲突／私人路径扫描0命中、排除项0（非绝对保证），diff --check与smoke语法通过，JS／CSS SHA仍精确等于最终build。用户随后明确“请提交上线”，现按新授权test→main发布原站，不做真实数据测试；新增verify-live的2.5.1关键词须含入提交扫描。用户原素材及生产账号／密码／隐私／业务／计费不动，实际部署与公网核验结果待记录。
- **已提交并发布**：索引36文本（含verify-live）＋22dist最终扫描0命中／排除0；应用`838a4cbff56bce04c1ea1a8ca26b2a26befb3136`正常push test、确认旧生产不变后main从b2e7180快进push。Production `6aeb3f5e8b23e4e6baf4f187` published ready，publishedAt `2026-11-04T14:21:39.565Z`，commit／原site／main／allowed=[main]／每日cron正确。首轮公网入口SHA匹配但后续GET超时，原命令复核中；完整核验通过前不标上线验收完成，不改生产业务。
- **最终已核验内容**：独立120秒网络窗口／仅传输错误重试，全部22JS/CSS逐字节SHA匹配dist、国旗／许可／无主动SVG通过；独立公共API校验账号enabled／initialized及匿名data／管理401、公告／动向公开白名单、CPT66数量和时间通过。浏览器确认唯一v2.5.1和四项新文案、中德320px手册／无横溢／无中文漏译，两模型独立120秒真实渲染与展开可见署名／测试标识／HI通过；页面错误0／写请求0，已看公网两截图，未登录真实账号。
- **保留限制**：默认30秒verify-live大地图资源超时；独立120秒完整资源校验在Manchester校徽连续3次连接超时中断，**没有完成全部215校徽公网逐图核验**，不将网络失败冒称通过。全部22代码资源已另有成功结果；本轮校徽图片未改，本地215静态一致及199浏览器全套已过，未发现远程哈希不符。默认脚本超时未改，只增加错误资源名上下文；没有为网络问题重新部署或改生产数据。所有后台结束，无子agent，发布收尾文档以[skip netlify]同步两分支。

## Phase32 / 2.5.0（已发布并核验）

- 实现政策涉及对象、最终决策／唯一最终专业喜庆展示、等待默认主题与拒信保留；两手册／README／五语言／package2.5.0已同步上线。不新增依赖或技术栈，原账号／密码／保护／申请／计费不重置。
- 最终候选已实测：40文件**359/359单测**、build／typecheck、两Function独立构建隔离、215PNG与dist一致、launcher13、uv离线Excel22、生产audit0。最终入口index-DXcDaCie.js656,577bytes／Nodegzip188,410／SHA256 `2d0ae5e7b272b9e1606f0c72aa3c3c147106f216dbd4cf22b3ca2de47e271427`；CSS index-FRFbd3VC.css80,896bytes／SHA `2bd9ce9477aaa49e50e830aa5fbb5973bbf977c03fec3ab16aadcee9eb2352c0`，22个JS／CSS。应用已冻结。
- 定向浏览器已过：最终决策6/6（含真实320px触控取消／重复拾起、鼠标／键盘、两宽五语、红色二次确认／底部撤销／只读隐私／录取大卡、灰／拒信徽）；news账号3/3（单／多校／手填／地区清理／私审与纯文本／五语320px）；两手册和记录9项通过；旧phase15／29／30共14项按新规格复过。已看最终红金总览和烟花／德语两宽决策及320px投稿截图。触控取消的真实异步空ref问题已修并复过；任意private knowledgeId不再进入公开offerSchoolId，只传258已知公共ID，原隐私断言保留。
- **最终完整cloud15/15、accounts26/26、local153/153，共194浏览器全部通过**；旧庆祝位置断言已按用户要求改为“新建等待记录表→最终决策→庆祝”，原无自动播放／随机有限／减少动态／真实进度断言保持，最终全套实际复过。四preview／跨服务浏览器重启全部通过（含最终选择、排序放弃、拒信冻结、撤销与学校政策对象），生产2.4.1只读baseline也通过，原哈希和保护不变。后续最终52文件索引扫描和正常test→main发布已完成，见下方实际证据。
- 两则生产动向仅只读确认准确ID／原版本／全文；纯读取兼容迁移严格匹配两篇旧记录，为美国增加Seattle的usa-universityofwashington、英国设country并产生新派生公开版本，后续显式编辑优先。GET不写库，下次已授权管理CAS写入时规范化落库，不发测试投稿／公告。
- **发布与线上验收已完成**：52文件应用`741b6d9ea3be69558a2c8304f9050f5d5d6208b5`正常先push test，CLI／HTTP确认旧生产不变后main从7f24db7快进push；Production **`6aead3d618e8ceb5b2e89462` published ready**，publishedAt `2026-11-04T06:42:52.124Z`，commit正确，原站／main／allowed=[main]及每日cpt-refresh保持。索引52＋dist23文本高置信扫描0命中、排除0，原Pets／Schools／两原图和产物未提交。
- **`verify-live --match-dist`完整通过**：22JS／CSS与215PNG逐件SHA精确匹配，来源许可／旗／QQ、仅当前2.5通知／历史、中德320px两手册、账号初始化保护／匿名管理401、公告动向公开白名单正常。美国现Seattle院校政策version3、英国国家政策version2，原正文／publishedAt保持；CPT66映射成功时间2026-11-04T00:01:11.185Z，stale=false／refreshFailed=false，未强制调用任务。页面错误0／生产写入0。
- `--pets`原20秒公网冷加载超时如实保留，未改该超时；独立120秒只读检查确认Focalors与琪亚娜均渲染、测试标识／HoYoverse／神帝宇署名和HI可用，错误0／写入0，已看公网德语320px及琪亚娜截图。不将旧超时冒称已通过。最后仅发布文档[skip netlify]同步两分支，功能、验证、发布无剩余待办。

## Phase31 / 2.4.1 共用校徽、知识库放大与地图精细度（已发布并核验）

- 用户提供`Schools/`素材已逐图核验身份；采用25个目标ID（24个新增＋Nottingham替换），覆盖215／258所，43所仍缺图。共用组：Nottingham／Ningbo／Malaysia，CUHK／CUHKSZ，HKUST／HKUST GZ，CityU／CityU DG；素材按用户提供、许可未独立核验记录，不伪造Commons来源。
- 知识库校徽扩大为60×40、独立68px右槽，单行标题不增行不遮字；同一资源用于知识库、地图和等待卡。地图陆地升级为1:50m（1421多边形）、3072×1536纹理和128×96球体；本机静态、无在线地图或申请数据外发。
- 版本2.4.1、双手册、README、发布记录与五语言已同步；完整隔离gates通过后已按test→main发布现有站点，原账号／密码／隐私／业务／计费与用户素材保持。
- 最终候选验证：38文件347/347单测、**本地147／cloud15／accounts26共188/188浏览器**、typecheck／build、两Function隔离、launcher13、uv离线Excel22、生产依赖audit0，以及preview／pets-preview／accounts-preview跨服务和浏览器重启／cloud-proxy全部通过。215PNG与dist一致、21JS／CSS齐全；覆盖全部9校共用组的知识库／等待／地图、真实v2缺徽配色与隐私、五语言320px单行标题／地图，已看截图。原30秒超时／安全断言未放宽；仅修旧异步切语等待、批量布局读取和按两宽度分开五语用例。
- 当前候选入口`index-Db5LjZpL.js`660,600bytes／gzip191,212／SHA256 `100ba95858b87f10616ed8b8cfe78f617ffc300d9c6728dce88eaaa50fb80ba0`；CSS `index-D3y5Vnbw.css`74,934bytes／SHA256 `df78080719ade3e67b41e3aa0268e111137043b4b9cc8256d683fd19126e8b71`。高精地形使SailingGlobe约1.052MB／gzip366KB，另有SailingMap城市数据约1.685MB／gzip646KB；均按需加载，不称轻量或承诺公网毫秒性能。
- **实际发布**：应用`f395355b96bb7d9c11f0afe756f8abad971fb990`先正常push test，旧生产资产／账号保护与原deploy确认不变后，main从1ba8830快进正常push，无force／reset。原站Production **`6ae9e817e3971eaec8366b1d` published ready**，publishedAt `2026-11-03T13:57:00.482Z`，commit正确、main／allowed=[main]与每日cpt-refresh／`0 0 * * *`保持。
- **公网只读核验**：`verify-live --match-dist`完整通过，全21JS／CSS、215PNG逐字节匹配dist；来源／许可、最新2.4.1单条弹窗、历史与两语320px手册、国旗／QQ、匿名账号保护及公告／动向公开字段白名单通过，错误0／写入0。首次TLS断链复核通过；脚本一处旧手册“低透明度”关键字按新版“不遮挡文字或拦截点击”校正，真实16%透明度仍由本地浏览器检查，未修改应用或安全断言。
- `--pets`旧20秒公网冷启动超时仍如实保留；未修改该超时，另用独立120秒只读检查确认Focalors与琪亚娜均真实渲染、测试标识／原作者／HI可用，错误0／写入0。已实际查看公网德语320px与琪亚娜截图，不把旧超时冒称通过。最终收尾仅文档和只读核验脚本，以`[skip netlify]`避免重复生产构建。

## Phase30 / 2.4.0-pre1 逐校配色与启航地图（已发布并核验）

- 已实现258校独立代表色／柔底与“实验”改名、缺徽仍可用、191已审校徽／67缺图、知识库右侧独立校徽、本地启航地图及13出发地／TPE旗／城市本机偏好。代表色有逐校证据，私有非自由参考图片未进入public；258张浅底样张已实际查看，五种左侧文字最小对比度4.5056:1。
- **最终候选验证已通过**：typecheck／build、**345/345单测（37文件）**、本地**143/143**、cloud**15/15**、accounts**26/26**，共**184浏览器**；两Function独立打包、launcher13、uv离线Excel22、生产依赖audit0漏洞、Git diff检查通过。accounts隔离smoke另实测本机city偏好跨服务和持久浏览器重启保留、未进入云档／分享，原有跨重启凭据／敏感设置／材料／Offer冻结／反馈／公告通过。
- 主体功能验证包含真实缺徽NUS保存／取消／刷新、业务时间不改、脱敏ID及无身份色、灰／Offer、五语言320px、知识库行高／不重叠、真实WebGL延展／方向／模式、本机城市记忆、无外站申请请求、减少动态、context loss／重试。实际查看NUS／Imperial卡、手机德语地图／选城／选色截图；发现的横向裁球、碎断国名与色板、来源链接贴合均已按真实布局修复后复跑通过。两手册／版本弹窗相关11/11浏览器通过，完整本地143项包含其最终版本。
- **最终Windows候选dist**：入口JS `index-vhP6F8D6.js`655,077bytes／gzip190,047bytes／SHA256 `210852884dd879b3b3d576aebd844591336d4f0ca2be27fcc556105d158f5ec6`；CSS `index-BywOV4da.css`74,866bytes／gzip16,522／SHA256 `df1bf98929851f4ec5d0435b9dd90ef1bff7c5d26960c1eea97ef87bbf993de9`。地图为按需chunk（SailingMap约1,685KB／gzip646KB、SailingGlobe约113KB／gzip43KB），未进首屏但体积较大，不宣称轻量。check-release240-assets确认191PNG public=dist逐图一致、258主题及三份署名／TPE等资源齐全。
- 新两手册／ROADMAP／2.4.0-pre1候选日志与五语言已同步，package／lock2.4.0-pre1；RELEASE_NOTES保持`testing`。preview／pets／accounts跨重启／cloud-proxy四套预览、两Function独立隔离、launcher13、Excel22、audit0及diff／私有路径扫描均通过。应用提交 **`60c46f9c496f6b376c1f7411eeef7ae14a71c82d`** 正常push test，再main从`a43c0b2`快进push，无force／reset。Netlify Production **`6ae997a4350d9af90342bd99` published ready**，publishedAt `2026-11-03T08:13:46.202Z`，commit正确，原site／main／allowed=[main]保持。
- 发布后`verify-live --match-dist`通过：入口与全部21个JS／CSS本地dist逐字节SHA匹配；191张校徽、258主题来源、三份署名、TPE／ID／IN旗及许可全部匹配；最新2.4.0-pre1自动弹窗／历史记录、13节手册、中文德语320px、账号保护及匿名管理401、公告／news公开字段白名单、CPT66映射均正常，平台确认`cpt-refresh`／`0 0 * * *`保持，页面错误0／写入0。`--pets`的20秒旧超时在当前冷启动公网下不足；保持脚本超时不改，另以120秒只读浏览器实际确认芙卡洛斯与琪亚娜canvas、测试标识、HoYoverse／神帝宇署名、HI按钮及0错误面板均通过，未把超时改成通过。
- 本轮无子agent，不操作生产账号、密码、隐私、申请业务或计费，不在生产发测试数据；发布前后只进行上述授权流程和只读核验。用户要求版本号`v2.4.0-pre1`，正式站已更新至该预发布版本，不冒称稳定版2.4.0。

## Phase29 / 2.3.1 校徽与视觉完善（2026-11-03，已发布并核验）

- 四项功能与两手册／五语／2.3.1完整验收通过并已发布。最终typecheck／build、**331/331单测、本地138/138／cloud15/15／accounts26/26（179浏览器）**、四preview／校徽跨服务及浏览器重启／proxy全通过；两Function独立隔离、launcher13／uv离线Excel22／生产依赖audit0漏洞、脚本语法和diff通过。生产基线、暂存审查与发布后公网只读核验均完成。
- 258校／257唯一QID→186校P154/P94候选→215Commons文件元数据；下载180低分辨率位图、无失败，实际查看8张联系表后剔除4张立面／招牌照片，另预先拒用错校区、体育队、学生报、系统和unofficial替代。现176张PNG、≤192px、共2,951,349bytes，82校未支持；逐图SHA／作者／许可／原文件／商标边界保留，图案未重绘。不是258校全覆盖，不自动为独立校园套母校。
- 静态品牌索引只接受明确knowledgeId或唯一精确名称／alias，隐藏—与歧义不能恢复身份；只选新方案才加载等待图。`university`为严格外观枚举，备份原子校验／服务端不改业务时间／灰与Offer优先均有单测；浏览器已测9选项、缺徽禁用、淡徽在走马灯下方且右置、刷新保留、不改时间、隐藏时不出图／原档保留、图像失败参考不丢、无外站查图。已实际查看校徽卡截图，文字清楚。
- 构建期旗规范LF，不改原SVG／许可，referenceUi验证规范原字节2/2通过；本轮本地dist已精确复现Linux生产，无需2.3.0临时canonical构建绕行。无后台／子agent；原用户素材、密码／账号／业务与计费保持。
- 最终窄屏修正后的build／typecheck通过：JS `index-BkXIrKMM.js`655,088bytes／Nodegzip192,865bytes、SHA256 `f212a38b009ec04261964b49bd0004a263d4d5337f58056eaec50fc66a719fe3`；CSS `index-GbUeJqL5.css`70,380bytes、SHA256 `4fe159a8f490aa5fcf3e8cb1672947b33bec860051188673136ffb259888fb75`。新增索引／文案带来相对2.3.0约12%raw／10%gzip增量，仍比2.3.0拆包前基线约少52%raw／56%gzip，不宣称新的稳定毫秒提速。独立count常量和复用English索引避免重复全量品牌数据，初版724KB已降655KB；176PNG不首屏预取且dist逐图SHA匹配。旧BE_irpYG／DIvlou_S已被替代；最终179浏览器及四preview均已完整通过。
- 大学JSON／CPT映射／原旗／QQ资源及服务端账号认证代码不改。最终索引48文本（含源CSS）＋dist16文本高置信秘密／冲突／私人路径扫描0命中（非绝对无秘密保证）。初次cloud开测前遇Windows5174 EACCES，实查未占用／未保留且随后实际绑定成功；不改配置／断言／系统权限，原配置完整复跑通过。额外普通用户五语320px回归实际发现英文投稿按钮裁切，四条局部CSS修复后3项动向定向及最终全套均通过，已看德语展开截图。
- 发布前及push test后`node scripts/verify-live.mjs --pets`生产2.3.0只读基线均通过：JS JtZlrf37／CSS z4FjNPSw保持既有生产SHA，账号初始化保护／匿名data与反馈401、中文德语320px／当前版本自动弹窗／两模型均正常，页面错误0／生产写入0。Git fetch成功，随后才main快进发布。
- 明确暂存224文件（48文本含CSS、176已审PNG），cached diff --check通过、未暂存追踪diff为空；图片逐图SHA／魔数一致，排除路径0。原Pets／DOCX／root原图、凭据／浏览器资料与构建产物未提交。
- 应用 **`a399e9a3d73ae52571d30fff306358f8b00a7690`** 正常先push test，再main从3912877快进push，无force／reset。Production **`6ae8c6abb87ac50e3bf84983` published ready**，publishedAt `2026-11-02T17:22:10.553Z`（北京时间2026-11-03），原siteId／main／allowed=[main]保持；平台确认`cpt-refresh`／`0 0 * * *`，未强制调用。
- `verify-live --match-dist --pets`完整通过，全部14个JS／CSS另外逐字节SHA复核通过：入口哈希与上方最终dist相同、校徽三样本／逐图署名许可、国旗／MIT／QQ、仅当前2.3.1自动弹窗、历史与13节手册／中文德语320px／原署名、账号初始化及匿名管理401、公告和news公共字段白名单、CPT66显式映射与两模型均正常。已实际看公网德语截图，页面错误0／生产写入0。CPT公开feed仍为内置2026-11-01时间、stale=false／refreshFailed=false，不冒称每日任务已经执行；真实后续成功时间以feed为准。未登录真实账号或改密码／业务／隐私／计费，不发测试公告／投稿。

## Phase28 / 2.3.0 推荐人看板、每日CPT与最新动向（2026-11-02，已发布并核验）

- 功能与两手册／五语言／版本完整验收通过并已发布。推荐人可选pending／emailDate严格兼容、互斥和看板；网申部分填表、星光庆祝与新位置；动向私审／发布白名单／红点与地图预留均已接。
- CPT按用户最新要求**24小时1次**，UTC每日00:00；23小时防重复、48小时过期或失败立即提示，失败保留最后成功记录。只cptmap固定来源、无校网请求、anon配置仅内存；定时Function生产保护、共享锁与CAS、公开GET只读，无业务写入。真实只读采集干跑66映射成功，Princeton suspend。
- **最终328/328单测、本地134/134／cloud15/15／accounts25/25（174浏览器）全部通过**；typecheck／build、planner与每日cpt-refresh独立打包／前后端隔离、四preview／跨服务浏览器重启、launcher13／uv离线Excel22／生产依赖audit0漏洞通过。pending=true与手动邮件日期2026-11-02、受保护分享去除、独立动向发布与公告／回执持久化均已实测。
- 首轮7个失败仅为新状态文字／双栏结构／异步字典或模块加载就绪／服务端CAS耗时的旧测试断言；按真实界面和请求窗口修正后定向与最终全量复跑通过。未加重试、放宽超时或修改授权时长；原权限／隐私／截止／草稿与持久化断言保持。德语320px和知识库滚动／国旗截图已实际检查。
- 性能本机三冷上下文CPU4x基线：初始JS1,370,774／gzip437,471bytes；最终584,667／gzip175,604bytes，约减57%／60%，旗请求26→1、25内联、三轮错误0。早期优化中位曾为882／874／661ms，但最终复测1041／3017／2617ms（首屏／知识库／旗），波动显著，**不能据单轮宣称稳定毫秒提速**；交付只报告可确定的体积／请求下降，保持测试数据与安全要求，不调低断言换速度。
- Windows验收dist：JS `index-DhfhLGep.js` SHA256 `5b49de21b794570310a2fb6893f1fb0f8620a173022a5fc9b85cc4e185f468fd`；CSS `index-z4FjNPSw.css` SHA256 `b8d491be17b67f39d6b1cd382146b4e69ef2a34ee3f6a7dbde30032def4237a2`。源码此后未改。生产2.2.0基线和push test后的`verify-live --pets`均通过，错误0／写入0。
- 应用提交 **`4d4d854eb05871804f670d98cd8dac780378ba65`** 先正常push test，再main从57fa030快进正常push，无force／reset。Production **`6ae89b41c7c4ec4a01ab05ac` published ready**，2026-11-02T14:16:54.913Z发布，原siteId／main／allowed=[main]保持。平台function_schedules明确包含cpt-refresh／`0 0 * * *`；未强制调用，首个每日任务前公开feed仍显示原快照时间，不冒称已执行刷新。
- 首次match-dist发现国旗原SVG在Windows为CRLF、Git／Linux为LF，编译内联后改变院校chunk及循环引用哈希。用**同一提交、不改源码**的Git LF快照独立构建，精确复现线上JS `index-JtZlrf37.js`584,667bytes／SHA256 `d82f896b6ecebe0de855cb7b99f0fd8b22a7d93afe420c239ea1b317718366cd`，CSS上述SHA保持；全部14个JS／CSS逐字节核验通过。只归一构建输入，不模糊比较JS、不覆盖本地Windows验收包或原旗。
- `verify-live --match-dist --pets`在该canonical构建下**完整通过**：原始入口SHA、flags／MIT／QQ、仅当前2.3.0自动弹窗、历史记录／13节手册、中文德语320px与原署名、账号初始化保护／匿名管理401、news及公告公开字段白名单、CPT66显式映射、两模型均正常。首次模型加载超时且单GET出现TLS ECONNRESET，保持原超时后原命令复核成功；补充全chunk并发GET也受TLS重置影响，改逐项只读核验全部通过，未改应用。页面错误0／生产写入0，已查看公网德语截图，未登录真实账号或改密码／业务／隐私／计费，不发测试公告或投稿。
- 明确暂存91个本轮文本文件，cached diff --check通过，索引91＋dist15文本高置信凭据／冲突／私人路径扫描零命中，排除路径0；不是绝对无秘密保证。原素材／DOCX／root原图、凭据／浏览器资料与构建产物均未暂存。

## Phase27 / 2.2.0 轻量引导、等待色彩与反馈充电（2026-11-01，已发布并核验）

- 已实现手机同滚动体／折叠筛选、一分钟指南与注册本人管理员引导、8种浅色与未设／未来强制灰／独立Offer样式、主动有限无声随机庆祝／减少动态、网申蓝线向右条纹且不改实际宽度。
- 反馈四入口含授权QQ两图、永久免费非商用与自愿爱发电捐款、未来规划仅文案；两手册／README／五语言、底部额外链接、版权与模型原署名同步。无新运行时依赖或技术栈。
- CPT仅GET来源社区快照，不浏览院校官网；335初始学校／593线报、66USA显式匹配＋9未覆盖，Princeton4suspend／2normal加权suspend。算法、顶层日期和来源哈希可离线复算；AI文字独立不计票，没有运行时Supabase连接或保存anon配置。
- **最终307/307单测、本地126/126／cloud15/15／accounts20/20（161浏览器）全通过**；typecheck／build／Function隔离、launcher13／Excel22／audit生产0漏洞通过。四套preview／跨服务和浏览器重启全部通过，新lilac颜色经UI保存／分享／跨重启保留且业务时间不改，原费用457CNY／推荐人／准备／账号隔离持续正常。
- 已看德语320px知识库／首登／反馈截图；筛选按钮和反馈tab自然换行，严格文字边距、无横溢。旧固定色／署名位置断言已按本轮调整；两个跨标签页用例改为确认写端提交完成后前台化接收端，再执行原5秒安全断言，不改应用或降低密码／权限要求。最终完整全量均通过，无重试。
- 最终dist：JS `index-BI5fTG0J.js`1,331.17kB/gzip427.32，SHA256 `29b80f07c3dceaead09cc1d7008748674b7c3133aca77e30c0ff14859225f536`；CSS `index-hUQXAP9T.css`65.33kB/gzip14.79，SHA256 `86beb275691924f94e370f3a61e9f1eb0505b33d77b2b61243caa24b9ccba9ae`。之后不改应用源码。
- 发布前及push test后`verify-live --pets`只读基线通过：原2.1.1资产／账号保护／两模型不变，错误0、生产写入0。原siteId／main／allowed=[main]保持。59明确暂存文件cached diff通过，57文本＋dist35文本高置信凭据／冲突／私人路径扫描零命中、排除路径0（不作绝对无秘密保证）；原Pets／DOCX／root两图／产物不提交。
- 应用提交 **`f798ebc92dd7fc10679c90443f297ea678e6d3e0`** 先正常push test，再main从f951314快进正常push，无force／重置。Netlify **Production `6ae712f689fa9d7202d7f8c3` published ready**，commit正确，原站与main发布限制保持。
- `node scripts/verify-live.mjs --match-dist --pets`完整通过：线上JS／CSS原始SHA与上述dist一致，QQ两图逐字节匹配、国旗／MIT许可、2.2说明／13节手册与原署名／额外链接、中德320px、账号true／true、匿名data／反馈／公告管理401、公告公开字段白名单和两模型均正常。已查看公网德语320截图，错误0／生产写入0，没有真实账号登录或生产业务／密码／开关／公告操作。
- 应用与公网核验均完成，发布记录用`[skip netlify]`同步main／test，避免重复生产构建。

## Phase26 / 2.1.1 关联排名与海外校区（2026-10-31，已发布并核验）

- 258唯一院校ID：原248＋Chula及9海外校区，257唯一QID＋Birmingham Dubai官方校区来源单独审核；不借用母校QID。11合办及9新校区分别展示五榜关联参考，Xiamen／Technion／Kean为只读参考对象，不进入可选父校目录。
- 新QAT其它区／QAR／qa本地旗、校区默认计划币种与配置遮罩安全已接；CPT只依DOCX离线解析，文档335行分组严格核验，只导出现有66USA，9未覆盖；文档排名未读取用于排名库，原DOCX不提交。
- 五语言320pxQatar／DOCX显示、无外部请求／原文件请求、关联与本校分离、配置取消及草稿保持已测，德语320px截图已人工查看。旧目的地／币种数及THA空态断言已按新增QAT／QAR／Chula更新，原安全断言保留，最终完整验收通过见下方。
- 最终 **300单测、本地122／cloud15／accounts19（156浏览器）全部通过**，build／typecheck／Function隔离、launcher13、Excel22、audit生产依赖0漏洞通过；四套preview／跨服务浏览器重启通过。新版两手册／五语言／原隐私／旧备份／CAS覆盖保留。
- 最终dist：JS `index-CJeXv2SK.js`1,221.81kB/gzip384.93，SHA256 `296F18DD7F672188060550D607CE88E4BEB29756E16E7BF1614F3923201ED7C0`；CSS `index-BktHte5A.css`61.73kB/gzip13.93，SHA256 `67643A7CF054AD9C577BDB8E4920F2EF1F2EF818078421C5AC4EF30F93D99B69`。
- 发布前旧生产2.1.0基线`verify-live --pets`通过（模型首次公网超时，未改超时的原命令重试通过）。52个明确暂存文件cached diff通过；索引52＋dist35文本高置信凭据／冲突／私人绝对路径／排除产物扫描零命中（非绝对无秘密保证），原Pets／cpt1031.docx／构建与会话均未提交。
- 应用 **`d8e6f2a0413a1f21446341018b51f63f3af0b63a`** 先正常push test，再确认旧生产未变后main快进push；Netlify **Production `6ae5f1c1c9f37ef54d1d2f19` published ready**，commit正确，原siteId／main／allowed=[main]保持，无force或重置。
- `node scripts/verify-live.mjs --match-dist --pets`完整通过：线上JS／CSS原始SHA匹配上述dist；qa等国旗与MIT许可、2.1.1说明／手册的258／QAT-QAR／DOCX、简中／德语320px、公告公共白名单／匿名管理401及两模型／原署名／测试标识均正常；公开版本条目不含内部协助变化。已看公网德语320px截图。
- 页面错误0／生产写入0，没有登录真实账号或读写其业务／密码／开关／公告；账号enabled／initialized保持true。发布记录仅文档以`[skip netlify]`同步main／test，不再修改应用或重复部署。

## Phase25 / 2.1.0 推荐人、材料费用与院校体验（2026-10-31，已发布并核验）

- 13项已实现；297单测通过（含新schema／费用汇总／隐私／身份与账号原子校验），14项定向浏览器通过：旧成绩3、新旧院校11；真实触控NUS、真实可拖原生滚动条、固定窗口／热门／无EU、点外部保草稿、推荐人／多费用／英文显示、248库／CPT范围／伙伴及独立NYUADCS214均验证。
- CPT只保存公开快照事实，335来源行显式匹配66USA，9未覆盖不作normal；哈佛GSAS二手暂停范围保留。国榜补石溪=59与六校较后名次，11合办外方及相关系统／校区不替代本校排名。全部四榜／全美门槛源行仍恰好覆盖一次。
- 已查看知识库真实拖动到列表底部、320px NUS自动填入截图。测试单独取消Playwright headless默认隐藏滚动条参数，以实测原生thumb而非选中文字；不是用假滚动条模拟。
- **最终297/297单测、本地118/118／云端15/15／账号19/19（共152浏览器）全部通过**，typecheck／build／Function隔离、launcher13、Excel22、audit生产依赖零漏洞通过。真实多语言遗漏已修（新子组件各自Localized）；德语材料费内部裁切已修minmax列和手机金额单列，强化为全部控件边界检查，不只检查外层无横溢。
- 四套preview／重启全部通过；原282＋25USD×7已付材料费=457CNY，999CNY未付计划排除，推荐人沟通true/提交false跨服务／浏览器重启保留，分享移除、账号隔离不变。生产只读基线`verify-live --pets`通过，旧部署／资产与账号保护保持，错误0、写入0。
- 最终dist：JS `index-BA22FNfG.js` 1,192.93kB/gzip379.50，SHA256 `6CF9F0BFF5409072E46CE18BFAFDA32FB59838766B69938FDC9E034FE9CB4BD6`；CSS `index-BktHte5A.css` 61.73kB/gzip13.93，SHA256 `67643A7CF054AD9C577BDB8E4920F2EF1F2EF818078421C5AC4EF30F93D99B69`。
- 68文件明确暂存、cached diff与高置信凭据／冲突／私人路径／排除项扫描通过；原Pets与用户bug.png未提交。应用`07d61df6aadd84684f0222788820c22247d4136e`先push test，再确认旧生产未变，main正常快进并push，无force／重置。
- Production **`6ae5cfa9b77db1ed705c01ec`已published ready**，commit为上述应用提交，原siteId／main／allowed=[main]保持。`verify-live --match-dist --pets`通过：线上JS/CSS原始SHA与最终dist一致，SVG／MIT许可、2.1说明、两手册与简中／德语320px、账号true／true及匿名管理401、公告公共白名单和两模型正常；页面错误0、生产写入0，无真实账号登录／业务／密码／开关／公告操作。
- 首次SVG哈希核验仅遇Windows本地CRLF和Netlify LF差异；独立检查三旗线上与Git HEAD原始字节完全一致。开发核验脚本现仅规范CRLF为LF后比SHA，保留主动内容／外部引用拦截，不改其它空白或标记，不因此重发应用。

## Phase24 / 2.0.0-pre1 目的地币种、院校资料与知识库（2026-10-31，已发布）

- 四项功能已接入：19币种（新增CAD／MYR／RUB／THB／NZD／CHF／SEK／AED／DKK）；25目的地及本地SVG国旗／EU旗；院校英文名／其它名称／国家；新增专业按目的地预选计划币种并可手动覆盖；删除额外高级管理员模式，直达配置并在右侧增加247所院校知识库与候选填充。
- 数据快照：QS2027／THE2027／U.S. News全球2026–2027／ARWU2026前200并集、全美2027前50（含并列51校）、HKBU／澳门两校及11所指定大陆独立法人中外合办，共247唯一身份。CSRankings官网默认2016–2026、All Areas／World。来源行覆盖恰好一次：QS164、THE173、ARWU153、U.S. News全球160、全美51。
- 身份审阅已显式纠正同名误匹配：Université Paris Cité、UCL、Indiana University Bloomington、NYU、UCSD、Rutgers New Brunswick，并区分University of Massachusetts系统与Amherst、Minnesota系统与Twin Cities。五语言／英文／原名／简称已补齐；无公认字母缩写者采用校方品牌短名。数据、来源限制与许可见`docs/UNIVERSITY_DATA.md`。
- 最终完整本地浏览器 **111/111通过**（最终源码，10.7分钟）；290/290单测、typecheck、build、云端15/15、账号19/19全部通过。真实库覆盖逐来源原ID／rank、247、NA、指定顺序、五语言320px、候选填充／取消不写档、知识库只读及无外部请求。
- 首轮发现的旧“十币种”断言已随需求改为19；320px实测发现德语知识库分页横向溢出，已让分页可换行并居中（未隐藏文字或缩字号），五语言dialog内部280=280后phase24 5/5通过。
- production preview、pets-preview、accounts-preview、cloud-proxy全部通过；preview实际浏览247库／HKU，账号隔离服务与浏览器重启保留凭据／隐私／进度／公告，cloud-proxy正确转发同源及降权会话。Function独立构建／静态隔离、launcher13/13、Excel22、audit生产依赖0漏洞通过。
- 最终候选dist：JS index-CkKLFMnr.js1,120.96kB／gzip360.68kB，SHA256 `705861A871AD1B686253756AC6C379254D382DB4D6B0DCCD683EBBAF9011CE86`；CSS index-DUzYAEww.css59.10kB／gzip13.36kB，SHA256 `5013475591226417861420C05F17FD19D7F322C6A0870603D9817B591FB5B501`。不得再改应用源码，否则需重建并重验。
- 应用`0a154e2`已先正常push test，生产基线确认仍1.10.0（deploy `6ae453b299579eee242c6262`／commit `552046a`）后，main快进并正常push，无force。Production `6ae5b25dd0733085c00bc7d5`已published ready，commit=`0a154e2f203ec15eec38ffca5ec535298e97a781`，原siteId／main／allowed=[main]保持。
- `verify-live --match-dist --pets`通过：线上JS／CSS SHA256与最终dist完全一致；`/flags/hk.svg`、`cn.svg`、`eu.svg`与MIT许可匹配且无主动内容；2.0说明／19币种／247知识库文案、简中／德语320px手册、公告公开白名单与匿名管理401、两模型及账号保护正常，页面错误0、生产写入0。没有真实账号登录，没有修改生产业务、密码、开关或发测试公告。
- 应用与公网发布完成；发布记录提交`a3ae00e`以[skip netlify]同步main／test，Production保持`6ae5b25` ready，未触发替换部署。原Pets未跟踪素材保持不动，无待开发项。

## Phase23.1 / 1.10.1 成绩展示与百分位（2026-10-31，已纳入2.0.0-pre1）

- 三项完善已实现：删除两句申请后说明；GMAT旧／现行总分与单科百分位、GRE非官方V+Q参考百分位；准备区各场成绩／TDN／百分位直接展示。百分位可选0–100%且最多两位小数，按报告手填，不推算排名；隐藏沿用preparation边界投影，无隐私策略或密码重置。
- 版本／lock、五语言、两本说明书共享指南及考试来源已同步；无新增依赖或素材。新增备份边界／成绩摘要单测和3项浏览器测试，服务端／账号隐私用例包含百分位。
- 最终278/278单测、build/typecheck、本地106/106／云端15/15／账号19/19（140浏览器）、Function独立构建／静态隔离、launcher13、uv离线Excel22、audit生产依赖零漏洞均通过。覆盖GMAT旧／新版各科及总分百分位／GRE非官方参考、越界原子拒绝、取消／刷新、只读／解锁／再次隐藏、隐私项独立配置与五语言320px。两本手册和新版本说明翻译回归通过。
- accounts-preview／preview／pets-preview／cloud-proxy全部通过；隔离实测GMAT705、总分99.87%／DI98.76%跨服务和浏览器重启持久化、摘要显示、分享不返准备数据和另一账号隔离。已查看德语320px编辑截图，无横溢。
- 首轮单测旧永久证书用例错误使用DALF／DELE C2不存在的listening，改合法分项；新浏览器用例读首次保存前空存档未处理null，已修测试。未放宽原永久有效／越界拒绝／不写入或安全断言，最终全套均通过。
- 最终JS index-D3CPmE6S.js935.95kB（SHA256 `957f0b56088e34509e3b072f25274f20d5549958e6b85315c6968ed3cd5e5ac0`），CSS index-7qCDGiwZ.css55.79kB（SHA256 `56e28475031e62b3d181eacd85d0d753681e23b2093f5a0972e1fd92bbe4d935`）。git diff --check通过，原Pets未动；线上核验脚本仅同步并过语法检查，本轮未执行生产验证或部署。
- 本轮未授权提交／推送／生产部署，正式网站仍按下方1.10.0已上线记录。未操作生产账号、业务、密码、开关或公告；无子agent。

## Phase23 / 1.10.0 前期材料、成绩与隐私（2026-10-30，已上线并核验）

- 八项功能及两本手册／五语言已接入，无新依赖或素材；官方考试来源见docs/EXAM_RULES.md。旧D迁移、十币种、已缴费安全推进、可选准备schema与有效期、七项隐私升级／旧查看grant失效、面板折叠、移动入口和说明书引文／作者位置均有实现。
- 完整276/276单测（21文件）、build/typecheck、局部15/15浏览器通过。新场景覆盖3场多考试、版本分项、取消与刷新、只读／保护、联动、10币种及D1–D3、折叠／减少动态、五语言320px与两本手册；服务端覆盖旧策略无回写、旧查看权限失效／管理保持、原备注保留和账号隔离。
- 测试精简：32个独立隐私组合case合为一个128组合矩阵，保留全部字段断言；复用既有服务端与重启脚本加入准备保护，而非新增重复流程。公网验证脚本清除旧版本专属分支，保留基线、当前版本、账号／公告／模型与生产禁写检查。原始Excel和用户素材／必要归档不删。
- 最终276/276单测、本地103/103（10.5分钟）／云端15/15／账号19/19（137浏览器）、build/typecheck、Function静态隔离、全部四套预览／重启、launcher13／Excel22／audit生产零漏洞全过。初轮本地101/103：新专业旧D引用、重复“材料进度”词典覆盖旧译名已修；账号18/19的旧匿名备注可见预期改为页面／API均隐藏并保留解锁原文断言。原安全断言和超时未降低。
- 实测准备护照原备注及IELTS7.5跨服务／浏览器重启持久化，分享不返准备与受保护备注、另一账号无该准备；原费用282CNY、等待、配置、公告及账号安全继续通过。最终JS index-B-Rhw_zM.js927.07kB/gzip310.78，SHA256 `430e6c5c0f7859b3270a6e2585d03eb6463ce1ebeb539303734bbc6a05f1fe0d`；CSS index-CnmIY3dh.css55.49kB，SHA256 `7bd1f4b3eb1edef4fb6ab5fda00c482a56c89d35ea69c8d999a8c784b7dcc09d`。
- verify-live --pets发布前基线通过：生产仍1.9.0原JS/CSS哈希与账号保护／两模型正常，中德320px错误0、生产写入0。待明确暂存扫描及test→main→原站发布；未使用真实账号或修改生产业务、密码、开关、公告。
- 已明确暂存53文件，cached diff检查与索引53／dist6文本高置信凭据／冲突／私人路径扫描无命中、排除路径0，无Pets／DOCX／环境秘密／会话／构建产物（非绝对无秘密保证）。应用`552046a`先正常push test，再CLI与只读核验生产1.9未变，main从1166f90快进并正常push，无force。
- Production `6ae453b299579eee242c6262`已published ready，commit=`552046a8c0509f7c3b32a843075f88036b496aa2`；原siteId／main／allowed=[main]保持。verify-live --match-dist --pets通过线上JS/CSS与上述最终hash匹配、1.10新手册／有效期／隐私／引文／作者仅条款后、中德320px、两模型及原署名／测试标识、账号保护、公告公开白名单和匿名管理401；错误0、生产写入0。没有真实账号／业务／密码／开关或测试公告操作。以上成功结果覆盖前述待发布记录。

## Phase22 / 1.9.0 费用隐私与手机工作台（2026-10-30，已上线并核验）

- 用户确认费用按现有计划日期统计，实际金额沿用原币种与手动汇率；不新增实际付款日期或人民币账单字段，不猜历史日期／金额。
- 已实现六项要求：人民币费用汇总／日期明细、费用边界隐私、Offer暖色与跟手让位、网申状态兼容迁移、手机等待／专业详情与实时进度、组合筛选、全模式作者。两本手册与五语言／README／版本1.9.0已更新，无新增依赖。
- 最终297/297单测（19文件）、完整本地100/100（最终10.7分钟）／云端15/15／账号19/19（共134浏览器）、build/typecheck、Function打包／静态隔离、launcher13/13、uv Excel22条与audit生产依赖零漏洞均通过。覆盖真实触控取消／再次拾起、浮层位于原生Modal内、减少动态、费用NULL投影与拒绝导入、会话保护撤销／再验证、日期统计与未设日期、筛选不改全量费用和存档、五语言320px。
- 初轮局部30项23过：已修押金独立翻译、旧单字段用例主动取消新增money项、说明书完整开关名；触控取消后等待归位过渡并核验新指针，应用同时忽略旧pointerId的cancel／lost事件。没有降低安全／密码断言或提高超时。已查看中德320px截图，中文筛选纵排，长名称只作两行视觉限制、原文与详情保留。
- 完整本地初轮93/100：手机旧table断言改紧凑卡片、5个跨页用例原样复跑和最终全量均过；宠物短周期跳跃默认1秒退避取样与落地周期混叠，改50ms采样，阈值与5000ms超时不变，不改宠物源码。云端手机初始化与代理脚本旧预期按新卡片／五敏感项更新。没有降低密码强度、权限或超时断言。
- 最终accounts-preview／preview／pets-preview／cloud-proxy全部通过。实测报名费100CNY＋押金200HKD×0.91＝282CNY及已选隐私设置跨服务／浏览器重启持久化、分享金额为null；原凭据、等待冻结、配置／反馈／注销、公告已读与再提醒继续保持。
- 最终JS index-C_JppVOW.js 857.60kB/gzip284.36kB，SHA256 `a6f2445369a89bfd172aa26490216541f56f69875a5c88bb15a459a5f6c29949`；CSS index-DDxSThsv.css 51.86kB，SHA256 `3fcced417f104cdfdd62e3a2c02b5da93a7b35ed7c368bd4557f6e9e388ce3f0`。最终修正手册旧金额泛称与确认弹窗五项后已重建并完整复跑。既有npm／Vite大包警告与无WebGL降级测试预期诊断保留。
- 发布前生产只读基线verify-live --pets通过：1.8.0／5fd9327／6ae36f348b6ff4321801eece ready，原siteId/main/allowed保持，资产哈希与账号保护／两模型正常，页面错误0、写入0。
- 已明确暂存48文件并通过cached diff检查；索引48／dist6文本高置信凭据、冲突标记与私人路径扫描无命中，排除路径及素材改动0，不含原Pets／DOCX／环境秘密／会话／构建产物（不作绝对无秘密保证）。应用`d2abc0b`先正常push test，再CLI与GET核验生产1.8未变，之后main从d7f227e快进并正常push，无force。
- Production `6ae41b054341c646ab76cab0`已published ready，commit=`d2abc0bcdce3a02d65df553c4693de8926720555`，原siteId／main／production／allowed保持。`verify-live --match-dist --pets`已通过：JS/CSS匹配上方最终哈希、1.9发布说明／费用隐私与计划日期手册、作者CarlosJoe、中德320px、两模型／原署名／测试标识、账号保护与公告公共字段／匿名管理401，页面错误0、生产写入0。没有真实账号登录、申请数据／密码／开关操作或测试公告。
- 上线核验脚本作者取文由innerText改textContent，避免flex换行影响精确字串比对；不改网页或放宽内容断言。一次Focalors公网加载20秒超时原命令重试通过，未增加超时、关闭TLS验证或修改模型。7份发布记录／核验脚本以[skip netlify]同步收尾，不重复构建。

## Phase21 / 1.8.0 等待动效与全站公告（2026-10-30，已上线并核验）

- 已实现等待编辑轻摆／按住放大深色／红色删除，尊重减少动态；公告独立存储、平台管理授权、严格公共投影、CAS发送／再提醒／确认删除，以及各云端页面轮询／身份已读与编辑延后。
- 最终274/274单测（18文件）、build/typecheck、Function独立打包／静态隔离、launcher13/13、uv Excel22条与audit生产依赖零漏洞全部通过。覆盖真实触控排序／取消、减少动态静态强调、公告登录／账号／分享接收、编辑草稿不打断、重复提醒与删除、不改业务与密码。
- 早期测试问题：持续动效使自动化稳定性等待无终点，改为DOM主动滚入视口再用真实鼠标／触控，动效断言不放宽；拖动捕获移到不换位的grid，避免移动卡片导致丢失捕获。公告错误提示已调整到弹窗内部，避免模态inert导致关闭不可操作。后续待完整复跑。
- 完整本地95/95（最终独立单worker8.6分钟，上一轮亦95/95）、云端15/15、账号18/18全部通过；preview／pets-preview／accounts-preview／cloud-proxy均通过。公告发送／删除与提醒跨服务持久化，独立持久浏览器已读跨重启保留、再次提醒重新弹出；跨身份与同身份标签页隔离／同步、30秒轮询断网恢复、纯离线不请求API均有实测。
- 最终dist：JS index-lQyQ8ZWS.js809.10kB/gzip267.38kB，SHA256 `3a19b7bc4bdbb74051974c5c7d2d770174f16b7dcb1f4613162e254fbbc7bb70`；CSS index-Byc5qegb.css47.66kB，SHA256 `15259f67476c25032bca9ab369b5ebdbf31129652e64e3791effd01765d7a591`。两本说明书、README、五语言和版本已同步，无新增依赖或素材变更；既有npm／Vite loader／大包警告和无WebGL降级测试预期诊断保留。
- 最后补齐公告“正在处理…”瞬态文案翻译并新增单测后，274单测、build、95本地／15云端／18账号及全部预览均通过，不修改源码后才完成最终回归。已查看等待按住及德语320px公告截图。
- 发布前verify-live --pets通过：正式1.7.0原JS/CSS hash、账号true/true、匿名data／反馈401、两模型／署名／测试标识及中德320px正常，页面错误0、生产写入0。第一次GET TLS连接ECONNRESET，原命令重试通过，未关闭TLS验证或放宽断言。没有真实账号、业务、密码或生产公告操作测试。
- 明确暂存32文件，cached diff检查及索引32／dist6文本高置信凭据、冲突、私人路径扫描无命中，排除路径与素材变更0（不作绝对无秘密保证）。应用`5fd9327`先正常push test，再CLI与verify-live --pets确认1.7.0生产基线未变，随后main从64b75ac快进并正常push，无force。
- Production `6ae36f348b6ff4321801eece`已published ready，commit=`5fd9327d17eedb9eba701db12fa14c426a6f91ec`；原siteId、main／allowed=[main]保持。`verify-live --match-dist --pets`通过：JS/CSS匹配上方hash、1.8.0新说明／两本手册的公开部分／中德320px／两模型和署名正常，公告GET公共字段白名单通过且匿名管理401；账号enabled／initialized=true、匿名data／反馈401、页面错误0、生产写入0。没有发送真实公告、登录真实账号或修改申请数据／密码／开关。

## Phase20 / 1.7.0 配置、只读隐私与等待排序（2026-10-28，已上线）

- 六项功能与两份说明书、README已完成完整验证并上线。本轮不添加依赖，原生Pointer Events复用现有技术栈。
- 新增院校集中编辑／空目录／分组编号、等待顺序校验／脱敏／不改时间／删除计时、服务端conceal投影与分享隔离测试；旧流程测试按新交互更新。
- 最终本地94/94（独立单worker6分钟）、云端15/15、账号15/15、preview／pets-preview／accounts-preview／cloud-proxy全部通过；跨服务／浏览器重启验证院校改名统一同步、等待排序、敏感字段设置及账号隔离持久化。
- 已通过263/263单测（17文件）、账号15/15、build/typecheck、Function打包／静态隔离、launcher13/13、Excel22条与生产依赖audit零漏洞。原样保留院校不会生成目录／更新时间；新配置／触控与取消／四字段关闭后再解锁、全部手册段落翻译已覆盖。
- 首轮完整本地93/94，新增与业务权限全部过，未修改的Kiana开心瞬时lift断言未捕获；待不放宽断言的完整复跑。云端首轮14/15，唯一旧新增院校专业入口选择器已更新，待完整复跑。运行中编辑源码曾导致一次Vite热重载启动失败，已以不改源码的独立完整验证替代。
- 最终候选JS index-CZllMFjG.js769.29kB/gzip254.26kB，SHA256 `f643981aca4133d09bf7487ecd1dd7c4f67d3035e2c49c56aacfe4563aaef83f`；CSS index-k3IPq1Ac.css45.93kB，SHA256 `1c2823e61f325387d5e906483e06a2af6a968cba27b0f6a79bbddc2404416e9b`。保留既有npm／Vite loader／大包警告；无修改模型或素材。
- 上述早期失败均已修复／完整复跑通过，没有改宠物逻辑、降低密码强度、放宽权限断言或增加测试超时。已查看德语320px院校行下表单截图，无横溢。
- 发布前verify-live --pets通过：生产仍1.6.0原JS/CSS hash，两模型正常，账号enabled/initialized=true、匿名data/反馈401、页面错误0、写入尝试0。第一次模型网络加载超时原命令重试通过；未操作真实账号、生产业务／密码／开关，无子agent。
- 已明确暂存38文件，cached diff检查及索引38／dist6文本高置信凭据、冲突、私人机器路径扫描通过，无Pets／DOCX／环境／会话／构建产物或素材变更；不作绝对无秘密保证。应用`1cbf09f`先正常push test，CLI与只读核验生产基线未变，再main快进正常push，无force。
- Production `6ae1f1b8a7e8d5830ea7fd7e`已published ready，commit=`1cbf09fcb078c58d0aebf2b4e6a55777f1769cb3`；原siteId、main／allowed=main保持。`verify-live --match-dist --pets`通过：JS/CSS匹配上方hash，1.7.0新发布说明、关闭敏感／当前标签页边界／等待项目顺序／精简注销及受限备份说明、简中／德语320px、10模块／条款／致谢、舞台入口和两模型／署名／测试标识正常，账号true/true、匿名data/反馈401、页面错误0、写入尝试0。无真实账号登录、业务写入或凭据／开关修改。

## Phase19 / 1.6.0 公开详细模式与敏感信息（2026-10-27，已上线）

- 已实现四项要求：高级院校／专业编辑及新增立即滚动内外容器至顶部并聚焦；视口固定顶层提示弹窗；仅等待标题右侧按钮改名；详细模式免密进入，独立院校／专业／难度／优先度隐藏及查看密码解锁，原保护开关与改密保留。
- 服务端投影及本地展示边界覆盖等待／阶段表／日历／详情、简称／英文／URL／指标目录与排序；ID引用重映射，受限者无完整备份。账号隔离及Offer安全投影保持；自由文本／备注／金额可读的边界已在设置与两份说明中明确。
- 已通过：252/252单测（16文件，含16种隐藏组合、旧库不改写、损坏配置关闭读取、本地grant失效、CAS／角色会话）、build/typecheck、启动器13/13、Excel22条及npm audit生产依赖零漏洞。当前dist JS index-BAoAR2od.js736.04kB/gzip244.11kB，SHA256 `565c6f6c87c04d0c6c2336cba21347d5f324d6630356b58d5abc52698032210f`；CSS index-B4tjSWCD.css45.45kB，SHA256 `eed5b0b15bb5873a47a738db3455c2c9d83f173e4ac9e5b485a4527902f80c67`。
- 局部浏览器9/11通过，两个新定位问题已修：内部滚动区此前未归零、320px测试鼠标点击被固定列挡住（测试改真实键盘Enter，不强制点击）。四字段分别隐藏／密码／刷新／只读／不改存档、五语言设置320px和access4项已过。
- 最终完整本地89/89通过（独立单worker5.4分钟），云端14/14、账号15/15通过。包含策略变化排序回退、同文提示重启计时、本地关闭保护也校验配置及两份说明书实际翻译／pageerror0；preview／pets-preview／accounts-preview／cloud-proxy和最终Function打包均过，四选项跨服务浏览器重启持久化及账号隔离通过。
- 初次本地完整运行被工具120秒超时中止，改无限时限后通过；旧德语解锁入口、云端未设置密码文案、账号新注册原401预期及新用例未等保存即刷新竞态均已修。没有放松权限断言、密码强度或测试超时。
- 已明确暂存54文件并检查cached diff；54候选＋dist61文本高置信凭据／冲突／机器路径扫描无命中，排除路径／资产改动0，无Pets／DOCX／环境／会话或构建产物。没有绝对无秘密保证。
- 应用`c9f86e9`先push test，再CLI与verify-live --pets确认1.5.0原生产部署／哈希／账号保护未变、写入0，随后main快进正常push，无force。Production `6ae07452fd9e56f09aa5b9e0`为published ready，commit=`c9f86e98c234d5190e8f9ff0e0d1e1f561e702e6`；原siteId、main／allowed=[main]保持。
- `verify-live --match-dist --pets`通过：1.6.0发布说明／四字段与解锁／受限备份及自由文本公开边界、简中／德语320px说明书10模块／条款／致谢、舞台入口和两模型／署名／测试标识正常，JS/CSS哈希匹配上述dist；账号enabled／initialized=true，匿名data／反馈401、页面错误0、写入尝试0。未用真实账号登录、改密码、操作业务或账号开关，无子agent。

## Phase18 / 1.5.0 说明书与小小舞台（2026-10-27，已上线）

- 已实现单向无缝走马灯、收起舞台入口纵向拖动／触控／键盘／限位／偏好保存、全模式说明书及账号栏紧邻分享入口。说明书10模块，末尾隐私节录／版权条款，不含管理员编辑说明或私人附录；原规则DOCX新增Git排除，未改原件。
- 单测230/230（15文件）、最终完整本地浏览器82/82（单worker独立5.4分钟）、云端14/14、账号14/14、build/typecheck、Function打包／静态隔离、最终preview／pets-preview／accounts-preview／cloud-proxy、启动器13/13、uv Excel22条核对及npm audit --omit=dev零漏洞均通过。
- 新增覆盖说明书全模式／账号栏相邻与唯一入口／权限不变／不写存档、五语言320px条款导航及焦点、版权／隐私节录与管理员内容隔离、单向线性动画／隐藏副本／减少动态、舞台触控取消／拖动不误打开／键盘限位及dockY跨服务浏览器重启。已查看德语320px说明书截图。
- 首轮单测1项为旧管理员目录预期、新功能浏览器1项为误将/src/pets代码认作/Pets原件，均已修正；完整首轮80/82中新测试的防抖存储null读取已改为等待目标值，原跨页密码事件超时独立完整复跑通过。未降密码强度、放宽权限断言或测试超时。保留既有npm／Vite loader／大包警告及无WebGL测试预期诊断。
- 最终dist主JS index-DznO_8gc.js707.42kB/gzip234.48kB，SHA256 `36b338134cbcf675b290e5f9f41256d91a16669f3d7f41adf8c281718c9a9700`；CSS index-BkhcrVKT.css44.59kB，SHA256 `4568fb36292f4fa33bc617a8bd9720be78c5a67f185cac8f0d3bc315167fb785`。
- 已暂存32文件并通过cached diff检查；候选凭据／冲突／私人机器路径无命中，索引和dist的164文本对原件私人附录17个完整姓名模式无命中（不打印身份），索引／dist无DOCX，本轮无Pets或模型资产变更。不作绝对无秘密保证。
- 应用`776def9`先推test，核验1.4.1生产基线未变（宠物首轮加载超时，原命令重试通过），再main快进并正常push，无force。Production `6ae04076b986201c6d81e1b2`（commit `776def9f72f6b8318f277690b67a39351fc4005d`）ready且为published deploy，原siteId及main／allowedBranches=[main]保持。
- `verify-live --match-dist --pets`通过：JS／CSS与上述dist哈希一致，版本1.5.0、简中／德语320px说明书10模块／条款／致谢、新“小小舞台”入口及键盘纵向移动正常，两宠物真实渲染／测试标识／署名保留，账号enabled／initialized为true，匿名data／反馈401、页面错误0、生产写入尝试0。未用真实账号登录或修改业务／密码／开关。

## Phase17 / 1.4.1 材料进度（2026-10-27，已上线）

- 已实现材料三档、旧PS数据／自定义配色兼容、六项默认材料多选、表格缺少项、高级管理员材料选项页签与统一草稿、选项引用迁移及五语言。
- `npm test`独立完整复跑226/226通过（14文件），build/typecheck通过。新增单测覆盖v1/v2迁移、不伪造时间／缺少项、损坏旧配置拒绝、排序／待办、材料和网推引用隔离、增删改／空目录／非法引用、云端旧档读取不改库、账号私密与预览禁写。
- 新增材料浏览器4/4通过（持久化／只读、共同草稿／引用迁移／取消、备份原子拒绝、320px五语言键盘访问），最终完整本地浏览器78/78通过（单worker，7.4分钟）。首轮71/78中的2个旧档位预期已修正，5个原跨页事件超时在独立及完整单worker复跑均通过。此前并行单测的2个原账号PBKDF超时也已独立复跑通过；未降密码强度或放宽测试超时。
- 云端浏览器14/14、账号13/13、Function独立打包／静态隔离检查、最终preview／accounts-preview／pets-preview／cloud-proxy、启动器13/13、uv Excel22条核对、npm audit --omit=dev零漏洞通过。账号重启脚本验证材料配置和已选引用跨服务／浏览器重启持久化，不串账号；已查看德语320px材料编辑／配置截图。
- 最终重建dist主JS `index-C-TLwTdo.js`648.29kB／gzip211.03kB，SHA256 `e21e0b7560969551575e58451882dd45c449cbeebf9e1b55a85eee9ef4ecfb73`；CSS `index-C3ss8dsB.css`未变，SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`。既有npm／Vite loader／大包警告保留；WebGL无支持测试预期诊断正常。
- 37个本轮文件已提交`cf0ab70`，cached diff检查及排除路径／高置信凭据／冲突标记／私人机器路径扫描通过，无新增素材／原Pets／环境秘密／会话文件，不作绝对无秘密保证。
- 先push test并确认生产仍1.4.0基线未变；宠物加载一次超时，原命令重试通过。再main快进并push，无force；原站main／allowedBranches=[main]保持。Production `6ae02a79bf8111a5d8b42a39`（`cf0ab708b0ff710e5f89d2875766be7efd2ece00`）ready且为published deploy，正式站更新1.4.1。
- 发布后`node scripts/verify-live.mjs --match-dist --pets`通过：JS／CSS SHA256均匹配dist，1.4.1材料三档及高级选项说明可见，简中／德语320px正常，两宠物真实渲染／测试标识／署名保持，账号enabled／initialized均true，匿名data与反馈401、页面错误0、写入尝试0。未使用真实账号登录或修改生产业务、密码／账号开关。

## 1.4.0 后续修正：琪亚娜素材随站点加载（2026-10-27，已完成）

- 用户明确取消“仅本机加载”限制并忽略素材再分发限制；`琪亚娜.pmx`与5张贴图复制到`public/pet-assets/qkiana/`（model.pmx、body.png、eyes.jpg、skin.jpg、blue.tga、blush.tga），随站点打包。移除`localOnly`、顶部短提示、加载失败长说明、Vite本机素材中间件及废弃单测；保留错误重试与作者署名。
- 单测215/215、build/typecheck、宠物浏览器5/5、最终dist `test:pets-preview`均通过。`index-DMBujzdO.js`637.19kB／gzip207.75kB、`index-C3ss8dsB.css`44.33kB。
- 应用`f58f74e`推送test→main，Production deploy `6adf84badcb4c6d30dbb732b` ready。`verify-live --match-dist --pets`通过：JS SHA256 `8edeede3e879bed9ae8914f29faff6ee3698d664f3403255a641597f88042d7a`、CSS `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`均与dist一致；Kiana真实渲染、错误框不出现；6个素材HTTP 200且逐字节一致；账号true／true、匿名data／反馈401、写入0。
- 风险：`使用规则.txt`仍写明“请勿二配”，本次公开分发为项目所有者明确决定，相关授权风险由项目所有者承担。

## Phase16.5 / 1.4.0（已上线）

- 最新用户授权覆盖旧的仅test限制：本部分全部宠物代码及微调可上main，小小舞台仍为测试功能。琪亚娜再提亮；删除指定三段页面说明与翻译，保留署名、原素材及许可；录取空状态改“静待佳音...”，同步五语言。QKiana模型／贴图后续按用户要求改为随站点加载，详见上方修正记录。
- 已执行单测216/216、build/typecheck通过，5种部署门禁上下文验证仅main＋production可过；test／预览／未知上下文继续拒绝。产物index-BBowTVZM.js／lighting-Bd2RpuEA.js，CSS index-XEq6DRzt.css不变。
- 本地浏览器74/74、云端14/14、账号13/13、cloud-build、最终pets-preview／preview／accounts-preview／cloud-proxy、启动器13/13、uv Excel22条、npm audit --omit=dev零漏洞全部通过。已查看琪亚娜新亮度／闭眼笑与德语320px录取空状态截图；三段指定文案及旧空状态在src无残留，原署名／测试标识保持。
- 暂存25个本轮文件，cached diff检查通过；索引165文件／151文本扫描无新私人路径、高置信凭据或冲突标记（既有归档项目路径示例与HEAD完全相同，不作绝对无秘密保证），QKiana资产0、精确原Focalors4文件未改。上传前生产只读核验1.3.2资产／账号true／true／匿名data及反馈401不变，简中／德语320px正常、写入尝试0。
- 应用`546d078`已正常推test，再快进上传main（`dce8853..546d078`，无force）；收尾记录`a6a6dbe`也已同步两分支，远端实查一致。**生产自动部署未完成**：Netlify对`546d078`及`a6a6dbe`的Production deploy `6adf79c816db95e2f7829f3a`、`6adf7a583b61fd781409d179`均报`Skipped due to account credit usage exceeded`，published deploy仍1.3.2，线上资产哈希不变。没有代码构建失败证据，未改平台计费／设置，也未使用本地部署绕过额度。后续额度恢复后已由`b8d4ae9`、`302ad10`、`f58f74e`完成上线与核验，详见上方修正记录。

## Phase16.4 / 1.4.0-beta.3（已验证并仅推送test）

- 两角色环境光／主光／正面补光进一步提亮，原模型／贴图未改。琪亚娜开心／超开心全程完全闭眼笑；核对原PMX眼部顶点后使用笑眼权重1，眨眼／微笑0，避免重复形变，保留两档跳跃幅度。动画切换、五语言减少动态与恢复待机的实际mesh权重断言通过；已查看亮度及两种开心截图。
- 本轮单测**215/215**、build/typecheck、本地浏览器**73/73**、云端**14/14**、账号**13/13**、最终`test:pets-preview`／`test:preview`／`test:cloud-build`均通过，真实本机素材测试未跳过。生产同CSP／TGA／服务与浏览器重启／6文件素材路由隔离验证通过，dist仍不含QKiana模型或贴图。当前JS index-DWbsO4Cc.js、共享懒加载lighting-Bd5rlwWC.js，CSS index-XEq6DRzt.css不变。
- 16个本轮代码／测试／文档文件经diff --cached --check；索引164文件／150文本扫描无新私人路径、高置信凭据或冲突标记（既有归档项目路径示例与HEAD完全相同，不作绝对无秘密保证），QKiana资产0、原4个Focalors资产未改。推送前main仍dce8853／test仍1afd10c，生产main／allowedBranches=[main]、published deploy 6adf55e2ae156c446265ff50 ready不变。
- 应用`d56d186`已无force仅push test，远端实查匹配；main仍完整dce8853927f74670bf4cd34ca6b74f57b9223f3d，生产published deploy／main／allowedBranches与前述基线相同。推送后verify-live通过，正式1.3.2 JS／CSS及SHA256未变，账号true／true、匿名data／反馈401、Edge简中／德语320px正常、写入尝试0。仍为测试功能，未合main／未部署生产／未改生产数据或账号设置；收尾记录也仅test。无活跃后台任务。

## Phase16.3 / 1.4.0-beta.2（已验证并仅推送test）

- 芙卡洛斯适度提亮／中性取景；偶发随机动作可关闭，24–48秒尝试、手动45秒安静／休息60秒，弹窗／拖动／隐藏／减少动态时不自动打扰。旧偏好兼容。
- 琪亚娜真实本机PMX＋5贴图（含2TGA）：独立HI、开心、超开心、10秒跳舞、持续坐下晃头／站起来；切换宠物同步动作／台词／署名，不复用Focalors圆舞曲。已查看五动作、德语手机和最终dist坐姿截图。页面及版本明确“测试功能”。
- `使用规则.txt`禁止二配／商用，因此本批**不上传QKiana模型或贴图，也不打包到dist**。loopback／同源／GET-HEAD精确6文件路由、no-store／CORP；跨源403、写入405、遍历／其它文件404通过。其他原素材不动。缺授权本机素材时有提示并可切回芙卡洛斯。
- 最终单测**214/214**，build/typecheck通过；本地**73/73**（琪亚娜真实模型测试未跳过）、云端**14/14**、账号**13/13**。首轮三套并行造成旧本地事件等待和云端整例超时，检查快照后以原参数分别完整复跑全通过；未降低安全断言／密码强度或提高超时。
- 最终pets-preview／preview／cloud-build／cloud-proxy／accounts-preview均通过；生产相同CSP下真实模型／TGA和选择／自动设置跨服务及浏览器重启保留，无生产请求。启动器13/13、uv Excel22条、npm audit --omit=dev零漏洞。
- 产物：index-DYDPumuG.js637.53kB/gzip208.23kB，lazy lighting-Bdb2Dsj0.js678.55kB/gzip189.30kB与独立两场景／TGA小块，CSS index-XEq6DRzt.css；仅原Focalors4个资产，不含QKiana资产。保留既有loader／大包警告，无WebGL降级测试的预期诊断通过。
- 推送前main仍`dce8853`、test起点`ee2ee08`；生产deploy仍`6adf55e2ae156c446265ff50` ready，1.3.2 JS／CSS及下方正式SHA256不变，账号true／true、匿名data／反馈401、Edge只读320px通过。生产业务／凭据写入0。
- 暂存36个本轮文件，diff --cached --check通过；索引164文件／150文本扫描无新私人路径、高置信凭据或冲突标记（既有归档项目路径示例与HEAD完全相同，未改；不作绝对无秘密保证）。索引QKiana资产0、Pets仅原Focalors4资产且未改。应用`6c2d669`已直接仅push test，无force；**未合main、未部署生产**，Netlify实验硬阻断保留。素材／参考见[宠物说明](docs/PET_EXPERIMENT.md)。
- 推送后远端main仍`dce8853`、指定宠物源码／素材／阻断脚本仍不在main；生产published deploy仍`6adf55e2ae156c446265ff50` ready，main／allowedBranches=[main]。`verify-live.mjs`首次TLS重置、原命令重试通过，正式JS／CSS及SHA256完全不变，账号true／true、匿名data／反馈401，Edge简中／德语320px正常，写入尝试0。核验记录也只保存到test。

## Phase16.2 / 1.4.0-beta.1（已验证并仅推送test）

宠物已实现：真实PMX＋3PNG、懒加载、右侧开关、鼠标／触屏／方向键拖动、位置／开关本机记忆、抚摸／参考18秒圆舞曲／下午茶／鼓励／停止；五语言、减少动态、失败／无WebGL及上下文丢失安全降级。预留宠物注册接口，素材与动作边界见[宠物说明](docs/PET_EXPERIMENT.md)。**不得合入main或部署生产**，Netlify实验构建已硬阻断。

- 独立单测204/204；最终build/typecheck通过；本地68/68（含新增宠物7项）、云端14/14、账号13/13全部通过。
- 最终dist的pets-preview／preview及cloud-build通过；accounts-preview／cloud-proxy通过。宠物按生产同样CSP验证懒加载PMX＋3PNG、互动和开关／位置跨服务与浏览器重启；无生产请求。启动器13/13、uv Excel22条核对、npm audit --omit=dev零漏洞。
- 已查看改进光照、展臂旋转、手机、德语减少动态截图。首轮过曝、入口／关闭按钮遮挡和触控捕获后的tap均已修；并行PBKDF超时用原参数独立重跑通过，无降低密码强度或安全断言。
- 实验产物：主JS `index-BRUS7Mwy.js`623.13kB/gzip201.42kB，懒加载`focalorsScene-CvAJKX3F.js`673.00kB/gzip187.02kB；CSS `index-BsxTt8O1.css`。只使用用户原PMX与3PNG，不上传其他Pets／TGA；其余原文件保持不动。
- diff --cached --check通过；151候选文件／137文本、精确4个宠物资产扫描无禁止私人路径、高置信凭据或冲突标记匹配（不作绝对无秘密保证）。应用`1e2e4b6`已仅push test，未合main／未部署实验产物。
- 推送后远端main仍`dce8853`，`git ls-tree origin/main`指定宠物源码／素材／阻断脚本无文件；生产最新published deploy `6adf55e2ae156c446265ff50` ready，经getDeploy证实为**main / dce8853**在13:30Z自动构建的正式1.3.2（发布记录提交触发，早于宠物开发），不是实验test。
- 推送后`verify-live.mjs`再次通过，正式JS／CSS及SHA256仍与下方1.3.2一致，账号true／true、匿名data／反馈401、Edge简中／德语320px正常、写入尝试0。一次Git TLS及一次只读fetch ECONNRESET均原命令重试成功，没有关闭TLS验证。
- 已有npm／Vite警告保留；无WebGL测试中预期会输出一次上下文创建失败诊断，降级断言通过。

## Phase16.1 / 1.3.2（正式发布完成）

Phase16.1 / 1.3.2，2026-10-26。**隔离验证、test→main推送、完整生产部署及线上只读核验全部通过**。上版见[1.3.1验收](docs/archive/ACCEPTANCE-1.3.1.md)。宠物实验是后续仅test批次，不在本次正式发布中。

| 验证 | 结果 |
|---|---|
| 模式位置 | 离线／云端／分享卡片桌面上移24px，手机8px；三类入口及德语320px测试通过 |
| 等待／专业名称 | 标题改为“美好即将抵达......”；长名称单行按溢出中速往返滚动，悬停／键盘焦点暂停；专业列230px／手机160px，保留完整原文／详情；减少动态时禁用动画、可手动滚动 |
| 日历 | 删除红黄绿说明长句，保留任务计数、日期紧张度标题与任务详情，原计数及完成回归通过 |
| 单测／构建 | 197/197；build/typecheck通过，JS index-CafOSreC.js 603.70kB/gzip192.33kB，CSS index--fbumSg6.css |
| 浏览器 | 本地61/61（新增4项）、云端14/14、账号13/13；云端首轮虽断言14项全通过但命令收尾超时，已以更长超时完整复跑正常退出 |
| 重启／预览 | test:accounts-preview、test:preview均通过，原凭据／进度／等待冻结／配置／反馈与账号注销跨服务及浏览器重启保留 |
| 后端及启动 | test:cloud-build、test:cloud-proxy通过；启动器13/13；uv Excel核对22条通过 |
| 可视核查 | 已查看phase161-waiting、phase161-table-de-mobile、phase161-mode-de-mobile截图；无页面横溢 |

## 发布前只读基线

- 现有siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`，生产分支main，allowedBranches=[main]。
- 实际published deploy `6adeed2c551c6dc498214aed` ready（会话外同版部署）。旧JS `/assets/index-DOgyR-4m.js` SHA256 `45167a4286f7416114b7426b9f106af24349fc0b8be44229da54f8397ae26d7b`；旧CSS `/assets/index-CjkBbwbj.css` SHA256 `761353e3b63530a0ca96c9a14a64c40fb7a8692d69f24aa41cb5acbb28f09943`。
- `node scripts/verify-live.mjs`通过：首页200、账号enabled／initialized=true，匿名data／反馈401，独立Edge简中／德语320px账号登录及版本弹窗正常，页面错误／写入尝试0。
- 不使用生产库测试，不登录真实账号或读取真实明细，不初始化／迁移、不改原密码／保护／账号开关。Pets用户原文件及其他未跟踪私人文件不提交本批。

## 发布结果

- diff --cached --check通过；132候选文件／122文本无禁止私人路径、高置信凭据或冲突标记匹配（不是绝对无秘密保证）。
- 应用`ba4f490`已push test；再次实测published deploy仍`6adeed2c551c6dc498214aed` ready，旧JS／CSS哈希、账号true／true、匿名data／反馈401及只读浏览器均保持。当时远端main仍`d05f9bb`，test为`ba4f490`。
- 发布前核验`55de33e`先push test，main从`d05f9bb`快进并push同提交；随后完整dist＋planner Function部署Production `6adf54ec8392a15203720e23` live／ready。
- `node scripts/verify-live.mjs --match-dist`通过：JS `index-CafOSreC.js` SHA256 `a63e5705584924090845f318e388356a40c1641ab79104d45681c2443d798afd`，CSS `index--fbumSg6.css` SHA256 `7c15799c6cb72531468050b80a32c7a18a563f09aa2d82cf3807192e9a845917`均与dist逐字节一致；账号true／true，匿名data／反馈401。Edge简中／德语320px版本弹窗正常，页面错误／写入尝试0；截图`test-results/live-1.3.2.png`。
- 无生产业务或凭据写入；既有npm配置、Vite未来loader与主包>500kB警告不作新增故障。
