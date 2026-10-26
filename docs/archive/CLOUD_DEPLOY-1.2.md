# 历史部署说明 · 1.2.0（请使用根目录最新说明）

目标网站：**https://kiana-planflamescion-applymaster.netlify.app/**

## 当前发布与 `test` 试用边界

- **当前发布为1.2.0，账号层默认关闭；已完成test提交、main快进与Production部署`6ade14fefcefef4f46fc542c`。** 现有1.1.0云库和单存档入口保持；真实旧库绑定／复制和密码选择仍由用户后续手动操作，详见仅仓库维护文档[`ACCOUNT_MAINTENANCE.md`](ACCOUNT_MAINTENANCE.md)。
- 本次main推送触发的Netlify Git自动构建被平台以“Unrecognized Git contributor”阻止，并非代码构建失败；上述Production部署通过CLI完成。若以后依赖Git自动构建，需先验证提交邮箱／Netlify账户成员身份；日常更新也可继续使用本机CLI部署。
- 本机账号试用使用`npm run dev:accounts`与5175独立持久化库，不是5173默认生产代理。仅服务器`FLAMESCION_ACCOUNTS=1`才启用账号层，所有者初始化需要`ACCOUNT_SETUP_TOKEN`、原管理密码及手动设置的新登录密码；当前不改生产环境变量。
- 账号层正常入口仍需账号登录；beta.2新增`?view=用户名`只读分享，无需账号登录，只提供详细／录取。详细保护开启时须该用户查看密码，关闭后持链接者可读完整备注、金额及备份；录取始终仅安全投影，分享没有管理入口或写权限。旧`?share=用户名`Offer链接保留兼容。下文单存档操作描述仅适用于正式1.1.0或账号开关未启用的部署。

- 1.1.0已于2026-10-25发布，应用`f7b6471`／发布提交`5244010`，Netlify Production部署`6addf6949fbea6b21adba0b6`为ready。入口`index-BlavOMMr.js`的SHA256为`209fe2bcc6e0993e6db2bc6a467cc39d0263b52a4b9b5d76036c6facff672be7`，与验收构建一致；initialized／detailPasswordSet／detailPasswordRequired均true，匿名data401，线上入口眼睛实测通过。
- 已只读核验关联仓库与`repo_branch=main`、`allowed_branches=[main]`；test先推送后旧生产ID／资产哈希／401都不变。仓库无GitHub Actions部署工作流。若今后改构建分支配置，须重新核对；应用数据库仍不因分支自动隔离。
- 访问密码新增可选开关，**部署默认保留开启**：旧库缺字段也按开启。只有管理员用管理密码保存并确认公开风险后才关闭；关闭将允许匿名读取完整进度、备注、金额和备份，写入始终管理认证。重新开启需先设查看密码，并轮换查看epoch。不把生产网站作为关闭开关的测试环境。

- Phase12已于2026-10-25按用户授权合并／推送main（应用提交`c3852ca`）并部署，Netlify deploy ID为`6addc885a0de37f9dabe494a`。生产入口`index-Cq7N_wPL.js`的SHA-256与验收构建一致；status仍initialized=true、detailPasswordSet=true，匿名data返回401。

- 分支不等于独立数据库。不要把测试分支的本机云端模式或 Deploy Preview 当作隔离库；默认仍指向既有 site。预览禁止写生产库的检查保持不变。
- Phase14的1.1.0已完成发布；其自动发布授权不延伸至本次账号更新。分支不能隔离数据库；语言偏好不写库，高级配置使用schemaVersion2，Phase11及更早代码不支持。
- 未来决定上线时先导出 v1 备份并保留 v2 备份；必须同时更新前端和 Functions，不重新初始化云库／密码。回退旧代码需要受控恢复旧 v1 数据，不能只回滚前端后继续写 v2。
- 本次注册／多账号已在test实现，默认关闭，不代表真实Kiana／test已迁移。不要按下文单存档首次迁移步骤重建既有库，也不要在账号迁移后直接关闭账号层或回退旧版来排障。

完整前后端已部署到上述既有站点，**未执行原浏览器迁移、应用管理员登录或业务数据写入**。统一需求见PLAN。下方保留以后重新部署步骤；初始化／迁移章节仅用于尚未上云的情况，不要重复首次设置。

## 正式单存档版本重新部署：已有云库（本次账号test不要执行）

1. 先用当前管理员登录，导出一份申请 JSON 备份。不要清空浏览器或 Netlify Blobs；不要新建网站。
2. 使用 Node.js 24（最低 22.12），在 PowerShell 执行：

   ```powershell
   Set-Location "D:\Working Objects\plan_Flamescion"
   npm install
   npx netlify-cli@latest login
   npx netlify-cli@latest link --name kiana-planflamescion-applymaster
   npx netlify-cli@latest status
   ```

   首次运行 `npx` 如询问是否安装 CLI，输入 `y`。`login` 在浏览器登录你的账号；`link --name` 直接链接指定的现有项目，不创建新站点。若账号无权限，请先切换到该项目所属账号／团队，不要另建站点代替。`status` 必须确认目标为 **https://kiana-planflamescion-applymaster.netlify.app/**，再继续。
3. 在同一终端部署生产版本：

   ```powershell
   npx netlify-cli@latest deploy --prod --context production
   ```

   最新 CLI 默认先构建，此命令使用 Production 环境，按根目录 `netlify.toml` 执行 `npm run build`，发布 `dist` 并打包 `netlify/functions`；不使用旧版的 `--build` 参数，也不加 `--no-build`。无需单独上传 `dist` 或先建立 Git 仓库。等待 CLI 报成功并核对生产 URL。不要将含私人 JSON 的整个项目目录拖到静态上传入口。
4. 在 Netlify 的 Functions 页面检查存在 **planner**，再打开：

   ```text
   https://kiana-planflamescion-applymaster.netlify.app/api/cloud?action=status
   ```

   - 返回 JSON 且 `"initialized":true`：原云库仍在。`"setupAvailable":false` 可以是正常状态，不需要重新添加初始化令牌；未登录时 `"authenticated":false` 也正常。
   - `"detailPasswordSet":false`：用原管理密码登录后点「设置查看密码」。若已为 true，可继续使用原查看密码，无需重置。
   - `"initialized":false`：尚未初始化，按下文第 2、4 节完成首次迁移；已有本地进度时不要先创建空库。若此前确定已迁移而这里变为 false，先排查是否链接错了 site，不要直接初始化。
   - HTML／404：检查是否仅部署了静态文件、`planner` 是否打包成功；503：检查 Function 日志及 Blobs 配置，不要删除数据库排障。
5. 打开原网站并刷新（旧页面可 `Ctrl+F5`），使用**原管理员密码**核对进度。需要时设置独立查看密码；在「录取状态 → Offer → 录取日期」补填实际日期。再用另一浏览器／设备验证详细只读与大字日期。

**普通重新部署不运行 `cloud:setup-token`，不执行首次迁移，不重建／清空云库，也不为两种密码新增环境变量。** 同一 site 使用站点级 Blobs，更新前后端不会重置数据和原密码。若以下步骤失败，先保留错误信息并排查，不用初始化或清空来“修复”。

## 本轮追加：详细查看密码与录取日期

- **详细模式默认需独立查看密码**；管理员可主动关闭保护。保护开启时完整API鉴权，关闭后允许匿名只读；查看密码／降级只读会话都不能写数据或修改设置。
- 部署新版完整前后端后，用原管理员密码登录，点击 **设置查看密码**，验证管理员密码并设置／确认新的查看密码（不能与管理员密码相同）。旧云库无需重新初始化；未设置查看密码时只关闭详细访问，管理员及大字仍可用。
- 管理员可用同一入口重置查看密码，无需知道旧查看密码；旧查看会话失效，管理员密码和业务数据不变。本地查看密码已设置时，首次迁移会一同保留。
- **大字模式仍公开 Offer 院校、专业、录取日期和修改时间**。录取日期在管理员的「录取状态 → Offer → 录取日期」手动填写；与计划日期分开，旧记录未填时显示「录取日期未设置」，不会自动猜日期。
- 如果已完成 Phase 10 上线，只需重新部署后设置查看密码／补录日期；不要再次初始化或清空数据库。不需要为查看密码新增 Netlify 环境变量，也不要把它写进源码。

## 0. 先了解公开范围

- 详细默认需要查看密码，管理始终需管理密码；关闭详细密码后所有访问者可读取／导出完整申请信息，但不能编辑。管理员退出到详细时免查看密码，服务端撤销原管理会话并签发独立只读会话。
- 大字模式不需要密码，任何访问者都能看到当前 Offer 的院校、专业、录取日期及信息更新时间；不公开备注、金额或其他申请状态。
- 数据和密码派生值由 Netlify Blobs 保存，只有服务端能直接访问数据库。公开 API 和申请 JSON 不包含密码派生值或会话令牌；浏览器仅收到 HttpOnly 会话 Cookie。
- 无额外第三方数据库账号。Functions、Blobs 的用量／免费额度和可能费用以你自己的 Netlify 账户为准，请设置用量提醒；本项目不会代你购买套餐。

## 1. 首次上云：安装更新并备份原进度

在项目目录运行一次：

```powershell
npm install
npm run build
```

使用一直填写进度的**同一个浏览器**，访问原地址 **http://127.0.0.1:5173**，先登录本地管理员「导出备份」。保留此 JSON，不要把它放到 `public/`、`dist/` 或公开 Git 仓库。本项目已忽略 `Flamescion-*.json`，不会自动读取根目录私人备份。

## 2. 仅首次初始化：在现有 Netlify 站点添加令牌（手动）

**已有云库跳过本节及第 4 节。** 令牌只保护首次创建数据库，不是管理员或查看密码。

1. 在本机运行：

   ```powershell
   npm run cloud:setup-token
   ```

   它会生成一个随机初始化令牌，只打印在你的终端，不写项目文件。**这是初始化令牌，不是管理员密码。**不要把它发到聊天、Git 或网页源码。

2. 登录 Netlify，进入你现有的 `kiana-planflamescion-applymaster` 项目。
3. 在 **Project configuration → Environment variables** 新增：
   - Key：`CLOUD_SETUP_TOKEN`
   - Value：上一步生成的 64 位随机值
   - 作用域：包含 **Functions**（如账户界面仅提供全部作用域，也可以）；环境选择 **Production**。
4. 不要使用 `VITE_CLOUD_SETUP_TOKEN` 等 `VITE_*` 名称，那会把秘密打进网页。此项目不需要 Supabase URL、数据库服务密钥或 Netlify Token 放入前端。

站点域名保持当前地址时，其他环境变量不需要配置。若将来更换正式域名，Functions 中的 `FLAMESCION_SITE_ORIGIN` 需设为新的完整 HTTPS 来源，本机 `.env.local` 中的 `FLAMESCION_CLOUD_URL` 也需同步；当前不要更改它们。

## 3. 部署完整项目，不能只拖 dist（手动）

必须同时部署前端和 Netlify Functions，`netlify.toml` 已提供构建与 Functions 路径。普通的拖放 `dist` 静态上传**不会安装云端 API**。

### 方式 A：连接 Git 自动构建（长期使用推荐）

把代码放入你自己的私有 Git 仓库，保留 `package.json`、`package-lock.json`、`src/`、`server/`、`netlify/functions/`、`netlify.toml`、Vite 配置、`index.html`、`public/`、`bg.jpg` 等项目源码。不要提交 `.env*` 私密值、`.netlify/`、浏览器存档、私人 JSON 或 `node_modules/`。

本项目使用 **npm + package-lock.json**。旧 `pnpm-lock.yaml` 缺少当前云端依赖，只保留本机并已忽略，不提交，避免 Netlify 根据旧锁误选 pnpm。`.gitignore` 同时排除根目录私人 JSON（仅允许 package／package-lock／tsconfig）、备份目录、测试报告／会话、密钥和本机 `opencode2.ps1`；安全的 `.env.example` 可以提交。忽略规则不代替提交前检查，已被 Git 跟踪的文件也不会仅因新增规则自动移除。

源码已上传到 GitHub 私有仓库 **[Buroonya818/plan_Flamescion](https://github.com/Buroonya818/plan_Flamescion)**，生产源码分支为 **main**；已核对私有状态及远程文件清单，实际记录见 `STATE.md`。上传代码不会自动把已有浏览器存档或云库上传 GitHub，也不代表 Netlify 已连接／部署。

在**现有 Netlify 项目**中连接仓库／配置构建：

- Build command：`npm run build`
- Publish directory：`dist`
- Functions directory：`netlify/functions`
- Node：24（配置文件已指定）

在现有 Netlify 项目的 **Project configuration → Build & deploy → Continuous deployment** 中选择 **Link repository / 连接仓库**（界面名称可能略有差异），授权 GitHub 应用访问该私有仓库并选择生产分支 `main`。项目根目录作为 Base directory；上述构建和 Functions 配置以仓库中的 `netlify.toml` 为准。已有云库不添加初始化令牌、不重复迁移；仅首次上云时才按第 2、4 节配置令牌／迁移。

保存环境变量后发起新的 Production 部署。不要另外新建网站，否则数据库会属于另一个 site。

### 方式 B：从本机 CLI 部署到现有站点

在项目目录运行并根据提示在浏览器登录你的 Netlify 账户：

```powershell
npx netlify-cli@latest login
npx netlify-cli@latest link --name kiana-planflamescion-applymaster
npx netlify-cli@latest status
npx netlify-cli@latest deploy --prod --context production
```

`link --name` 链接现有 `kiana-planflamescion-applymaster`，不创建站点；`status` 核对目标 URL 正确后才执行部署。账户若有多个团队，请使用该网站所属账号／团队。CLI 会在本机保存登录凭据，不要把其配置或令牌发给他人。最新 CLI 默认构建并上传静态资源和 Functions，显式使用 Production 环境。

部署后，在 Netlify 的 Functions 页面应看到 `planner`；访问：

```text
https://kiana-planflamescion-applymaster.netlify.app/api/cloud?action=status
```

尚未初始化且配置过令牌时，正常结果含 `"initialized":false`、`"setupAvailable":true`；已有云库应为 `"initialized":true`，不要求 setupAvailable 为 true。若返回 HTML／404，检查是否仅上传静态页面；若 503，检查 Function 日志和 Blobs 配置。此检查只读取状态，不创建数据库。

## 4. 从原浏览器迁移数据和原密码（手动，一次即可）

**先不要在公网初始化一个空库**，否则本地一键迁移将按安全规则拒绝覆盖已有云库。

1. 回到原电脑，双击 `启动留学申请网站.cmd`，用原浏览器访问 **http://127.0.0.1:5173**。若页面仍旧，保存编辑后刷新；新增代理配置需要停止旧 Vite 后重新启动，脚本会复用旧进程，不会强行帮你重启。
2. 保持「离线本地存档」，进入本地管理员，用原本的密码登录。
3. 点右上角 **迁移到云端**。
4. 输入刚才配置到 Netlify 的初始化令牌。确认目标网址和大字模式公开范围，再勾选同意。
5. 点击 **上传现有数据和密码**。会上传全部 22 专业、7 环节、计划／录取日期、备注／缺少项／金额／币种／汇率、全局任务、排序、置顶和修改时间，以及原管理员密码和已设置查看密码的派生值。
6. 只有服务端确认创建成功才切换到「云端共享存档」。**原管理员密码不变，本地原文也不会删除。**云端公开读接口不会把密码派生值发给其他设备。
7. 云端管理员登录后，如果原本机未设置查看密码，点击「设置查看密码」设置独立密码。用手机／另一个浏览器以查看密码进入详细模式核对；管理员继续使用原管理员密码，无需用户名。
8. 确认无误后，可在 Netlify 删除 `CLOUD_SETUP_TOKEN` 并重新部署。此后不能再用它初始化，但正常登录、读写和数据都不受影响。

浏览器的同源隔离意味着网站／Node 不能直接访问旧地址的 localStorage，因此必须在原地址点击一次迁移；只上传网页文件不会自动带上旧进度或密码。

### 云端已经有数据怎么办？

不要删除 Blobs 或强行重新初始化。在本地「导出备份」，在公网用**已有云端密码**登录管理员，再「导入备份」并确认覆盖。导入需要最新版本，会防止覆盖另一设备刚保存的内容；它只替换申请数据，不会覆盖云端管理员密码。

如果你已经在公网手动设过一个旧版“本地管理员密码”，那只是该浏览器以前的离线锁，不是共享云密码；新版不会自动信任它。首次迁移以原本机迁移的密码为准。

### 完全没有旧进度的新站点

可以在公网「管理员模式」首次初始化页面输入所有者令牌，设置并确认管理密码，确认大字公开范围后创建空白云库；随后在管理员中设置查看密码。它不会自动读取其他地址的旧数据。

## 5. 日常使用

- 公网自动使用云端，禁止静默回退离线。本机首次迁移后也记住「云端共享」；本机模式选择页可明确「返回离线本地存档」查看保留的旧副本，**离线副本不是持续同步的第二个主库**。
- 本机云端模式和公网使用同一数据库、同一密码；本机 Vite 通过回环地址同源代理请求公网 API，避免第三方 Cookie 限制。代理只在本地开发服务中移除 Cookie 的 Secure 属性，公网 Cookie 始终 Secure。
- 编辑需网络。只有服务器确认成功才显示已保存；失败保留草稿，不会假装离线保存或稍后悄悄覆盖。
- 页面每约 30 秒及重新获得焦点时检查更新。只读自动刷新；管理员发现其他设备已修改会保留当前版本和草稿，先导出／复制需要保留的内容，再确认「载入云端最新数据」。导入和清空也不能绕过冲突检查。
- 管理员可点 **修改云端密码**，验证原管理密码后改密，其他设备的旧管理会话失效；独立的查看密码／会话不受影响。点「设置查看密码」则只更新查看角色并使旧查看会话失效。两种密码不能设为相同。
- 两角色Cookie最长8小时。详细可重新输入管理密码升级；管理登出选主页会清除管理及当前查看会话，选详细则撤销管理令牌并换发只读会话。刷新先选模式，详细是否输密码取决于访问开关；录取模式无需密码。
- 删除浏览器数据只会删除浏览器会话，**不会清空云库或重置云密码**。忘记云密码时请通过 Netlify 站点所有者进行受控恢复／联系维护者，不要套用离线的 localStorage 密码删除说明，更不要删除云端数据库。
- 数据使用 site-wide store `flamescion-cloud-v1`，不是 deploy store，所以同一个 Netlify site 重新部署会保留数据。预览部署禁止写生产库。不要通过 Blobs UI 随意编辑／删除 `planner-v1`；其中含私有凭据，下载的数据库原件也必须保密。
- 请继续定期导出申请 JSON；它不包含云端密码、初始化令牌或会话。

## 6. 验证与已知边界

```powershell
npm run build
npm test
npm run test:e2e
npm run test:cloud
npm run test:accounts
npm run test:accounts-preview
npm run test:cloud-build
npm run test:cloud-proxy
npm run test:launcher
npm run test:preview
```

云端浏览器测试使用 5174 上独立的内存仓库、真实服务端 handler 和独立浏览器上下文；不会连接你的 Netlify 数据库。`test:cloud-build` 单独打包 Functions 并检查静态包不包含服务端密码代码或私人备份。真实账户登录、Netlify Functions／Blobs 的线上可用性、套餐／地域和真实旧浏览器迁移结果，只有完成上面的手动操作后才能验证。

命令已于2026-10-25对照官方CLI文档核查：[deploy](https://cli.netlify.com/commands/deploy/)、[link](https://cli.netlify.com/commands/link/)。Phase12真实部署结果见顶部，后续发布与真实验证记录见STATE；隔离测试不代表已验证真实业务数据。
