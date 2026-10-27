# 当前进度与续接断点

更新时间：2026-10-27。

## 当前 Phase19 / 1.6.0：已上线并核验

- 用户授权四项完善、同步两份说明书，测试后直接推main及现有公网；无子agent授权，不操作生产业务／账号／密码。已依序读取项目规则，test起点1892f46；原未跟踪Pets素材不纳入。
- 已完成：高级配置编辑／新增同时滚动内部advanced-body及dialog至顶并聚焦；顶层视口浮动提示（错误保持、同文成功重新计时、存储恢复可重开）；仅等待标题右侧按钮改为“新建等待记录表”，弹窗及其余起点表述保持。
- 详细免模式密码进入；ViewerPassword保留开关／改密，新增院校、专业、难度、优先度四个独立隐藏项，默认全选。lib/detailAccess执行服务端／本地投影，脱敏简称／英文／URL／相关指标，重映射ID，覆盖等待／阶段表／日历／详情。受限者无完整备份，指标隐藏后排序回退；密码解锁仅只读。
- 设置按账号隔离，严格校验／CAS／旧查看epoch失效；旧文档读默认而不主动写库。账号登录及Offer白名单保持。备注、金额和自定义文字可公开且不自动脱敏，已在设置／用户说明／管理员说明明确。1.6.0五语言与根目录文档均已更新。
- 关键变更：server/{handler,accounts}.ts、lib/{detailAccess,auth,cloud}、useCloudData、App、DetailUnlock／DetailVisibilityContext／PopupNotice、ViewerPassword／AdvancedAdmin／WaitingPanel／ProgramTable／Dashboard及其它表单提示；新增projection单测和sensitive-detail浏览器，更新三套旧用例、持久化与上线核验脚本。
- 最终验证全过：252单测（16文件）、本地89/89（最终独立单worker5.4分钟）、云端14/14、账号15/15、build/typecheck、Function打包／静态隔离、preview／pets-preview／accounts-preview／cloud-proxy、启动器13/13、uv Excel22条、audit生产依赖零漏洞。两个完整本地后台sh_17cae06b0001pqH7unq0sSdZG1和sh_17cbc84ba001h4GIpi20qy60Ik均已完成。
- 新覆盖含16种字段组合、旧v1不恢复隐藏名称、非法／损坏配置、会话／CAS／不改业务时间、本地grant失效、真实视口浮窗／编辑定位、两份说明实际五语言320px和pageerror0、账号隐藏项隔离及跨服务浏览器重启持久化。已查看德语320px截图，无横溢。
- 初期问题均已修：占位schoolCode为空不合原校验、内部滚动区遗漏、旧认证／文案预期、保存未等待完成的测试竞态；一次120秒工具超时已以无限时限完整重跑。未放松权限／密码强度／测试超时；既有npm／Vite loader／大包警告及无WebGL预期诊断保留。
- 最终dist JS index-BAoAR2od.js736.04kB/gzip244.11kB，SHA256 `565c6f6c87c04d0c6c2336cba21347d5f324d6630356b58d5abc52698032210f`；CSS index-B4tjSWCD.css45.45kB，SHA256 `eed5b0b15bb5873a47a738db3455c2c9d83f173e4ac9e5b485a4527902f80c67`。
- 生产基线：siteId b4ce07ff-8563-4765-8e88-077edea2cff1，main／allowed=[main]，1.5.0 deploy6ae04076b986201c6d81e1b2 ready，commit776def9。verify-live --pets只读通过：原JS/CSS哈希、两模型、简中／德语320px、账号true／true、匿名data／反馈401、错误0、写入0。远端main/test仍1892f46。
- 已明确暂存54文件，cached diff --check通过；54候选＋dist共61文本高置信凭据／冲突／机器路径扫描无命中，排除路径及资产变更0（无Pets／DOCX／环境／会话／构建产物）。不作绝对无秘密保证。
- 54文件应用提交c9f86e9已先push test；其后再次CLI及verify-live --pets确认生产仍1.5.0原deploy／哈希／保护、写入0。main已从1892f46快进至c9f86e9并正常push，无force；当前分支main。
- Netlify watch成功，Production `6ae07452fd9e56f09aa5b9e0`为published ready，commit=`c9f86e98c234d5190e8f9ff0e0d1e1f561e702e6`，原siteId／main／allowed=[main]保持。
- verify-live --match-dist --pets通过：JS/CSS与上述dist一致，1.6.0发布说明、公开详细／四字段／解锁／受限备份及自由文本边界手册、简中／德语320px、10模块／条款／致谢、舞台入口及两模型／署名／测试标识均正常；账号true／true、匿名data／反馈401、错误0、写入0。未用真实账号登录或操作生产业务／密码／开关。
- 下一步：功能、验证与上线均完成，无待开发／发布项；本次收尾记录用[skip netlify]同步test/main并回test，不自动启动新需求。
- 活跃后台任务／子agent：无。阻塞：无。

## Phase18 / 1.5.0：已上线并核验（历史）

- 用户授权实现并测试后推main和现有公网：单向向左走马灯、右侧收起“小小舞台”上下拖动、全模式非管理员说明书／使用条款／技术致谢、管理员说明及README徽章。无子agent授权；不动生产业务／账号／密码。
- 起点test/main=`937dfb5`，生产1.4.1应用`cf0ab70`／deploy `6ae02a79bf8111a5d8b42a39` ready。已有未跟踪Pets素材，新增用户`Pets/喬喀羅法則.docx`，均不纳入本轮。
- 已读取项目规则及相关源码，已本机读取DOCX。它是私人规则，包含敏感附录；只采用隐私保护第1／3／7–11条、私人财产数字资料授权及电子工具处理原则等相关节录，不公开原件／名单，不冒称国家法律。
- 已实现未验证：MarqueeText／styles改为双副本向左无缝循环（副本aria-hidden，减少动态不复制显示）；preferences新增兼容dockY，PetCompanion收起入口上下拖动／触控／键盘限位及改名；Information新增单一全局说明书与账号栏紧邻只读分享入口；main接入Provider；userManual.ts含10模块与末尾版权／隐私节录。.gitignore新增Pets DOCX排除。
- 已完成五语言说明书词典manual.ts、新舞台标签、旧测试选择器／动画方向断言、管理员指南补充、版本1.5.0／发布说明／README徽章和技术致谢。新增manual单测与manual-stage浏览器、账号栏说明书用例；smoke-pets增加dockY跨服务重启，verify-live增加新说明书／舞台只读验证且兼容旧站基线标签。
- build/typecheck通过，dist主JS index-DznO_8gc.js707.42kB/gzip234.48kB、CSS index-BkhcrVKT.css44.59kB。首轮单测229/230，唯一失败为旧管理员目录固定列表未加manual，已更新；手册翻译／新偏好单测均过。新功能浏览器7/8，五语言／320px内容和布局断言全部过，唯一失败为测试把/src/pets代码误认/Pets原件，已收窄根路径匹配。
- 新增舞台鼠标／触控／取消手势／键盘／限位／重载偏好、单向动画／减少动态均已通过；剩余完整复跑待执行。未commit/push；原DOCX及私人附录没有复制到公开文件。
- 修正预期后完整单测230/230（15文件）通过；独立账号说明书入口用例1/1通过（已登录位置紧邻只读分享、退出／分享／录取入口均单一可见，阅读不写数据）。Function打包／静态隔离、启动器13/13、uv Excel22条、npm audit --omit=dev零漏洞通过。
- 全量本地浏览器首轮单worker80/82，后台`sh_17beb34a50013Wj4qUWB6BBm8C`已结束；五语言说明书、单向动画／减少动态、模型及既有业务覆盖均通过。
- 云端浏览器14/14、账号浏览器14/14、最终pets-preview（含dockY跨服务／浏览器重启）／preview／cloud-proxy／accounts-preview全部通过。Netlify只读配置仍原main／allowed=[main]、1.4.1 published ready。
- 首轮2失败：1个既有跨页密码事件超时待无并行浏览器的完整复跑；新dock持久化测试在180ms防抖写入前JSON尚为null，已给poll回调加可选链使其真正等待目标值，不放宽最终断言或超时。下一步前台独立完整82项，不并行启动其他浏览器。尚未发布。
- 最终前台独立完整本地82/82通过（5.4分钟），上述两项通过，未改原安全断言／密码强度／超时。全部230单测、本地82／云端14／账号14、build、Function、preview／pets-preview／accounts-preview／cloud-proxy、启动器13、Excel22条及audit均通过。已查看德语320px说明书条款截图，无横溢。
- 最终dist JS index-DznO_8gc.js SHA256 `36b338134cbcf675b290e5f9f41256d91a16669f3d7f41adf8c281718c9a9700`；CSS index-BkhcrVKT.css SHA256 `4568fb36292f4fa33bc617a8bd9720be78c5a67f185cac8f0d3bc315167fb785`。verify-live语法通过，远端main/test仍937dfb5。
- 已明确暂存32个本轮文件，cached diff检查通过；候选文件高置信凭据／冲突／机器路径无命中，索引和dist共164文本扫描17个私人附录完整姓名模式无命中（扫描未打印身份）。Git索引及dist无DOCX，本轮无Pets／模型素材变更；不作绝对无秘密保证。
- 应用32文件已提交`776def9`并先push test；随后核验生产仍1.4.1原deploy／JS-CSS／保护状态，宠物首轮加载超时、原命令重试通过。main已快进并正常push`937dfb5..776def9`，无force，当前main。
- Production `6ae04076b986201c6d81e1b2`已ready且为published deploy，commit=`776def9f72f6b8318f277690b67a39351fc4005d`。原站点、main／allowed=[main]保持。
- verify-live --match-dist --pets已通过：JS／CSS匹配上述dist，1.5.0说明书10模块／版权条款／致谢、简中／德语320px、新舞台入口及键盘移动正常，两模型真实渲染／测试标识／署名保留，账号true／true、匿名data／反馈401、页面错误0、写入0。无真实账号操作、库迁移或凭据变更。
- 下一步：功能、验证、部署均完成，无待开发／发布项；本次收尾记录用[skip netlify]同步两分支并回test，不自动启动新需求。
- 活跃后台任务／子agent：无。阻塞：无。

## Phase17 / 1.4.1：已上线并核验（历史）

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
