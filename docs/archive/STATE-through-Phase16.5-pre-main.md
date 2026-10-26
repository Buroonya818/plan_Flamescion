# 历史断点：Phase16.3–16.5 main上传前

更新时间：2026-10-26。

## 当前状态与授权

- **Phase16.5 / 1.4.0进行中（最新授权）**：琪亚娜再提亮、删除三段宠物页面说明、录取空状态改“静待佳音...”；用户明确本部分所有改动可上main，覆盖旧仅test限制，小小舞台“测试功能”不变。起点test=`1ea50d0`、main=`dce8853`；先test验证／推送再main，main沿用现有Netlify自动发布，不额外手工部署／改站点设置，无子agent授权。
- QKiana本机素材／不再分发边界不变，仅删除指定UI文案、保留署名及原始许可文件。已完成registry三段credits及翻译删除、琪亚娜再提亮、OfferView空状态与五语言更新、版本1.4.0；小小舞台测试标识未改。部署门禁只允许BRANCH=main且CONTEXT=production，test／预览／未知环境仍拒绝；5种组合单测通过。
- 本轮`npm test`216/216、build/typecheck通过。新产物index-BBowTVZM.js／lighting-Bd2RpuEA.js，CSS不变，dist仍仅原Focalors4素材。已补两宠物credits仅1段／署名与测试标识浏览器断言，录取空状态五语言320px无伪造数据回归待运行。下一步完整本地／云端／账号／dist回归、更新当前发布文档与上传前扫描，再test→main。尚未提交／上传本轮，无后台任务。
- **Phase16.4 / 1.4.0-beta.3已完成验证并仅推test，应用`d56d186`**：两角色再提亮、琪亚娜开心／超开心完全闭眼。起点test=`1afd10c`，保留测试标识／本机受限素材；main／生产不动，无子agent授权。
- 已核对现有光照及实际PMX眼部顶点：开心笑眼原0.35、超开心0.7且叠加“微笑”。现已把两动作笑眼设为1并明确眨眼／微笑为0，保留嘴部“にこり”及跳跃差异；过渡／减少动态同样生效。两角色环境光／主光／正面补光均上调，原模型／贴图不动。新增全程闭眼单测、实际mesh表情权重浏览器及dist断言，更新beta.3与五语言说明。
- 本轮已验证：`npm test`215/215、build/typecheck、本地浏览器73/73、云端14/14、账号13/13、`test:pets-preview`／`test:preview`／`test:cloud-build`均通过。真实琪亚娜动画／减少动态下实际mesh笑眼权重1、眨眼／微笑0，回待机复原；已查看两角色新亮度、开心／超开心完全闭眼截图。最终dist生产同CSP／本机模型／TGA／重启偏好／受限素材不打包检查通过。当前产物index-DWbsO4Cc.js、lighting-Bd5rlwWC.js，CSS不变。后台回归任务均已成功退出，无活跃任务。
- 16个本轮代码／测试／文档文件经diff --cached --check；索引164文件／150文本敏感扫描无新私人路径、高置信凭据或冲突标记（既有归档项目路径示例与HEAD完全相同）；QKiana资产0、Pets仅原4资产且未改。应用`d56d18694e9349fe0c50f83008cc2f1cd237b458`已无force仅push test，远端实查匹配；main仍完整dce8853927f74670bf4cd34ca6b74f57b9223f3d。
- beta.3推送后getSite仍main／allowedBranches=[main]、published deploy 6adf55e2ae156c446265ff50 ready；verify-live通过，上方正式1.3.2 JS／CSS SHA256不变，账号true／true、匿名data／反馈401、简中／德语320px正常、写入尝试0。当前仅test保存收尾记录，准确记录提交见git log，不改应用、不部署生产。
- **Phase16.3 / 1.4.0-beta.2已实现、隔离验证并仅推送test，应用提交`6c2d669`**。起点test=`ee2ee08`，main／origin/main仍`dce8853`，推送后正式站1.3.2及保护状态不变。页面保留测试功能标识；**未合main、未部署生产、未绕过实验部署阻断**。无子agent授权。
- 生产业务／账号／密码／保护／开关不动，不重复初始化／迁移，不用生产库测试，不读取真实私人明细。当前所有验证均隔离，线上只读核验写入尝试0。

## Phase16.3实际完成（上轮beta.2）

- 芙卡洛斯适度增加环境光／主光及正面补光，保留白衣蓝色细节；模型改按中性位置框取景，避免未启用表情扩大框造成角色过小。已查看亮度截图。
- 新琪亚娜：独立HI挥手、开心小跳、超开心大跳、10秒原地蹦蹦舞、持续坐姿晃头／站起来；不是前一只的圆舞曲。独立台词／署名／动作集合／tap行为与暖色舞台，五语言和明确“测试功能”。动作过渡、有限动作结束恢复待机，坐下不被自动打断。
- 偶发自动互动：打开且待机时24–48秒随机尝试，避免连续同动作；可关闭且本机保存。手动操作45秒安静，“休息一下”60秒；拖动／打开dialog／页面隐藏／减少动态时不启动。显示页面后重新等待，不补播。旧偏好兼容。
- QKiana模型规则明确“请勿二配／禁止商用”，已向用户说明。模型5459顶点／175骨骼／51表情，使用本机原PMX及5贴图（含2TGA），不加载武器、不改原件。`.gitignore`排除`Pets/QKiana`；**代码及dist不含QKiana模型／贴图**。只在Vite开发／预览提供loopback、同源、GET/HEAD、6个精确allowlist素材路由，no-store／CORP，缺原件清晰提示。
- 主要变更：`src/pets/{types,registry,preferences,idle,lighting,pose,pmxModel,pmxScene,focalorsModel,focalorsScene,kianaModel,kianaMotion,kianaScene}`、PetCompanion及CSS、五语言／information、package／lock、Vite本机素材插件、单测／伙伴浏览器／dist-smoke及文档。未改后端业务逻辑。

## Phase16.3验证（上轮beta.2）

- 最终build/typecheck通过；单测**214/214**。本地**73/73**（新伙伴5项＋原宠物7项均真实执行，未跳过），云端**14/14**，账号**13/13**。
- 首轮三套浏览器并行时，旧本地存储事件断言超过5秒、旧云端整例超过30秒；已检查快照显示保护提示正确，并以**原参数／原强度分别完整复跑本地73及云端14全部通过**。不提高超时、不降低安全断言。Host防护夹具改用raw HTTP（Node fetch会重写Host）；假时钟改在页面加载前安装。真实问题仅修复渲染取景、无贴图map警告及挥手遮脸；最后截图已查看。
- 最终`test:pets-preview`通过：4191独立浏览器＋生产相同CSP，真实本机琪亚娜／TGA／坐姿及选择／自动开关跨服务与浏览器重启保留；断言dist没有QKiana资产，素材路由跨源403／POST405；无生产请求。
- `test:preview`、`test:cloud-build`、`test:cloud-proxy`、`test:accounts-preview`全部通过；启动器13/13，uv Excel原22条核对通过；npm audit --omit=dev零漏洞。
- 当前实验产物：index-DYDPumuG.js637.53kB/gzip208.23kB；共享懒加载lighting-Bdb2Dsj0.js678.55kB/gzip189.30kB；独立focalorsScene／kianaScene及TGALoader小块，CSS index-XEq6DRzt.css。只有原Focalors PMX＋3PNG资产。保留既有npm／Vite大包警告；无WebGL测试中的预期诊断不视为实际运行错误。

## 生产只读基线／发布边界

- 推送前`git ls-remote`：main=`dce8853927f74670bf4cd34ca6b74f57b9223f3d`，test=`ee2ee0833ffad1cd54ee5bd33c7cb983a912f959`。
- siteId=`b4ce07ff-8563-4765-8e88-077edea2cff1`，生产main／allowedBranches=[main]，published deploy=`6adf55e2ae156c446265ff50` ready（此前main发布记录触发的1.3.2）。
- `verify-live.mjs`通过：线上JS index-CafOSreC.js SHA256 `a63e5705584924090845f318e388356a40c1641ab79104d45681c2443d798afd`，CSS index--fbumSg6.css SHA256 `7c15799c6cb72531468050b80a32c7a18a563f09aa2d82cf3807192e9a845917`；账号true／true，匿名data／反馈401，Edge简中／德语320px正常、写入尝试0。
- 当前dist是beta.3，**禁止部署或拿来--match-dist比较生产**。旧beta／正式1.3.2证据见ACCEPTANCE及归档；不能把“测试功能”标识当作main发布授权。

## Phase16.3上传与推送后核验（上轮beta.2）

- README／CHANGELOG／PET_EXPERIMENT／ACCEPTANCE与归档索引已更新，36个本轮代码／测试／文档文件经`git diff --cached --check`通过；索引164文件／150文本敏感扫描无新私人路径、高置信凭据或冲突标记；唯一既有归档项目路径示例已确认与HEAD完全相同，未修改。不作绝对无秘密保证。索引QKiana资产0，Pets仅原Focalors4文件且本轮未改；用户其它Pets素材／TGA／截图保留原样。
- 应用`6c2d6692909efa87562fd65dc35734f32f7dd851`已通过`git push origin HEAD:refs/heads/test`上传，无force；远端test实查匹配，远端main仍完整`dce8853927f74670bf4cd34ca6b74f57b9223f3d`。`git ls-tree origin/main`核查指定宠物源码／素材／实验阻断脚本为空。
- 推送后Netlify只读getSite仍为main／allowedBranches=[main]，published deploy=`6adf55e2ae156c446265ff50` ready。`verify-live.mjs`第一次TLS连接重置、原命令重试通过：上方正式JS／CSS及SHA256未变、账号true／true、匿名data／反馈401、简中／德语320px浏览器正常、写入尝试0。
- 本次收尾仅保存上述核验记录到test，准确记录提交见git log；不再更改应用，不进入main或部署生产。

## 未完成／下一步

Phase16.4已完成；当前继续上方Phase16.5新授权，先test验证再上传main及核验现有自动发布。main授权不扩大QKiana素材再分发许可，原资产仍不提交或打包。

无阻塞／待确认；活跃子agent：无；后台任务见顶端当前Phase16.4记录。未启停用户自管服务。恢复优先依次读取PLAN、STATE、AGENT、AGENT_LIMITS，再读本步骤源码与验收，不凭旧摘要猜测进度。
