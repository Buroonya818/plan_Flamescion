# 当前进度与续接断点

更新时间：2026-10-27。

## 当前 Phase16.5 / 1.4.0与授权

- **Phase16.5 / 1.4.0已上线，琪亚娜素材随站点加载完成。** Netlify额度恢复后，main `b8d4ae9` 首次生产构建成功（deploy `6adf809080828dd244407ea1`），正式站由1.3.2更新为1.4.0；说明删除`302ad10`（deploy `6adf82734bab76816e41f822`）与素材随站点`f58f74e`（deploy `6adf84badcb4c6d30dbb732b`）随后均ready。未改计费／数据库／账号／密码／开关。无子agent授权。
- 用户随后要求：删除琪亚娜加载失败时整段“请在本机保留 Pets/QKiana…”说明；再进一步明确取消“仅本机加载”限制，忽略原素材“请勿二配”要求，将模型与5张贴图随站点打包，使公网可直接加载，并删除顶部“仅加载本机素材”短提示。作者署名保留，原素材文件不改。
- 起点test=`1ea50d0fb4ef661bd5d0607446564bc668e1157e`、main=`dce8853927f74670bf4cd34ca6b74f57b9223f3d`；`546d078`、说明删除`302ad10`及素材随站点`f58f74e`均已同步test与main。`git ls-remote`实查两分支同为`f58f74eafaa26baf55af4d53dc366b74426d7bae`。工作区另有既有未跟踪Pets/TGA/截图，不纳入本次提交。

## 已实现及文件

- `PetCompanion.tsx`删除加载失败时的长段本机说明与顶部短提示；`locales/pets.ts`移除对应五语言条目并改写“随站点加载”说明；`src/data/information.ts`同步发布说明。`kianaModel.ts`改用随站点静态资源；移除`localOnly`、`pet-local-note`、Vite本机素材中间件及`server/local-pet-assets.test.ts`；6个素材复制到`public/pet-assets/qkiana/`。`e2e`与`verify-live`改为验证Kiana云端真实加载、错误框不再出现。
- `src/pets/lighting.ts`仅琪亚娜再提亮；Focalors保持beta.3，happy/ecstatic满权重闭眼笑不变。`registry.ts`及`locales/pets.ts`删除三段指定credits说明，仍各保留1段作者署名；PetCompanion舞台“测试功能”未改。
- `OfferView.tsx`／`locales/messages.ts`空状态改“静待佳音...”及五语言，不改Offer判断／权限／用户原文。新增五语言320px无虚假Offer／不写存档浏览器覆盖；两宠物credits及测试标识断言。
- `scripts/experimental-deploy-guard.mjs`从全部拒绝改为仅BRANCH=main且CONTEXT=production通过，test／预览／未知环境仍拒绝。门禁5组合单测；本地npm run build不受影响。
- package／lock／information／五语言更新1.4.0，发布说明仍强调舞台测试功能。`scripts/verify-live.mjs`新增可选`--pets`只读检查：线上Focalors与Kiana真实模型、测试标识、精简署名与随站点素材加载；未访问真实账号明细／写生产。
- README／CHANGELOG／PET_EXPERIMENT／CLOUD_DEPLOY／PLAN／ACCEPTANCE更新本轮main授权及素材边界；旧STATE归档为`docs/archive/STATE-through-Phase16.5-pre-main.md`。

## 本轮验证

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

## 生产基线（1.4.0已上线；Kiana素材改动待部署）

- siteId=`b4ce07ff-8563-4765-8e88-077edea2cff1`，main／allowedBranches=[main]。
- 2026-10-27本次改动（素材随站点、删除全部仅本机提示、移除本机中间件）已部署：`f58f74e` → deploy `6adf84badcb4c6d30dbb732b` ready，为当前published deploy。
- 2026-10-26T16:32Z手动触发main `b8d4ae9`构建；deploy `6adf809080828dd244407ea1` ready，正式站1.4.0。随后`302ad10`自动部署，deploy `6adf82734bab76816e41f822` ready，为当前published deploy。此前三个因额度跳过的deploy（`6adf79c8…`、`6adf7a58…`、`6adf7ab9…`）保留为历史，不是代码失败。
- 当前线上产物：`index-DMBujzdO.js` SHA256 `8edeede3e879bed9ae8914f29faff6ee3698d664f3403255a641597f88042d7a`；`index-C3ss8dsB.css` SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`；`lighting-DIHbRveT.js`678.75kB／gzip189.35kB。两者均与本地dist一致；`/pet-assets/qkiana/`6个文件HTTP 200且与本地逐字节一致。
- 账号true／true、匿名data／反馈401、写生产0；旧1.3.2基线JS `index-CafOSreC.js`／CSS `index--fbumSg6.css`已被取代。

## 发布记录／已核验

- `node scripts/verify-live.mjs --match-dist --pets`通过：JS／CSS SHA256与dist一致、账号true／true、匿名data／反馈401、简中／德语320px正常、版本说明v1.4.0、Focalors与Kiana均真实渲染、小小舞台测试标识与署名保留、错误框不再出现、“5张贴图”等移除文案不存在、6个素材HTTP 200且逐字节一致、无页面错误、写入尝试0。
- 2026-10-26的额度阻塞已解除；不新建站点、不绕过计费。
- 本次部署后已运行`node scripts/verify-live.mjs --match-dist --pets`，Kiana真实加载、错误框不再出现、6个素材可访问、账号保护及写入0均通过。

## 下一步

1. 本轮已上线并核验完成，无待部署项。后续如再改宠物界面，沿用test→main→Production并复跑`verify-live --pets`。
2. 最终记录提交用`[skip netlify]`同步test与main，避免重复构建。

活跃子agent／后台任务：无。阻塞：无（Netlify额度已恢复，1.4.0已上线）。恢复优先依次读PLAN、STATE、AGENT、AGENT_LIMITS，再读本步骤源码与验收。
