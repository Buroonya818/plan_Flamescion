# 当前进度与续接断点

更新时间：2026-10-27。

## 当前 Phase17 / 1.4.1：已上线并核验

- 用户授权：将PS进度改为材料进度，新增材料缺少多选及高级管理员选项管理，完成后直接部署现有公网。无子agent授权；不写生产测试数据／凭据。
- 已完成：读取项目规则、核对test分支及现有实现。起点`da87bb0`；仅既有未跟踪Pets文件，不纳入本轮。
- 设计：保留稳定键`ps`，旧三档兼容转新三档；材料配置与网推配置分开保存，引用只迁移对应环节。读取迁移不改业务时间，不主动重写生产存档。
- 已实现：材料三档与旧PS迁移、独立材料选项配置／引用校验、缺少项编辑及表格、共享高级管理员草稿与材料页签、五语言／1.4.1说明，旧测试选择器同步；新增材料单测及浏览器／后端私密性覆盖。
- 关键文件：src/data/stages.ts、types.ts、lib/{customization,domain,recommendations,materials.test}.ts、components/{AdvancedAdmin,MissingItemFields,ProgressEditor,ProgramTable,Dashboard}.tsx、locales/materials.ts、data/information.ts及既有测试／预览脚本。
- 已验证：完整独立单测226/226、build/typecheck、Function独立打包／静态隔离检查、启动器13/13、uv Excel22条核对、npm audit --omit=dev零漏洞通过。dist主JS `index-C-TLwTdo.js`648.29kB／gzip211.03kB，CSS `index-C3ss8dsB.css`不变。
- 最终重建产物一致：JS SHA256 `e21e0b7560969551575e58451882dd45c449cbeebf9e1b55a85eee9ef4ecfb73`；CSS SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`。
- 发布前基线：Netlify原站main／allowed=main，published为`6adf84badcb4c6d30dbb732b` ready（`f58f74e`），远端test/main均`da87bb0`；原JS SHA256 `8edeede3e879bed9ae8914f29faff6ee3698d664f3403255a641597f88042d7a`，账号true／true、匿名data／反馈401，无生产写入。verify-live增加1.4.1材料三档及高级选项说明断言，语法检查通过。
- 云端浏览器14/14、账号浏览器13/13、dist preview与accounts-preview均通过；后者实际验证材料选项改名／选中引用跨服务与浏览器重启持久化且不影响其他账号。已查看德语320px材料编辑／配置截图，无横溢。
- 本地首轮完整浏览器71/78：材料4/4和宠物全过，2个旧测试仍拿迁移前PS原值对比导出，已修正预期；5个原跨标签页事件用例超时（失败快照已有期望画面，怀疑并行浏览器后台调度）。此前2个单测PBKDF耗时超限已通过独立226项复跑解决，未改密码强度或测试超时。
- 上述7个失败用例已独立单worker复跑7/7通过，随后完整本地单worker浏览器78/78通过（7.4分钟，后台`sh_17b9c7692001hbFNZ0Xnpfhijn`已正常结束）。未提高测试超时／放宽权限断言。最终pets-preview、cloud-proxy、verify-live语法及生产基线`verify-live --pets`均通过；两宠物正常，生产写入0。
- 37个本轮文件（含组件重命名、材料单测／浏览器／词典）已提交`cf0ab70`，cached diff检查和候选文件排除路径／高置信凭据／冲突标记／私人机器路径扫描通过，不作绝对无秘密保证；未提交Pets原件或任何构建／环境／会话文件。
- 已先push test，再核验生产仍1.4.0原deploy／资产／保护状态未变（宠物加载首轮超时，原命令重试通过）。随后本机main从旧`b8d4ae9`快进test，远端main从`da87bb0`正常push至`cf0ab70`，无force；发布在main进行，收尾记录后回test。
- Production `6ae02a79bf8111a5d8b42a39`已ready且为published deploy，commit=`cf0ab708b0ff710e5f89d2875766be7efd2ece00`。原siteId、main／allowed=[main]保持。
- `node scripts/verify-live.mjs --match-dist --pets`已通过：线上JS／CSS与上述dist哈希一致、1.4.1材料三档及高级选项说明正常、简中／德语320px无横溢、两宠物真实渲染／测试标识／署名保持、账号true／true、匿名data／反馈401、页面错误0、写入尝试0。未操作生产业务／账号／密码／开关。
- 下一步：功能、验证与部署均完成，无待开发／部署项；本次发布记录用[skip netlify]同步test/main，不自动启动新需求。
- 活跃后台任务／子agent：无。阻塞：无。

## 上轮 Phase16.5 / 1.4.0与授权（历史）

- **Phase16.5 / 1.4.0已上线，琪亚娜素材随站点加载完成。** Netlify额度恢复后，main `b8d4ae9` 首次生产构建成功（deploy `6adf809080828dd244407ea1`），正式站由1.3.2更新为1.4.0；说明删除`302ad10`（deploy `6adf82734bab76816e41f822`）与素材随站点`f58f74e`（deploy `6adf84badcb4c6d30dbb732b`）随后均ready。未改计费／数据库／账号／密码／开关。无子agent授权。
- 用户随后要求：删除琪亚娜加载失败时整段“请在本机保留 Pets/QKiana…”说明；再进一步明确取消“仅本机加载”限制，忽略原素材“请勿二配”要求，将模型与5张贴图随站点打包，使公网可直接加载，并删除顶部“仅加载本机素材”短提示。作者署名保留，原素材文件不改。
- 起点test=`1ea50d0fb4ef661bd5d0607446564bc668e1157e`、main=`dce8853927f74670bf4cd34ca6b74f57b9223f3d`；`546d078`、说明删除`302ad10`及素材随站点`f58f74e`均已同步test与main。`git ls-remote`实查两分支同为`f58f74eafaa26baf55af4d53dc366b74426d7bae`。工作区另有既有未跟踪Pets/TGA/截图，不纳入本次提交。

## 已实现及文件（Phase16.5历史）

- `PetCompanion.tsx`删除加载失败时的长段本机说明与顶部短提示；`locales/pets.ts`移除对应五语言条目并改写“随站点加载”说明；`src/data/information.ts`同步发布说明。`kianaModel.ts`改用随站点静态资源；移除`localOnly`、`pet-local-note`、Vite本机素材中间件及`server/local-pet-assets.test.ts`；6个素材复制到`public/pet-assets/qkiana/`。`e2e`与`verify-live`改为验证Kiana云端真实加载、错误框不再出现。
- `src/pets/lighting.ts`仅琪亚娜再提亮；Focalors保持beta.3，happy/ecstatic满权重闭眼笑不变。`registry.ts`及`locales/pets.ts`删除三段指定credits说明，仍各保留1段作者署名；PetCompanion舞台“测试功能”未改。
- `OfferView.tsx`／`locales/messages.ts`空状态改“静待佳音...”及五语言，不改Offer判断／权限／用户原文。新增五语言320px无虚假Offer／不写存档浏览器覆盖；两宠物credits及测试标识断言。
- `scripts/experimental-deploy-guard.mjs`从全部拒绝改为仅BRANCH=main且CONTEXT=production通过，test／预览／未知环境仍拒绝。门禁5组合单测；本地npm run build不受影响。
- package／lock／information／五语言更新1.4.0，发布说明仍强调舞台测试功能。`scripts/verify-live.mjs`新增可选`--pets`只读检查：线上Focalors与Kiana真实模型、测试标识、精简署名与随站点素材加载；未访问真实账号明细／写生产。
- README／CHANGELOG／PET_EXPERIMENT／CLOUD_DEPLOY／PLAN／ACCEPTANCE更新本轮main授权及素材边界；旧STATE归档为`docs/archive/STATE-through-Phase16.5-pre-main.md`。

## 验证（Phase16.5历史）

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

## 生产基线（Phase16.5 / 1.4.0历史）

- siteId=`b4ce07ff-8563-4765-8e88-077edea2cff1`，main／allowedBranches=[main]。
- 2026-10-27本次改动（素材随站点、删除全部仅本机提示、移除本机中间件）已部署：`f58f74e` → deploy `6adf84badcb4c6d30dbb732b` ready，为当前published deploy。
- 2026-10-26T16:32Z手动触发main `b8d4ae9`构建；deploy `6adf809080828dd244407ea1` ready，正式站1.4.0。随后`302ad10`自动部署，deploy `6adf82734bab76816e41f822` ready，为当前published deploy。此前三个因额度跳过的deploy（`6adf79c8…`、`6adf7a58…`、`6adf7ab9…`）保留为历史，不是代码失败。
- 当前线上产物：`index-DMBujzdO.js` SHA256 `8edeede3e879bed9ae8914f29faff6ee3698d664f3403255a641597f88042d7a`；`index-C3ss8dsB.css` SHA256 `eca1f6648128ff4e638d5438cd298a2c480049f4c69d6a11d449fe26228ce53a`；`lighting-DIHbRveT.js`678.75kB／gzip189.35kB。两者均与本地dist一致；`/pet-assets/qkiana/`6个文件HTTP 200且与本地逐字节一致。
- 账号true／true、匿名data／反馈401、写生产0；旧1.3.2基线JS `index-CafOSreC.js`／CSS `index--fbumSg6.css`已被取代。

## 发布记录／已核验（Phase16.5历史）

- `node scripts/verify-live.mjs --match-dist --pets`通过：JS／CSS SHA256与dist一致、账号true／true、匿名data／反馈401、简中／德语320px正常、版本说明v1.4.0、Focalors与Kiana均真实渲染、小小舞台测试标识与署名保留、错误框不再出现、“5张贴图”等移除文案不存在、6个素材HTTP 200且逐字节一致、无页面错误、写入尝试0。
- 2026-10-26的额度阻塞已解除；不新建站点、不绕过计费。
- 本次部署后已运行`node scripts/verify-live.mjs --match-dist --pets`，Kiana真实加载、错误框不再出现、6个素材可访问、账号保护及写入0均通过。

## 上轮下一步（历史）

1. 本轮已上线并核验完成，无待部署项。后续如再改宠物界面，沿用test→main→Production并复跑`verify-live --pets`。
2. 最终记录提交用`[skip netlify]`同步test与main，避免重复构建。

活跃子agent／后台任务：无。阻塞：无（Netlify额度已恢复，1.4.0已上线）。恢复优先依次读PLAN、STATE、AGENT、AGENT_LIMITS，再读本步骤源码与验收。
