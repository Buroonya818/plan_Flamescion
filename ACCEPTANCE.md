# 本轮验收与发布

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
