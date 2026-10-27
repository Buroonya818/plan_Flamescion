# 部署到现有 Netlify 站点

目标：[kiana-planflamescion-applymaster](https://kiana-planflamescion-applymaster.netlify.app/)，siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`。生产分支 `main`；每次发布前重新核对目标与配置。

本轮1.6.0公开详细模式与四字段敏感保护正在开发验证，获准验证通过后test→main→Production发布。无需生产库迁移／初始化／账号开关变更；不得修改账号、生产数据、密码或开关。旧存档读取默认保护四项，不主动重写存档。此前Netlify额度阻塞已解除；如再次发生，不改计费或绕过限制。实际发布结果见`ACCEPTANCE.md`。

当前正式站为1.5.0，published deploy `6ae04076b986201c6d81e1b2`（commit `776def9`）ready。琪亚娜模型与5张贴图仍随站点发布到`/pet-assets/qkiana/`，本轮未改素材。构建门禁仅允许BRANCH=main且CONTEXT=production，继续拒绝test及预览发布。`node scripts/verify-live.mjs --match-dist --pets`已通过：简中／德语320px说明书10模块及版权条款、舞台新入口及键盘纵向移动、两宠物真实渲染与测试标识、账号保护和生产写入0。正式JS `index-DznO_8gc.js` SHA256 `36b338134cbcf675b290e5f9f41256d91a16669f3d7f41adf8c281718c9a9700`，CSS `index-BkhcrVKT.css` SHA256 `4568fb36292f4fa33bc617a8bd9720be78c5a67f185cac8f0d3bc315167fb785`，均匹配dist。

## 日常发布（已有云库）

本轮新增的四项隐藏配置保存在各账号私有文档，旧文档缺省按全选处理，无需主动迁移；部署不改实际配置。舞台偏好仍只保存在本机。原Pets DOCX和私人附录不得进入Git、dist或部署包。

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
