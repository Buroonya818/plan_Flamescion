# 部署到现有 Netlify 站点

目标：[kiana-planflamescion-applymaster](https://kiana-planflamescion-applymaster.netlify.app/)，siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`。生产分支 `main`；每次发布前重新核对目标与配置。

## 2.8.0 发布流程

- 从 `main` 同步发布前端和原有 Function。多处曲线和跟进完成字段向后兼容；旧账号在本人登录后登记安保问题，不运行批量迁移，不需要新服务、环境变量或站点配置。
- 账号找回、凭据并发变更和服务重启仅在隔离库测试。公网匿名读取版本、登录布局和公开手册，比对静态资源；新账号接口只核对 GET 被拒，不提交找回、注册或登录请求。不要回滚到会忽略新版账号凭据字段的旧写入端。

- **已发布并核验**：应用 `1190657` 直接推 `main`，原站生产部署 `6b1981bb3ba661caf234d11c` 于 `2026-12-09T16:29:02.970Z` 就绪，对应提交一致。公网 `verify-live --match-dist` 和独立浏览器中文 v2.8.0 公告通过；未在生产提交账号操作。

## 2.7.1 发布流程（历史）

- 旧的两端点关联仍有效；私有队列现在可选保存七色与相对画布的折点。前端与现有 Function 同步发布，无数据库迁移、站点设置或环境变量变更。隔离验证后直接推送 `main`，匿名核对公网入口、排序模块和公开手册，不在生产档案中演练。

- 应用 `6e8eebf` 已直接推送 `main`。原站部署 `6b0949f518a7a617f5585034` 在 `2026-11-27T09:14:50.147Z` production/ready，commit 匹配。`verify-live --match-dist` 与独立浏览器的中文 v2.7.1 更新弹窗核验通过，无生产业务写入。

## 2.6.5 发布流程（历史）

- 私有模拟队列新增可选组合及关联字段，旧队列无需迁移；前端和原 Function 必须一起发布以校验新字段，无新服务或环境变量。隔离验收后直接推 main，通过原站 Git 集成发布；公网匿名比较入口和模拟排序 JS/CSS，并核验公开手册中的编辑模式、全屏与缩放说明。

- 应用 `699cb4a` 已直接推送 main；原站 `6b0842da0d4baecb8f5faa58` 于 `2026-11-26T14:32:15.031Z` production/ready。匿名比对产物、公开手册和权限均通过，见[验收记录](ACCEPTANCE.md)。

## 2.6.4 发布流程（历史）

- 排名队列是档案的可选字段；旧档无需迁移，无新环境变量。必须一起部署前端和 Function，以便验证分支引用，并从只读响应中移除私人队列。隔离验收后直接推 main，通过既有 Netlify Git 集成发布；生产只匿名核验入口、排名工作区静态产物和公开手册，不登录或试写个人队列。

- 应用 `a7389c0` 已直接推送 main；原站 `6b08368a2a25ccca0cff5727` production/ready，`2026-11-26T13:39:40.596Z` 发布。匿名核验版本、入口及动态排序代码／样式、公开手册和权限均通过，见[验收记录](ACCEPTANCE.md)。

## 2.6.3 发布流程（历史）

- 地区筛选和排名对比只使用既有前端目录，无需迁移、环境变量或新增服务。应用 `897d77d` 已直接推送 `main`，原站部署 `6b06a661d5c50ed21bd9bc2c` production/ready。入口、知识库代码与公开说明书的匿名核验已通过，见 [验收记录](ACCEPTANCE.md)。

## 2.6.2 发布流程（历史）

- 原站生产部署 `6affef1a5323c121579b862a` 对应应用 `0b1077c`，`2026-11-20T06:56:46.868Z` 发布，production/ready。公开产物与只读抽查已通过，见 [验收记录](ACCEPTANCE.md)。
- 通过 `npm run test:release` 后直接正常推送 `main`，由既有 Git 集成构建完整应用，随后确认 Netlify 生产部署对应本次提交，运行 `node scripts/verify-live.mjs --match-dist` 匿名只读核验。不上 `test`，不改站点、计费、账号或存档；不在生产测试业务写入。
- 本版只调整前端交互与说明；不需要新环境变量、权限变更或迁移。应用和验收结果见 [验收记录](ACCEPTANCE.md)。

## 2.6.1 发布与精简验证（历史）

- 应用 `9010783` 已直接正常推送 `main`，原站部署 `6affc9658a1258ed3619c08d` production/ready，`2026-11-20T04:15:53.427Z` 发布。公网只读核验已通过，详见[验收记录](ACCEPTANCE.md)。
- `npm run test:release` 验证最终构建、快速单测、Function 包和关键浏览器流程；与本轮无关的长验证按需执行。通过后正常推送 `main`，由现有 Netlify Git 集成生产部署。不新增环境变量、服务或计费，不批量迁移存档。
- 公网 `node scripts/verify-live.mjs --match-dist` 匿名比较入口 JS/CSS 与构建，核验版本、登录、公开手册、账号保护及五语言动向（含简繁互通）；不登录生产或发送任何写请求。
- 录取跟进和费用结算沿用原档案与备份校验；原隐私开关不变，隐藏备注时移除跟进，隐藏费用时移除结算设置。历史动向按中文兼容读取，没有发布或批量修改旧正文。

## 2.6.0（历史发布）

应用`f1a6f8b6cfa92bab8cb1daa427ceee3bd1719acb`已正常test→main，原站Production **6af9fbf9243c385250faef3c** published ready，publishedAt `2026-11-15T18:38:07.856Z`。原site／main／allowed=[main]正确，仅planner和cpt-refresh两个Function，每日`0 0 * * *`保持；没有新建站点、改计费／环境或迁移数据库。371单测、198浏览器、四预览／重启及其余完整隔离门禁通过，accepted最终构建再复验。公网29JS/CSS、221PNG及共享地形SHA精确匹配，原响应头／账号保护、版本／公开手册、无舞台／模型请求均通过，错误与生产测试写入0。[完整证据及性能波动说明](<ACCEPTANCE.md>)。下方e922dbb保留为本轮开始时的生产基线。

- 必须同步部署完整dist及planner／cpt-refresh两Function。直接注册限5院校／总15专业，原激活码免费扩容，容量由服务端账号元数据管理；旧缺省plan账号保持不限额。无需新环境变量、数据库初始化或批量迁移，不重设原凭据／隐私／业务数据，不改每日cron和计费。
- 共享体验只使用既有test，仍需原管理密码；账号不存在或停用时拒绝，不为演示重建生产账号。部署核验不点击体验／注册／兑换，不登录真实账号、不写测试数据，相关操作全部在隔离库和真实本地重启中验证。
- 静态资源含221校标、13国按需城市与一张共享地形PNG；地图默认总览，可选3D。舞台运行时／公开模型下架，用户本机原件、历史署名和历史部署不擅删。
- 当时的公网脚本匿名核对了代码／221图／地形SHA、原公共接口与未授权管理保护、三入口提示、版本／公开说明书；管理员说明书在隔离浏览器验收。此为历史范围，当前冒烟命令见上方。
- 先核准确site／main／allowed=[main]及现有deploy；test推送后确认生产未变，再正常推进main。不得夹带独立安全审查、用户原件或本机凭据；文档收尾只有在实查既有`[skip netlify]`守卫后才使用，不靠它跳过应用构建。

## 2.6.0开发前生产基线：移除联名入口与API，保留旧数据

用户已授权本轮完整回归后正常test→main发布原站移除。代码与三原件已移至独立本机项目；新项目没有远程或部署授权，不能把旧站移除权限用于新站发布。本站版本2.5.1及五语言不变。

移除应用`e922dbb07820e85467a2324b8c1006c4fd460643`已正常发布，Production `6aef5383303b82711a6836e7` published ready（2026-11-07T16:36:41.987Z）。专用GET核验全过：旧路由／API／直接Function离线，22代码SHA／原CSP／账号保护／320px无入口正常；无生产业务写入或真实联名数据读取。平台仅planner和cpt-refresh，每日cron保持。旧TEMP密钥／启用配置与Blobs保留，未执行环境或数据库删除。

- 移除Function `temp-10043`、两条页面rewrite、懒加载分流、登录旁入口、Vite测试钩子及临时包依赖。重新构建并确认无临时页面／worker／exportPdf chunk，完整部署剩余planner与cpt-refresh两Function及dist。
- **保留**旧store `flamescion-temp-10043-v1`、全部PDF／签名／建议和原`TEMP_10043_KEY`／启用配置；源码移除不清库、不读取真实名单验证、不迁移数据。原账号开关／密码／申请／隐私／计费与每日cron均不改变。不要销毁旧密钥。
- 发布前核准确site／main／allowed分支及当前deploy；发布后匿名GET验证`/10043`、`/10043/`、`/api/temp-10043`与直接Function URL离线，原站代码资源SHA／CSP／账号保护仍正常。不得通过读取真实PDF／签名或试签测试。
- 先前发布d777e81／6aee22cfd4643d27371fba35属于历史；当前移除结果须由正确新commit的published ready及只读核验确认。旧Git／历史部署不重写或擅删，不承诺外部副本绝对清除。


**2.5.1已按用户授权提交并发布，主资源／界面／访问保护核验通过。** 应用`838a4cb`正常test→main，Production `6aeb3f5e8b23e4e6baf4f187` published ready，commit／原site／main／allowed=[main]／每日cron正确。369单测／199浏览器、build／两Function、四preview／跨重启及其余gates全过。新增可选严格`waitingSort=custom|serial|duration|offer`，缺省custom，保留`waitingOrder`，不改业务时间。受限详细响应新增最小`finalIdentity`（选定Offer投影ID、校名／专业中英文、可选校名英文与公共校徽ID）；普通专业行继续脱敏，私有备份／保存拒绝伪造该字段。撤销／Offer失效后不返回例外。A0在读取旧配置时兼容补入，不初始化／批量改写账号、业务或密码；本次完整前后端已同步。独立120秒网络校验确认全部22JS/CSS精确匹配，公共接口／账号保护／中德320px手册／最新版本及两模型只读检查通过，错误0／写入0。默认30秒大地图核验超时、全量215徽远程逐图核验因连接超时未全部完成的限制如实保留，见ACCEPTANCE；不改默认超时，不因网络问题重发应用，不改生产数据或计费。

**2.5.0已发布并核验**：359单测／194浏览器、四preview／跨重启及其它gates全过。应用741b6d9正常test→main，Production6aead3d618e8ceb5b2e89462 published ready；22JS／CSS与215PNG匹配dist，版本／两手册／两新闻对象／账号保护与独立两模型只读核验通过，错误0／生产写入0，每日cron保持。新增可选`finalDecision={order,abandoned,selectedId?}`，仅允许真实Offer引用并按账号存档；严验、CAS和敏感字段ID重映射保持。`order`与`abandoned`为偏好，不改业务时间，`selectedId`选择／撤销用服务端时间；公开Offer只返selectedId及必要offerSchoolId，不返偏好或私有目录。拒信保留waiting与frozen，不初始化或批量迁移申请库。动向新增scope与universities（准确ID或地区＋手填名），仍用原独立文档、私审与角色／同源／限速／CAS。`server/news250.ts`仅对两篇用户指定旧动向做精确guard的幂等读取规范化，GET无写库、显式编辑优先，下次授权管理写入才CAS持久化；已只读确认其对象及原正文。完整Functions与dist一并发布，不需新环境变量、凭据、服务或计费改动。

**2.4.1已发布并核验**：347单测／188浏览器及四preview／跨重启、build／两Function和其它gates全过。应用`f395355`正常test→main，Production `6ae9e817e3971eaec8366b1d` published ready／commit正确；21JS／CSS及215PNG全部匹配dist，最新弹窗／手册／账号保护和独立120秒两模型只读核验通过，错误0／生产写入0。新增用户提供校徽／共用关系、知识库60×40校徽与Natural Earth 1:50m地图；无新服务或依赖，无需初始化／迁移云库，不改账号／密码／隐私／业务／计费。旧20秒模型检查冷启动超时仍保留，不冒称已过。

**2.4.0-pre1已发布并核验**：345单测／184浏览器、两Function隔离、四preview／跨重启及其余隔离gates全过；应用`60c46f9`正常test→main，Production `6ae997a4350d9af90342bd99` published ready／commit正确。全部21个JS／CSS、191张校徽与258主题来源逐项匹配最终dist；2.4.0-pre1弹窗／手册／账号保护／公开接口边界通过，错误0／写入0，平台确认每日`cpt-refresh`／`0 0 * * *`保持。`--pets`的20秒旧超时在冷启动公网下不足，另以120秒只读检查确认两名角色均渲染，未修改超时或将超时当通过。部署内容含独立258校配色、191已审校徽及本地启航地图，不需要环境变量、数据库初始化、定位权限或外部地图服务。出发cityId只在`flamescion.sailing.origin.v1`本机键，不迁移账号资料或云端档案。原账号／密码／隐私／业务／计费及用户素材保持。

**2.3.1已发布并核验**：331单测／179浏览器、两Function隔离、四preview／校徽跨重启及其余验证全过；应用`a399e9a`正常test→main，Production `6ae8c6abb87ac50e3bf84983` published ready／commit正确。全部14个JS／CSS精确匹配本地最终dist，校徽样本／许可、match-dist／pets与隐私API只读核验通过，错误0／写入0，每日cpt-refresh计划保持。新增校徽是自托管静态PNG与逐图署名许可文件，不需要环境变量、数据库初始化或新服务。完整dist含`university-logos/`176图及ATTRIBUTION.md、轻量品牌索引和原资源；浏览器不向Wikimedia发申请数据或实时查图。严格`waiting.color='university'`兼容读取旧档，外观保存仍不改业务时间；旧版本可能不认识新枚举，不能用旧客户端覆盖新备份。院校隐藏时不恢复校徽／身份色。原账号／密码／隐私／业务／计费均保持。

**2.3.0已发布并核验**：328单测／174浏览器、两Function隔离、四preview／跨重启及其余验证全过；应用`4d4d854`正常test→main，Production `6ae89b41c7c4ec4a01ab05ac` published ready／commit正确。全部14个JS／CSS精确匹配同提交Git LF构建，match-dist／pets及公开／私有API只读核验通过，错误0／写入0；原账号／密码／隐私／业务保持，不改计费。部署同时含planner和cpt-refresh，平台确认日程`0 0 * * *`，未强制调用任务。

- `cpt-refresh`配置`0 0 * * *`，按UTC每日00:00每24小时一次；仅production运行。Netlify Scheduled Functions仅published deploy自动执行、不能直接URL调用，本轮不改套餐或计费。源GET限8秒／2MB，不执行第三方JS；公开anon配置只在内存，规则或身份变动失败保旧，不自动退回官方校网。
- 共享`cpt-reference-cache-v1`与120秒CAS刷新锁，23小时防重复；48小时过期或失败提示，缺省用内置快照。公共`cpt-reference`GET仅投影读取，不触发刷新或业务写入。核验应查看定时任务配置／下次执行和公共响应，不以真实账号或测试公告／投稿验证。
- 动向使用独立`latest-news-v1`，公开`news`／`news-status`只返回已发布字段／版本，未审、拒稿、投稿人均私存；管理写入保持角色／同源JSON／限速／CAS／预览禁写，不进申请备份。最新版本通知只记浏览器当前版本键，不写公告或业务库。
- 推荐人pending／emailDate为可选严格字段，旧档不猜测；notes保护移除完整推荐人记录。新增部分填表兼容补内置档，不改读取历史时间。分语言字典／功能chunk及内联小旗必须随完整dist一起发布，原SVG与许可保留。

**2.2.0已发布并核验**：307单测／本地126／cloud15／accounts20（161浏览器）／typecheck／build／Function隔离及四套preview／跨重启通过。应用`f798ebc`正常test→main，Production `6ae712f689fa9d7202d7f8c3` published ready／commit正确；match-dist／pets只读核验通过、错误0／生产写入0，账号／密码／隐私／业务保持。等待`color`为8值可选枚举，旧档不补默认字段，服务端严格校验；仅外观变更不更新业务时间，实际起点／进度仍打时间。CPT是开发脚本GET第三方生成的公共静态资料，不新增本站数据库、密钥或运行时Supabase；只读反馈／捐款外链不接支付或收费权限。QQ两图随public/support发布，用户原DOCX／Pets不纳入。

**2.1.1已发布并核验**：300单测、本地122／cloud15／accounts19、build／Function隔离及四套preview／跨重启全过。应用`d8e6f2a`已正常test→main发布，Production `6ae5f1c1c9f37ef54d1d2f19` published ready／commit正确，原siteId／main／allowed=[main]不变；线上JS／CSS匹配dist、qa旗／说明／手册、账号保护及两模型只读核验通过，错误0／生产写入0。258库／关联五榜、26目的地／QAR、配置草稿保护与文档CPT仅更新代码和公共参考资料；不上传DOCX、不在运行时联网或重建云端申请库，原账号／密码／保护／业务保持。内部授权机制见维护文档，不放公开更新条目。

**2.1.0已发布并核验**：297单测、本地118／云端15／账号19浏览器、build／Function隔离及四套预览／跨重启通过。应用`07d61df`已按test→main正常push，Production `6ae5cfa9b77db1ed705c01ec` ready；线上JS/CSS原始SHA匹配dist、两手册／说明／账号保护及两模型只读核验通过，错误0、写入0。新materialFees（<=50笔）与recommenders（<=50人）为可选字段，旧档兼容；money／notes边界分别移除费用／推荐人记录，不重置开关、密码或账号，不猜历史付款／提交状态。

**2.0.0-pre1已通过完整验收并发布**：已纳入1.10.1，新增19币种、25目的地、院校扩展资料、247所本地院校知识库及直达配置。290单测、本地111／云端15／账号19浏览器、build／typecheck、Function隔离及四套预览／重启全部通过。应用`0a154e2`按test→main发布，Production `6ae5b25dd0733085c00bc7d5` ready；线上资产匹配最终dist，国旗SVG／EU旗与MIT许可、2.0说明、五语言手册公开部分、账号／公告保护及只读舞台核验通过，错误0、生产写入0。没有初始化／清库／改密码／开关或发测试公告。

1.10.0已通过276单测、本地103／云端15／账号19（137浏览器）及全部预览／重启验证，完成test→main→Production发布和公网只读核验。没有生产库初始化／批量改写／账号开关变更；不得修改账号、生产数据、密码或开关，不在生产发测试公告。旧存档读边界兼容，不主动重写业务。此前Netlify额度阻塞已解除；如再次发生，不改计费或绕过限制，实际结果见`ACCEPTANCE.md`。

当前正式站为2.5.0，published deploy `6aead3d618e8ceb5b2e89462`（commit `741b6d9ea3be69558a2c8304f9050f5d5d6208b5`）ready；全部22JS／CSS、215图和258主题来源核验通过。入口JS `index-DXcDaCie.js`／CSS `index-FRFbd3VC.css`与本地dist精确一致，SHA见ACCEPTANCE。此前2.4.1部署6ae9e817…（f395355）与2.4.0-pre1部署6ae997…（60c46f9）保留为历史；不能模糊匹配掩盖差异。独立SVG文本仍只规范CRLF／LF。未操作生产账号／密码／申请／保护开关；两篇获准动向仅读取规范化，无匿名库写入；每日CPT日程保持，最近成功时间以公共feed为准。

## 日常发布（已有云库）

1.10.0七项隐藏字段为school／program／difficulty／priority／money／notes／preparation；缺detailPolicyVersion或旧版时读边界一次性按全选解释，沿用detailPasswordRequired与凭据，当前策略版本2后保存的明确选择保持。GET不主动写档；下一次明确保存才随现有CAS持久化策略。旧detail会话缺新策略版本即失效，新认证加策略标记；admin不受影响，不轮换密码。

费用受限响应的fee／deposit.money为null，仅受限解析接受；notes移除环节及材料／考试备注，preparation移除整个准备扩展，私人原文保留，客户端也拒绝含受保护字段的受限响应。准备为可选业务字段，旧v1／v2无需填补，用户明确保存才新增；考试范围／版本／日期严格校验、原子导入、服务端计时。旧D→D1及网申“计划递交”兼容读取不改业务时间，缴费联动仅真实编辑发生，不在读取补历史；不新增在线汇率或考试平台连接。

院校目录schools及等待顺序waitingOrder继续可选；2.0的英文名／其它名／国家／knowledgeId也是可选字段，旧存档不补猜，目录校验大学名称／简称／元数据及引用一致性，顺序严格校验稳定ID；受限投影移除隐藏大学目录并重映射排序引用。258所知识库的身份／排名为静态公共JSON，CPT为每日独立公共缓存及离线内置回退，均不进入用户档案或申请备份。隐藏偏好仅当前标签页，云端关闭敏感信息撤销共用查看会话并按指定字段投影，不改变全局密码配置。七项配置按账号私存，不进入业务备份。舞台偏好只存本机，原Pets DOCX、cpt1031.docx和私人附录不得进入Git、dist或部署包。

1. 在 `test` 开发、隔离验证、推送test；核验生产部署／资产未变，再按授权合并／推送main。
2. 保留备份与当前库；**不初始化、不清空、不改密码、不改账号开关**。
3. 核对本机CLI身份和现有站点：

```powershell
npx netlify-cli@latest status
```

尚未链接时才执行 `npx netlify-cli@latest login` 及 `npx netlify-cli@latest link --name kiana-planflamescion-applymaster`，不要创建新站。

4. 部署完整前后端：

```powershell
npx netlify-cli@latest deploy --prod --context production
```

命令按`netlify.toml`构建dist并打包planner与cpt-refresh Functions；不能只拖dist。Node24、npm＋package-lock。Git自动构建若报“Unrecognized Git contributor”，需验证提交邮箱／团队成员；可用已授权CLI部署，不是通过改应用绕过平台要求。

5. 只读核验首页200、入口JS与本地SHA256一致、原账号初始化／保护保持。账号开启时未登录`data`仍401；`share-data`未验证时返回按配置脱敏的只读内容而非401，不要求生产真实账号读取以测试。记录deployId与结果，不在生产写进度、改设置或测试注销。

## 存储与安全

- 全站公告使用独立`announcements-v1`文档，缺省只返回空列表，不自动初始化或重写；平台admin明确发送才创建。公共GET仅返回id／content／createdAt／remindedAt／reminder，管理写入保持同源JSON、会话、限速、CAS及预览禁写；公告不进入申请备份，也不触碰账号控制／业务文档／修改时间。确认版本仅本浏览器按账号与公共身份保存，纯离线副本不请求公告。生产核验只GET公共feed和未授权管理401，所有写入用隔离库验证。
- 使用站点级 `flamescion-cloud-v1` Blobs，原私有键 `planner-v1`；同一site重部署不清库。分支本身不隔离数据库，Deploy Preview禁止写生产。
- 公网强制云端，本机5173的云端模式也连接生产；试用账号用独立5175服务。只有服务器确认才显示已保存，冲突需保留草稿再重新载入。
- 详细模式免密只读，敏感保护默认开启；1.10.0旧选择全选一次，后续当前策略下的明确选择保持。密码及隐藏设置不进入业务JSON。关闭保护前确认完整信息和备份可读；备注／准备按勾选移除，原文保留，自定义名称自行检查。账号入口仍需登录，分享执行目标用户的服务端策略，旧查看会话失效退回受限数据。
- 不上传私人JSON、`.env*`秘密、`.netlify/`、浏览器会话或node_modules。

## 仅全新站点／首次迁移

**现有站点已初始化，不执行本节。** 新站由所有者运行`npm run cloud:setup-token`，将令牌放Functions的`CLOUD_SETUP_TOKEN`（不可使用VITE_前缀）。从原地址／原浏览器离线管理员点“迁移到云端”，确认后上传完整业务与原凭据，保留本地原文；已有云库拒绝覆盖。成功后可移除初始化令牌并重部署。

当前站点2026-10-26只读核验账号系统已开启且初始化；保留现状，不重复迁移。全新站点启用／旧库绑定与密码选择见[维护文档](docs/ACCOUNT_MAINTENANCE.md)，**不属于普通代码发布**。排障不要删除Blobs或关闭已迁移账号层。
