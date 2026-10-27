# 部署到现有 Netlify 站点

目标：[kiana-planflamescion-applymaster](https://kiana-planflamescion-applymaster.netlify.app/)，siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`。生产分支 `main`；每次发布前重新核对目标与配置。

本轮1.4.1材料进度已完成test→main→Production发布。内部`ps`稳定键保留，前后端共享旧档位兼容读取，无需数据库初始化或批量写入迁移；不得修改账号、生产数据、密码或开关。此前1.4.0的Netlify额度阻塞已解除；如再次发生，不改计费或绕过限制。实际发布结果见`ACCEPTANCE.md`。

当前正式站为1.4.1，published deploy `6ae02a79bf8111a5d8b42a39`（commit `cf0ab70`）ready。琪亚娜模型与5张贴图仍随站点发布到`/pet-assets/qkiana/`，本轮未改素材。构建门禁仅允许BRANCH=main且CONTEXT=production，继续拒绝test及预览发布。`node scripts/verify-live.mjs --match-dist --pets`已通过：材料三档及高级配置发布说明、两宠物真实渲染与测试标识、账号保护和生产写入0。正式JS `index-C-TLwTdo.js` SHA256 `e21e0b7560969551575e58451882dd45c449cbeebf9e1b55a85eee9ef4ecfb73`，CSS `index-C3ss8dsB.css` SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`，均匹配dist。

## 日常发布（已有云库）

1.5.0说明书／舞台与走马灯更新已授权验证后沿用以下流程。仅本机舞台偏好增加兼容的`dockY`，没有生产库迁移／初始化／账号开关变更；原Pets DOCX和私人附录不得进入Git、dist或部署包。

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

5. 只读核验首页200、入口JS与本地SHA256一致、`/api/cloud?action=status`为JSON且原初始化／查看保护保持；匿名完整data应拒绝（保护开启时），`account-status`应与发布前开关一致。记录deployId与结果，不在生产写测试进度或测试注销。

## 存储与安全

- 使用站点级 `flamescion-cloud-v1` Blobs，原私有键 `planner-v1`；同一site重部署不清库。分支本身不隔离数据库，Deploy Preview禁止写生产。
- 公网强制云端，本机5173的云端模式也连接生产；试用账号用独立5175服务。只有服务器确认才显示已保存，冲突需保留草稿再重新载入。
- 详细保护默认开启；关闭前管理员确认完整信息可读。密码与会话私存、不进入业务JSON。账号开启后正常私有入口仍需账号登录；分享入口按指定用户的查看策略校验。
- 不上传私人JSON、`.env*`秘密、`.netlify/`、浏览器会话或node_modules。

## 仅全新站点／首次迁移

**现有站点已初始化，不执行本节。** 新站由所有者运行`npm run cloud:setup-token`，将令牌放Functions的`CLOUD_SETUP_TOKEN`（不可使用VITE_前缀）。从原地址／原浏览器离线管理员点“迁移到云端”，确认后上传完整业务与原凭据，保留本地原文；已有云库拒绝覆盖。成功后可移除初始化令牌并重部署。

当前站点2026-10-26只读核验账号系统已开启且初始化；保留现状，不重复迁移。全新站点启用／旧库绑定与密码选择见[维护文档](docs/ACCOUNT_MAINTENANCE.md)，**不属于普通代码发布**。排障不要删除Blobs或关闭已迁移账号层。
