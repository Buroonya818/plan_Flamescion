# 部署到现有 Netlify 站点

目标：[kiana-planflamescion-applymaster](https://kiana-planflamescion-applymaster.netlify.app/)，siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`。生产分支 `main`；每次发布前重新核对目标与配置。

本轮1.8.0等待动效／公告已通过274单测、本地95／云端15／账号18浏览器及全部预览／重启验证，完成test→main→Production发布和公网只读核验。没有生产库迁移／初始化／账号开关变更；不得修改账号、生产数据、密码或开关，不在生产发测试公告。旧存档读取兼容，不主动重写存档。此前Netlify额度阻塞已解除；如再次发生，不改计费或绕过限制。实际发布结果见`ACCEPTANCE.md`。

当前正式站为1.8.0，published deploy `6ae36f348b6ff4321801eece`（commit `5fd9327d17eedb9eba701db12fa14c426a6f91ec`）ready。琪亚娜模型与5张贴图仍随站点发布，本轮未改素材。构建门禁仍仅允许main生产上下文。`node scripts/verify-live.mjs --match-dist --pets`已通过：1.8.0发布说明／公告与等待动效手册、简中／德语320px说明书10模块、公告公共字段与匿名管理401、舞台入口及两模型、账号保护、错误0和生产写入0。正式JS `index-lQyQ8ZWS.js` SHA256 `3a19b7bc4bdbb74051974c5c7d2d770174f16b7dcb1f4613162e254fbbc7bb70`，CSS `index-Byc5qegb.css` SHA256 `15259f67476c25032bca9ab369b5ebdbf31129652e64e3791effd01765d7a591`，均匹配dist。原业务／密码／账号开关保持，没有向真实用户发测试公告。

## 日常发布（已有云库）

1.9.0费用隐私／手机工作台正在隔离验证，尚未发布，当前正式站仍为上方1.8.0。新增money为独立敏感选项，未配置默认五项；已有明确hiddenFields数组不改选择、不主动回写。费用受限响应的fee／deposit.money为null，仅受限查看解析接受，私人导入／保存仍严格拒绝；备注不自动脱敏。旧“计划递交”在读取时兼容“填表完成”，不重写库／凭据／业务时间。统计仅用原计划日期和实际金额／已有手动汇率，不新增迁移、金融服务或在线汇率。

院校目录schools及等待顺序waitingOrder是可选业务字段，只有用户明确保存对应修改时写入，旧备份／旧档读取不需要主动迁移。目录校验大学名称／简称及专业引用一致性，顺序严格校验稳定ID；受限投影移除隐藏大学目录并重映射排序引用。隐藏偏好仅当前标签页，云端关闭敏感信息撤销共用查看会话并在服务端按指定字段投影，不改变全局密码配置。五项隐藏配置继续按账号私存，未配置缺省全选，旧显式选择保持不变。舞台偏好仍只保存在本机，原Pets DOCX和私人附录不得进入Git、dist或部署包。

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

命令按`netlify.toml`构建dist并打包planner Function；不能只拖dist。Node24、npm＋package-lock。Git自动构建若报“Unrecognized Git contributor”，需验证提交邮箱／团队成员；可用已授权CLI部署，不是通过改应用绕过平台要求。

5. 只读核验首页200、入口JS与本地SHA256一致、原账号初始化／保护保持。账号开启时未登录`data`仍401；`share-data`未验证时返回五项按配置脱敏的只读内容而非401，不要求生产真实账号读取以测试。记录deployId与结果，不在生产写进度、改设置或测试注销。

## 存储与安全

- 全站公告使用独立`announcements-v1`文档，缺省只返回空列表，不自动初始化或重写；平台admin明确发送才创建。公共GET仅返回id／content／createdAt／remindedAt／reminder，管理写入保持同源JSON、会话、限速、CAS及预览禁写；公告不进入申请备份，也不触碰账号控制／业务文档／修改时间。确认版本仅本浏览器按账号与公共身份保存，纯离线副本不请求公告。生产核验只GET公共feed和未授权管理401，所有写入用隔离库验证。
- 使用站点级 `flamescion-cloud-v1` Blobs，原私有键 `planner-v1`；同一site重部署不清库。分支本身不隔离数据库，Deploy Preview禁止写生产。
- 公网强制云端，本机5173的云端模式也连接生产；试用账号用独立5175服务。只有服务器确认才显示已保存，冲突需保留草稿再重新载入。
- 详细模式免密只读，敏感保护默认开启，未配置时五项默认全选，已有明确选择不变；密码及隐藏设置私存、不进入业务JSON。关闭保护前确认完整信息和备份可读。费用金额按勾选保护；备注／自定义文字不会自动脱敏。账号入口仍需账号登录，分享按指定用户的策略执行服务端投影，旧查看会话失效后退回受限数据。
- 不上传私人JSON、`.env*`秘密、`.netlify/`、浏览器会话或node_modules。

## 仅全新站点／首次迁移

**现有站点已初始化，不执行本节。** 新站由所有者运行`npm run cloud:setup-token`，将令牌放Functions的`CLOUD_SETUP_TOKEN`（不可使用VITE_前缀）。从原地址／原浏览器离线管理员点“迁移到云端”，确认后上传完整业务与原凭据，保留本地原文；已有云库拒绝覆盖。成功后可移除初始化令牌并重部署。

当前站点2026-10-26只读核验账号系统已开启且初始化；保留现状，不重复迁移。全新站点启用／旧库绑定与密码选择见[维护文档](docs/ACCOUNT_MAINTENANCE.md)，**不属于普通代码发布**。排障不要删除Blobs或关闭已迁移账号层。
