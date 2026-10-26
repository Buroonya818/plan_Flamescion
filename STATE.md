# 当前进度与续接断点

更新时间：2026-10-27。

## 当前 Phase16.5 / 1.4.0与授权

- **Phase16.5 / 1.4.0已上线。** 代码实现、隔离验证及test→main上传完成后，Netlify额度恢复；main `b8d4ae9` 的生产构建成功（deploy `6adf809080828dd244407ea1` ready），正式站由1.3.2更新为1.4.0。未改计费／数据库／账号／密码／开关。无子agent授权。
- 用户随后要求：删除琪亚娜加载失败时整段“请在本机保留 Pets/QKiana…”说明。错误提示、重新邀请、顶部“仅加载本机素材”短提示与作者署名保留；QKiana原件／许可文件不改、不提交／打包。
- 起点test=`1ea50d0fb4ef661bd5d0607446564bc668e1157e`、main=`dce8853927f74670bf4cd34ca6b74f57b9223f3d`；代码提交`546d078`及后续收尾／本次说明删除提交均同步test与main，远端哈希以`git ls-remote`最终实查为准。工作区只有既有未跟踪Pets/TGA/截图，无用户应用代码改动。既有素材未上传或删除。

## 已实现及文件

- `PetCompanion.tsx`删除加载失败时的长段本机说明；`locales/pets.ts`移除对应五语言条目；`e2e/pet-partners.spec.ts`与`scripts/verify-live.mjs`改为断言“5张贴图”文字不存在。顶部短提示、错误框、重新邀请及署名未改。
- `src/pets/lighting.ts`仅琪亚娜再提亮；Focalors保持beta.3，happy/ecstatic满权重闭眼笑不变。`registry.ts`及`locales/pets.ts`删除三段指定credits说明，仍各保留1段作者署名；PetCompanion舞台“测试功能”未改。
- `OfferView.tsx`／`locales/messages.ts`空状态改“静待佳音...”及五语言，不改Offer判断／权限／用户原文。新增五语言320px无虚假Offer／不写存档浏览器覆盖；两宠物credits及测试标识断言。
- `scripts/experimental-deploy-guard.mjs`从全部拒绝改为仅BRANCH=main且CONTEXT=production通过，test／预览／未知环境仍拒绝。门禁5组合单测；本地npm run build不受影响。
- package／lock／information／五语言更新1.4.0，发布说明仍强调舞台测试功能。`scripts/verify-live.mjs`新增可选`--pets`只读检查：线上Focalors真实模型、测试标识、精简署名与QKiana缺本机素材降级；未访问真实账号明细／写生产。
- README／CHANGELOG／PET_EXPERIMENT／CLOUD_DEPLOY／PLAN／ACCEPTANCE更新本轮main授权及素材边界；旧STATE归档为`docs/archive/STATE-through-Phase16.5-pre-main.md`。

## 本轮验证

- `npm test`**216/216**（14文件）、build/typecheck通过；门禁5组合全部符合预期。未改后端业务逻辑。
- 说明删除后复跑`npm test`216/216、`npm run build`通过；`npx playwright test e2e/pet-partners.spec.ts -g "missing local"` 1/1通过。新dist主JS `index-ue05P1BW.js`637.76kB／gzip208.06kB，CSS `index-XEq6DRzt.css`不变；待推送后以Netlify构建产物复核。
- 当前dist：index-BBowTVZM.js638.79kB/gzip208.58kB、lighting-Bd2RpuEA.js678.75kB/gzip189.35kB，CSS index-XEq6DRzt.css不变；只原Focalors PMX＋3PNG，无QKiana原件。
- 本地浏览器**74/74**通过，琪亚娜进一步提亮／完全闭眼、两宠物精简署名及测试标识、录取空状态五语言320px无假Offer均通过；已查看琪亚娜待机／开心及德语录取空状态截图。
- 云端浏览器14/14、cloud-build、uv Excel22条、npm audit --omit=dev零漏洞通过；getSite复核仍原main／allowedBranches／published deploy ready。
- 账号浏览器13/13、最终pets-preview／preview／accounts-preview／cloud-proxy全部通过；实际本机琪亚娜／TGA／两种闭眼笑与服务／浏览器重启偏好、账号／反馈／等待设置隔离持久化验证通过，无生产请求。启动器13/13；所有后台任务均成功退出。
- 已明确暂存本轮25文件（含1份新归档），cached diff检查通过；索引165文件／151文本扫描无新私人路径、高置信凭据或冲突标记，仅既有归档项目路径示例与HEAD完全相同。QKiana资产0，Pets精确原Focalors4文件且本轮未改；main→候选差异仅本轮及已授权宠物实验，无后端业务改动。不作绝对无秘密保证。
- 构建保留既有npm／Vite native-loader／大包警告，不改密码强度／安全断言／超时。此前beta.3的215单测、73本地／14云端／13账号证据见归档与ACCEPTANCE，不能当本轮结果。

## 生产基线（1.4.0已上线）

- siteId=`b4ce07ff-8563-4765-8e88-077edea2cff1`，main／allowedBranches=[main]。
- 2026-10-26T16:32Z手动触发main `b8d4ae9`构建；deploy `6adf809080828dd244407ea1` **ready**，正式站1.4.0。此前三个因额度跳过的deploy（`6adf79c8…`、`6adf7a58…`、`6adf7ab9…`）保留为历史，不是代码失败。
- 1.4.0首次线上产物：`index-BBowTVZM.js`638.79kB／gzip208.58kB、`lighting-Bd2RpuEA.js`678.75kB。删除本机说明后本地新构建为`index-ue05P1BW.js`637.76kB／gzip208.06kB，CSS不变；待部署后以verify-live复核并补SHA256。
- 账号true／true、匿名data／反馈401、写生产0；旧1.3.2基线JS `index-CafOSreC.js`／CSS `index--fbumSg6.css`已被取代。

## 发布记录／待验证

- 说明删除提交推送test→main后将触发Production；需用`node scripts/verify-live.mjs --match-dist --pets`复核新资产、五语言320px、小小舞台测试标识、Focalors真实模型、QKiana错误框且不再含“5张贴图”、账号／保护状态与写入0。
- 若再次被额度拦截，按平台信息记录，不绕过计费。

## 下一步

1. 推送本次说明删除与文档更新到test，再fast-forward main；等待Production ready。
2. 部署成功后运行`node scripts/verify-live.mjs --match-dist --pets`，补记新资产SHA256、QKiana提示删除结果与写入0；然后同步最终STATE。

活跃子agent／后台任务：无。阻塞：无（Netlify额度已恢复，1.4.0已上线）。恢复优先依次读PLAN、STATE、AGENT、AGENT_LIMITS，再读本步骤源码与验收。
