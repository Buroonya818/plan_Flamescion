# 当前进度与续接断点

更新时间：2026-10-26。

## 当前状态与授权

- **本轮两批已完成**：Phase16.1 / 1.3.2正式发布；Phase16.2 / 1.4.0-beta.1实现／隔离验证并仅推test `1e2e4b6`，未合main、未部署实验。main/origin/main仍`dce8853`；当前test收尾保存核验记录，也只推test。无子agent授权。
- 生产库／账号／密码／保护／开关保持；不重复初始化或迁移，不用生产库测试、不读取真实私人明细。生产业务及凭据写入0。

## 16.1实际完成与验证

- 模式卡片桌面上移24px／手机8px；移除日历配色长句，保留任务文字／计数；等待标题为“美好即将抵达......”；等待与紧凑专业列使用按需中速单行往返走马灯，悬停／焦点暂停，减少动态可手动滚动。五语言及完整用户原文保留。
- 变更：MarqueeText、WaitingPanel／ProgramTable／Dashboard／三类ModeSelector、styles、词典／information、版本1.3.2、presentation浏览器测试、verify-live只读脚本及文档。原始Pets用户文件未改动、未暂存。
- 单测197/197；build/typecheck通过；本地61/61（新增4项）、云端14/14、账号13/13全部通过。cloud首轮通过但命令收尾超时，已完整复跑正常退出；夹具误用v1已改合法v2，未放宽校验。
- accounts-preview／preview／cloud-build／cloud-proxy全通过，启动器13/13、uv Excel22条核对通过。已查看等待／德语手机专业表／模式卡片截图；diff检查及132候选文件／122文本敏感扫描无匹配。

## 发布证据

- 起点`d05f9bb`；应用`ba4f490`、发布前核验`55de33e`先push test，再main快进push至`55de33e`，无force。test推送后实际核验旧生产deploy `6adeed2c551c6dc498214aed`及旧资产哈希未变。
- 完整Production部署`6adf54ec8392a15203720e23`已live／ready；siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`，main／allowedBranches=[main]。
- 线上JS `index-CafOSreC.js` SHA256 `a63e5705584924090845f318e388356a40c1641ab79104d45681c2443d798afd`；CSS `index--fbumSg6.css` SHA256 `7c15799c6cb72531468050b80a32c7a18a563f09aa2d82cf3807192e9a845917`均与dist逐字节相同。
- `node scripts/verify-live.mjs --match-dist`通过：首页200、账号true／true、匿名data／反馈401；Edge简中／德语320px账号登录及1.3.2版本弹窗正常，无横溢／页面错误／非GET-HEAD尝试，截图`test-results/live-1.3.2.png`。详细验收见ACCEPTANCE，上版已归档。

## 16.2实际完成与验证

- `src/pets`注册表／类型／本机偏好／原创18秒参考舞蹈／PMX场景、PetCompanion组件／CSS、五语言词典、main入口、package/lock1.4.0-beta.1、Netlify误部署阻断、单测／浏览器／dist-smoke及PET_EXPERIMENT等说明。
- 真实用户模型16,471顶点／586骨骼／65表情，只引用原PMX和3PNG；原文件未改写，启用“腰を隠す”腰部修正。作者署名和参考来源已在页面及文档保留；不是官方原版动作／音乐，无完整MMD物理。
- 默认关闭，右侧开启，打开后入口让位避免遮挡面板X；支持鼠标／触屏拖动、方向键微调、轻点／Enter抚摸、圆舞曲／下午茶／鼓励／停止。关闭释放GPU，隐藏暂停、减少动态静态姿态；加载失败／无WebGL2／context-loss只影响宠物，可重试。仅本机`flamescion.pet.v1`，不读写申请／账号／后端。
- 最终单测204/204，build/typecheck通过；本地68/68（宠物7项）、云端14/14、账号13/13；accounts-preview、cloud-proxy、最终cloud-build、preview与pets-preview均通过；启动器13/13、uv Excel22条、npm audit --omit=dev零漏洞。
- 最终dist：index-BRUS7Mwy.js623.13kB/gzip201.42kB，懒加载focalorsScene-CvAJKX3F.js673.00kB/gzip187.02kB，CSS index-BsxTt8O1.css；独立4191＋生产同样CSP及服务／浏览器重启验证通过，无生产请求。已查看最终光照／舞蹈／德语减少动态截图。
- 已修过曝、入口与关闭遮挡、触控捕获后未合成click；3项旧PBKDF并行CPU超时以原强度／原参数独立复跑通过；smoke首轮ANSI就绪解析已修；无降低安全断言。
- diff暂存检查及151候选文件／137文本敏感扫描无匹配，精确4个Fukaluosi资产；应用`1e2e4b6`已仅push test。Git一次TLS握手失败原命令重试成功，未降低TLS校验。

## 宠物推送后隔离核验

- 远端main=`dce8853927f74670bf4cd34ca6b74f57b9223f3d`，test=`1e2e4b6da352946e341a9e24853020c8f7c09404`；origin/main中指定宠物源码／资产／实验阻断脚本均不存在。
- 当前published Production=`6adf55e2ae156c446265ff50` ready；getDeploy已实际确认main、production、commit=`dce8853`，13:30Z自动构建／发布（早于宠物开发，为正式发布记录提交触发的同版构建）。不是宠物test部署。
- `node scripts/verify-live.mjs`在test推宠物后重跑通过：仍1.3.2的index-CafOSreC.js／index--fbumSg6.css及上述正式SHA256；账号true／true，匿名data／反馈401，Edge简中／德语320px正常，无页面错误／写入尝试。首次fetch ECONNRESET原命令重试成功。
- 当前dist是1.4.0-beta.1实验产物，不与生产比较／上传；正式生产哈希用上文保存证据，线上脚本不带--match-dist。Netlify实验构建保持硬阻断。

## 未完成／下一步

1. 本轮无待开发／验证／部署项；此隔离核验记录仅push test并最终核查Git状态，停在test。其他用户Pets／TGA／说明截图保持未跟踪原样，不删除或整目录提交。
2. **不得merge test到main或部署实验dist。** 后续正式发布宠物需新用户授权与素材许可核实，不能把本轮test实现当成授权。

无阻塞或待确认；活跃子agent／后台任务：无。未启停用户自管服务。恢复先依次读取PLAN、STATE、AGENT、AGENT_LIMITS；再读本步骤文件，不凭旧摘要猜测进度。
