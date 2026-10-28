# 部署到现有 Netlify 站点

目标：[kiana-planflamescion-applymaster](https://kiana-planflamescion-applymaster.netlify.app/)，siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`。生产分支 `main`；每次发布前重新核对目标与配置。

本轮1.7.0配置／只读隐私／等待排序已完成隔离验证，获准通过test→main→Production发布；目前尚未推送。没有生产库迁移／初始化／账号开关变更；不得修改账号、生产数据、密码或开关。旧存档读取兼容，不主动重写存档。此前Netlify额度阻塞已解除；如再次发生，不改计费或绕过限制。实际发布结果见`ACCEPTANCE.md`。

当前正式站为1.6.0，published deploy `6ae07452fd9e56f09aa5b9e0`（commit `c9f86e9`）ready。琪亚娜模型与5张贴图仍随站点发布，本轮未改素材。构建门禁仍仅允许main生产上下文。`node scripts/verify-live.mjs --match-dist --pets`已通过：1.6.0发布说明与四字段／解锁／备份边界、简中／德语320px说明书10模块、舞台入口及两模型、账号保护、错误0和生产写入0。正式JS `index-BAoAR2od.js` SHA256 `565c6f6c87c04d0c6c2336cba21347d5f324d6630356b58d5abc52698032210f`，CSS `index-B4tjSWCD.css` SHA256 `eed5b0b15bb5873a47a738db3455c2c9d83f173e4ac9e5b485a4527902f80c67`，均匹配dist。

## 日常发布（已有云库）

院校目录schools及等待顺序waitingOrder是可选业务字段，只有用户明确保存对应修改时写入，旧备份／旧档读取不需要主动迁移。目录校验大学名称／简称及专业引用一致性，顺序严格校验稳定ID；受限投影移除隐藏大学目录并重映射排序引用。隐藏偏好仅当前标签页，云端关闭敏感信息撤销共用查看会话并在服务端按指定字段投影，不改变全局密码配置。四项隐藏配置继续按账号私存，旧文档缺省全选。舞台偏好仍只保存在本机，原Pets DOCX和私人附录不得进入Git、dist或部署包。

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

5. 只读核验首页200、入口JS与本地SHA256一致、原账号初始化／保护保持。账号开启时未登录`data`仍401；`share-data`未验证时返回四项按配置脱敏的只读内容而非401，不要求生产真实账号读取以测试。记录deployId与结果，不在生产写进度、改设置或测试注销。

## 存储与安全

- 使用站点级 `flamescion-cloud-v1` Blobs，原私有键 `planner-v1`；同一site重部署不清库。分支本身不隔离数据库，Deploy Preview禁止写生产。
- 公网强制云端，本机5173的云端模式也连接生产；试用账号用独立5175服务。只有服务器确认才显示已保存，冲突需保留草稿再重新载入。
- 详细模式免密只读，敏感保护默认开启且四项默认全选；密码及隐藏设置私存、不进入业务JSON。关闭保护前确认完整信息和备份可读。备注／金额／自定义文字不会自动脱敏；账号入口仍需账号登录，分享按指定用户的策略执行服务端投影，旧查看会话失效后退回受限数据。
- 不上传私人JSON、`.env*`秘密、`.netlify/`、浏览器会话或node_modules。

## 仅全新站点／首次迁移

**现有站点已初始化，不执行本节。** 新站由所有者运行`npm run cloud:setup-token`，将令牌放Functions的`CLOUD_SETUP_TOKEN`（不可使用VITE_前缀）。从原地址／原浏览器离线管理员点“迁移到云端”，确认后上传完整业务与原凭据，保留本地原文；已有云库拒绝覆盖。成功后可移除初始化令牌并重部署。

当前站点2026-10-26只读核验账号系统已开启且初始化；保留现状，不重复迁移。全新站点启用／旧库绑定与密码选择见[维护文档](docs/ACCOUNT_MAINTENANCE.md)，**不属于普通代码发布**。排障不要删除Blobs或关闭已迁移账号层。
