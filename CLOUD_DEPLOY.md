# 部署到现有 Netlify 站点

目标：[kiana-planflamescion-applymaster](https://kiana-planflamescion-applymaster.netlify.app/)，siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`。生产分支 `main`；每次发布前重新核对目标与配置。

当前发布1.3.2（2026-10-26），完整前端／planner Function已部署，Production `6adf54ec8392a15203720e23` ready；入口`index-CafOSreC.js` SHA256 `a63e5705584924090845f318e388356a40c1641ab79104d45681c2443d798afd`与本地一致，CSS同样匹配。账号启用／初始化状态保留，匿名data401／反馈箱401；320px线上只读浏览器核验通过，生产业务写入0。宠物后续仅test实验，禁止从实验test部署生产。详细结果见`ACCEPTANCE.md`。

后续main发布记录`dce8853`触发同版自动Production `6adf55e2ae156c446265ff50`（13:30Z）并ready，正式资产哈希保持。宠物`1e2e4b6`只push test后已实际复核main／生产隔离，实验版没有部署；test的Netlify构建已硬阻断，不能绕过。用`verify-live.mjs`核验当前正式版时不要带`--match-dist`，因为当前test的dist是宠物实验产物。

## 日常发布（已有云库）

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
