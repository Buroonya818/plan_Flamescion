# 历史断点：Phase15至16.1发布前

更新时间：2026-10-26。

## 当前状态与授权

- **Phase16.1进行中（新用户授权）**：先界面微调并test→main→生产发布；完成后Phase16.2宠物实验只在test实现／验证／推送，绝不进入main或生产。无子agent授权。
- 起点test/main/origin均`d05f9bb`，工作区仅用户新增未跟踪`Pets/`。已改16.1应用：三类模式页面上移24px（手机8px），移除日历配色长句，等待标题／五语言同步，等待名称与收窄专业列使用ResizeObserver按需中速往返走马灯，悬停／焦点暂停及减少动态手动滚动。package/lock/网页1.3.2。
- 变更：`MarqueeText.tsx`、WaitingPanel／ProgramTable／Dashboard／三类ModeSelector、styles、phase15词典、information、版本文件、`e2e/presentation.spec.ts`、PLAN／STATE。原始Pets未修改／暂存。
- 已验证：单测197/197、build/typecheck通过（JS index-CafOSreC.js，CSS index--fbumSg6.css）；本地61/61（新增4项）、云端14/14、账号13/13全通过；cloud首轮14项通过但收尾命令超时，已完整复跑成功退出。夹具v1误用已修为v2，没有放宽存档校验。
- 已核对CLI身份及站点：main／allowedBranches=[main]，实际publishedId=`6adeed2c551c6dc498214aed` ready（会话外同版部署，不能沿用旧STATE的deployId）；匿名account-status仍true／true。待记录线上资产哈希并复核test推送不触发生产。
- `test:accounts-preview`、`test:preview`、`test:cloud-build`、`test:cloud-proxy`均通过，启动器13/13及uv Excel22条核对通过；已查看3张新增截图。新增`scripts/verify-live.mjs`仅GET/HEAD线上核验，基线通过：旧JS哈希45167a42…，账号true／true、匿名data／反馈401，简中／德语320px正常，写入尝试0。详见当前ACCEPTANCE；1.3.1验收已归档。
- 应用`ba4f490`已push test；暂存diff检查及132文件／122文本敏感扫描无匹配。推test后再次实际核验生产publishedId仍`6adeed2c551c6dc498214aed` ready、旧JS／CSS及哈希不变、账号true／true、匿名data／反馈401和只读浏览器通过。远端main仍`d05f9bb`。
- 下一步：此核验记录先push test，再main快进／推送和完整部署，最后只读核验并同步发布记录；完成正式发布后才开发16.2。无后台任务或子agent；尚未main／生产发布，未写生产业务。
- **Phase15.6 / 1.3.1全部完成：实现、隔离验证、test→main推送、完整Production部署及线上只读核验通过**。
- 从干净test `f968e3e`开始；应用`2ef88f9`、发布前核验`8c8a524`已先push test再main快进推送。当前返回test，收尾同步发布记录，不再修改应用。用户授权的本轮流程已完成，无子agent授权。
- 生产库不做测试，保留现有账号／密码／查看保护／账号开关，**不重复初始化或关闭账号层**。生产业务及凭据写入0，没有读取私人备份或实际用户明细，不冒称已逐用户核验真实迁移。

## 实际完成与变更

- `RecommendationOptions`重构为受控`RecommendationFields`，接入`AdvancedAdmin`“网推多选项”页签；与其他页签共用草稿、保存／取消，移除App及平台档案的独立入口。改名／删除仍同步引用，无改动不写。
- `AccountOnboarding`注册登录即刻弹出第一步，醒目常驻卡片；CTA走真实`AdminLogin`，成功后直接打开`ViewerPassword`。未完成时稍后／刷新／重登仍提醒；服务端兼容缺`newRegistration`的旧普通注册，保留迁移Kiana／test不重设。
- `AccountFeedback`及`server/accounts.ts`增加解决／删除、状态及确认；仅operator可操作，校验method／同源JSON／预览禁写／ID／revision与CAS，旧状态按未解决，冲突失败不假更新。
- 首轮发现的重复React key、无修改保存误写、首次密码设置后首个业务写入409均已修复并回归通过。`refreshCloudSecurity()`等待`useCloudData`非覆盖刷新安全版本再结束引导，保留业务冲突和草稿；**保留账号测试中先等待`.waiting-panel`再设置密码的竞态断言**。
- 五语言、package／lock／网页版本已同步正式1.3.1。README、维护指南、CHANGELOG及当前ACCEPTANCE已更新，旧1.3.0验收归档。公开网页版本条目不加入平台维护细节。

## 本轮实际验证

- 正式`npm test` **197/197**；`npm run build`含typecheck通过；JS `index-DOgyR-4m.js`600.80kB/gzip190.96kB，CSS `index-CjkBbwbj.css`。
- 正式版本完整复跑：本地**57/57**、云端**14/14**、账号**13/13**，全部通过。已查看第一步桌面／德语320px、高级配置网推页签与反馈解决状态截图。
- `test:accounts-preview`通过：高级网推配置及反馈解决／删除跨服务和浏览器重启保留；原凭据／进度／Offer29天快照／账号隔离及注销回归通过。
- `test:cloud-build`、`test:cloud-proxy`、`test:preview`全部通过；启动器**13/13**，uv离线Excel原22条核对通过。
- diff --check通过；Git候选**128文件／118文本**扫描无禁止私人路径／高置信凭据／冲突标记匹配（不是绝对无秘密保证）。未降低密码或安全断言；仅既有npm/Vite未来loader／主包>500kB警告。

## 发布与生产只读证据

- 发布前1.3.0：published deploy `6adedc7d6a324cc60964031a`（会话外同版部署），入口`/assets/index-WfuWAOIV.js`；SHA256 **889081d1bc478a94ef99f08afd50ceaf39645accb80a216b86044e0a8938c59e**。
- 目标siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`，生产main／allowedBranches=[main]；账号enabled／initialized均true、匿名完整data401。所有者已会话外启用，旧归档未启用描述不可当当前事实。
- test `2ef88f9` push后再次实际核验：published deploy仍`6adedc7d6a324cc60964031a` ready、入口及SHA256保持旧值、账号true／true与匿名data401不变，当时main仍`f968e3e`；无force或生产测试写入。
- 发布前核验记录`8c8a524`已先push test，再将main从`f968e3e`快进并push至同一提交；之后执行完整Production部署。
- Production部署`6adeec485712ecff7c0c8151`已live／ready，完整dist＋planner Function；线上JS `index-DOgyR-4m.js` SHA256 **45167a4286f7416114b7426b9f106af24349fc0b8be44229da54f8397ae26d7b**与本地逐字节相同，CSS同样匹配。首页200、账号true／true、匿名data401／反馈箱401、新resolve/delete GET405；没有生产业务写入。
- 独立Edge320px线上只读浏览器：账号登录、v1.3.1已验证条目及公开说明、简中／德语无横溢／页面错误通过，已查看`test-results/phase156-live-version.png`；拦截非GET/HEAD、实际写入0。不登录真实账号或读真实明细，首次引导和反馈管理仅在隔离环境操作验证。

## 未完成与下一步

上轮Phase15.6已完成；当前待执行Phase16.1界面修改／验证／正式发布，然后Phase16.2仅test宠物实验。以顶部最新授权为准。

无阻塞或待确认；活跃子agent／后台任务：无。未启停用户自管服务。恢复先依次读取PLAN、STATE、AGENT、AGENT_LIMITS；保留生产原库／账号／密码／开关，不重复初始化。
