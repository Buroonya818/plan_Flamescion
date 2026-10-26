# 当前进度与续接断点

更新时间：2026-10-26。

## 当前状态与授权

- **Phase16.3 / 1.4.0-beta.2实现及隔离验证完成，待直接仅推送test**。起点test=`ee2ee08`，main／origin/main仍`dce8853`，正式站1.3.2不变。用户要求保持测试功能标识；**不合main、不部署生产、不绕过实验部署阻断**。无子agent授权。
- 生产业务／账号／密码／保护／开关不动，不重复初始化／迁移，不用生产库测试，不读取真实私人明细。当前所有验证均隔离，线上只读核验写入尝试0。

## 实际已完成

- 芙卡洛斯适度增加环境光／主光及正面补光，保留白衣蓝色细节；模型改按中性位置框取景，避免未启用表情扩大框造成角色过小。已查看亮度截图。
- 新琪亚娜：独立HI挥手、开心小跳、超开心大跳、10秒原地蹦蹦舞、持续坐姿晃头／站起来；不是前一只的圆舞曲。独立台词／署名／动作集合／tap行为与暖色舞台，五语言和明确“测试功能”。动作过渡、有限动作结束恢复待机，坐下不被自动打断。
- 偶发自动互动：打开且待机时24–48秒随机尝试，避免连续同动作；可关闭且本机保存。手动操作45秒安静，“休息一下”60秒；拖动／打开dialog／页面隐藏／减少动态时不启动。显示页面后重新等待，不补播。旧偏好兼容。
- QKiana模型规则明确“请勿二配／禁止商用”，已向用户说明。模型5459顶点／175骨骼／51表情，使用本机原PMX及5贴图（含2TGA），不加载武器、不改原件。`.gitignore`排除`Pets/QKiana`；**代码及dist不含QKiana模型／贴图**。只在Vite开发／预览提供loopback、同源、GET/HEAD、6个精确allowlist素材路由，no-store／CORP，缺原件清晰提示。
- 主要变更：`src/pets/{types,registry,preferences,idle,lighting,pose,pmxModel,pmxScene,focalorsModel,focalorsScene,kianaModel,kianaMotion,kianaScene}`、PetCompanion及CSS、五语言／information、package／lock、Vite本机素材插件、单测／伙伴浏览器／dist-smoke及文档。未改后端业务逻辑。

## 已执行验证

- 最终build/typecheck通过；单测**214/214**。本地**73/73**（新伙伴5项＋原宠物7项均真实执行，未跳过），云端**14/14**，账号**13/13**。
- 首轮三套浏览器并行时，旧本地存储事件断言超过5秒、旧云端整例超过30秒；已检查快照显示保护提示正确，并以**原参数／原强度分别完整复跑本地73及云端14全部通过**。不提高超时、不降低安全断言。Host防护夹具改用raw HTTP（Node fetch会重写Host）；假时钟改在页面加载前安装。真实问题仅修复渲染取景、无贴图map警告及挥手遮脸；最后截图已查看。
- 最终`test:pets-preview`通过：4191独立浏览器＋生产相同CSP，真实本机琪亚娜／TGA／坐姿及选择／自动开关跨服务与浏览器重启保留；断言dist没有QKiana资产，素材路由跨源403／POST405；无生产请求。
- `test:preview`、`test:cloud-build`、`test:cloud-proxy`、`test:accounts-preview`全部通过；启动器13/13，uv Excel原22条核对通过；npm audit --omit=dev零漏洞。
- 当前实验产物：index-DYDPumuG.js637.53kB/gzip208.23kB；共享懒加载lighting-Bdb2Dsj0.js678.55kB/gzip189.30kB；独立focalorsScene／kianaScene及TGALoader小块，CSS index-XEq6DRzt.css。只有原Focalors PMX＋3PNG资产。保留既有npm／Vite大包警告；无WebGL测试中的预期诊断不视为实际运行错误。

## 生产只读基线／发布边界

- 推送前`git ls-remote`：main=`dce8853927f74670bf4cd34ca6b74f57b9223f3d`，test=`ee2ee0833ffad1cd54ee5bd33c7cb983a912f959`。
- siteId=`b4ce07ff-8563-4765-8e88-077edea2cff1`，生产main／allowedBranches=[main]，published deploy=`6adf55e2ae156c446265ff50` ready（此前main发布记录触发的1.3.2）。
- `verify-live.mjs`通过：线上JS index-CafOSreC.js SHA256 `a63e5705584924090845f318e388356a40c1641ab79104d45681c2443d798afd`，CSS index--fbumSg6.css SHA256 `7c15799c6cb72531468050b80a32c7a18a563f09aa2d82cf3807192e9a845917`；账号true／true，匿名data／反馈401，Edge简中／德语320px正常、写入尝试0。
- 当前dist是beta.2，**禁止部署或拿来--match-dist比较生产**。上轮beta.1／正式1.3.2证据见ACCEPTANCE及归档；不能把“测试功能”标识当作main发布授权。

## 未完成／下一步

1. README／CHANGELOG／PET_EXPERIMENT／ACCEPTANCE与归档索引已更新，36个本轮代码／测试／文档文件已明确暂存。`git diff --cached --check`通过；索引164文件／150文本敏感扫描无新私人路径、高置信凭据或冲突标记；唯一既有归档项目路径示例已确认与HEAD完全相同，未修改。不作绝对无秘密保证。索引QKiana资产0，Pets仅原Focalors4文件且本轮未改；用户其它Pets素材／TGA／截图保留原样。
2. 直接提交并仅push test；复核远端main仍dce8853、生产资产／保护／deploy保持，回填记录也只push test。最终停test。

无阻塞／待确认；活跃子agent／后台任务：无。未启停用户自管服务。恢复优先依次读取PLAN、STATE、AGENT、AGENT_LIMITS，再读本步骤源码与验收，不凭旧摘要猜测进度。
