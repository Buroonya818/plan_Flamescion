# Plan_Flamescion · 留学申请规划（云端共享／离线本地）

<p align="center">
  <a href="https://app.netlify.com/projects/kiana-planflamescion-applymaster/deploys"><img alt="Netlify deploy status" src="https://api.netlify.com/api/v1/badges/b4ce07ff-8563-4765-8e88-077edea2cff1/deploy-status"></a>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 7" src="https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white"></a>
  <a href="https://vite.dev"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white"></a>
  <a href="https://nodejs.org"><img alt="Node.js 24" src="https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white"></a>
  <a href="https://www.netlify.com/platform/"><img alt="Netlify Functions and Blobs" src="https://img.shields.io/badge/Netlify-Functions%20%2B%20Blobs-00C7B7?logo=netlify&logoColor=white"></a>
  <a href="https://vitest.dev"><img alt="Vitest 5" src="https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white"></a>
  <a href="https://playwright.dev"><img alt="Playwright end-to-end tests" src="https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white"></a>
  <a href="https://www.npmjs.com"><img alt="npm with package-lock" src="https://img.shields.io/badge/npm-package--lock-CB3837?logo=npm&logoColor=white"></a>
  <a href="https://threejs.org"><img alt="Three.js WebGL2 stage" src="https://img.shields.io/badge/Three.js-WebGL2-000000?logo=threedotjs&logoColor=white"></a>
  <a href="#使用与数据保护"><img alt="Five interface languages" src="https://img.shields.io/badge/i18n-5_languages-7C3AED"></a>
  <a href="#启动"><img alt="Windows launcher" src="https://img.shields.io/badge/Windows-launcher-0078D4"></a>
  <a href="ACCEPTANCE.md"><img alt="Read-only sharing with access control" src="https://img.shields.io/badge/Sharing-read--only_%2B_access_control-0891B2"></a>
</p>

<div align="center">
  <span style="font-size: 30px; font-weight: bold; font-style: italic;">
    当执拗的黑暗填满长夜的时候，它或许是在等待一颗划破自己的流星。
  </span>
  <br>
  <span style="font-size: 22px; font-weight: bold; font-style: italic;">
    ——琪亚娜·卡斯兰娜
  </span>
  <br><br>
</div>

五语言申请工作台：7类申请进度、任务日历、阶段汇总、前期材料与多场成绩、十币种金额管理、Offer展示、可配置院校与专业、JSON备份。支持云端共享及明确分离的离线副本，不生成演示进度。

- [正式网站](https://kiana-planflamescion-applymaster.netlify.app/) · [版本记录](CHANGELOG.md) · [当前验证／发布状态](ACCEPTANCE.md)
- **当前正式版：1.9.0费用隐私与手机工作台**（2026-10-30），297单测／134浏览器（本地100、云端15、账号19）、构建及全部预览／重启通过。应用`d2abc0b`已按test→main发布，Production `6ae41b054341c646ab76cab0` ready，线上资源匹配本地构建，账号保护与只读核验通过。两本说明书、五语言与本页已同步，无新增依赖或技术栈。“小小舞台”仍标“测试功能”，test与预览构建禁止发布；现有账号、申请数据和密码保持，生产写入0，未发测试公告，详见[验收文档](ACCEPTANCE.md)。

## 本轮新增

- **1.10.0候选（验证通过，待发布）**：276单测、本地103／云端15／账号19（137浏览器）、构建及全部预览／重启验证通过。版本不是2.0.0。旧正式版仍为上方1.9.0；发布状态以[STATE.md](STATE.md)为准。
- **前期材料准备**：选择阶段汇总“申请前”后显示全账号一份清单，包括护照、成绩单、WES、CV、工作／实习、奖项、论文、学历证明、翻译公证、推荐人、作品集、研究计划及资金规划。分别保存状态、计划日期、备注，不上传证件原件；手机使用独立滚动窗口。
- **多类多场成绩**：IELTS、TOEFL新旧版、DET、PTE、JLPT、TestDaF、DELF-DALF、DELE、TOPIK与GRE／旧GMAT／GMAT Focus，按版本／等级填写考试日期、总分与分项，支持空成绩、取消与失败草稿。GRE仅显示V+Q参考和、写作单列，纸考TestDaF使用TDN。有效期2／5年或永久证书分别处理，TOPIK从**成绩公布日**计时；90天内与过期提醒不删历史、不换分、不判断录取资格，院校要求优先。官方依据见[考试规则](docs/EXAM_RULES.md)。
- **平滑折叠与一致筛选**：主要面板可用键盘折叠／展开，保留内容，减少动态时关闭过渡；定位任务自动展开。大学／优先度／难度／查看顺序的标签上置，控件同尺寸，查看顺序淡紫色区分，手机两列排列。
- **安全缴费联动／新目录**：本次报名改为已缴费时，未设置／未开始／填表完成的网申补为已递交，录取仅未设置补为紫色等待中；保留已有Offer／面试等、日期和备注，撤销不倒退，读档不补造历史。D→D1稳妥兼容，新增D2稳妥偏保、D3保底，原始Excel不改。AUD／CNY／EUR／GBP／HKD／JPY／KRW／MOP／SGD／USD按代码字母序，代码与符号在前，沿用手动汇率。
- **七项隐私一次性升级**：院校、专业、难度、优先度、费用、备注、准备／考试全部勾选，沿用原保护开关与查看密码，已关闭保护不会自动开启；之后可自行取消选择。旧查看授权需重新验证，管理权限不变。备注与准备在本地／服务端边界隐藏，原文保留，请在进度／材料编辑中逐项检查不必要的敏感内容；不自动删真实备注。
- **说明书与作者**：两本手册同步材料、计分有效期、隐私和折叠规则；使用说明开始处加入琪亚娜引文，CarlosJoe移至说明书条款之后，不再全站底部重复。无新增依赖／技术栈，无需新增徽章。
- **实际费用统计**：位于阶段任务规划下方，分别显示报名费、押金和合计，只统计已缴费／已缴纳的实际人民币金额；外币沿用已有手动汇率，每笔四舍五入到分后累计。日期区间与逐日明细使用**现有计划日期，不是实际付款日期**；未设日期在“全部日期”下单列，缺金额／汇率与溢出明确提示，未确认的金额不计入。统计始终覆盖全部专业，不随列表筛选改变。
- **费用金额隐私**：统一保护计划／实际金额、币种、汇率与汇总，服务端／本地边界直接移除，不是只用CSS遮挡；1.10.0按上述七项策略升级。受限者不能导出完整备份，自定义名称需自行检查。
- **手机更紧凑**：≤600px时，等待项目收为“美好即将抵达......”按钮，点开后在独立滚动窗口查看；阶段任务规划改为专业按钮及实时最远阶段摘要，点入可查看七环节并继续查看／编辑。详细模式始终只读，桌面仍保留原表格。大学、优先度、难度三个筛选位于查看顺序左侧，可组合使用，仅影响专业列表；隐藏字段不能用于筛选。
- **跟手排序与喜庆Offer**：抓起后浮动卡片跟随鼠标／触控，原位置保留占位，其他卡片平滑让位；保留键盘、取消、保存与减少动态偏好。Offer卡片使用暖色配合文字区分。网申“计划递交”兼容显示为“填表完成”，不改变旧日期、备注、排序档位、配色或修改时间。
- **更明显的等待排序**：进入“编辑项目顺序”后卡片轻微交错摇摆，按住“拖动排序”手柄时略微放大、底色加深并带阴影，松开恢复；减少动态时只用静态底色／边框强调。鼠标、触控与键盘、保存／取消仍保留。“删除项目计时”文字为红色，仍需确认且不删除专业进度。
- **网站公告**：站点维护者可在平台管理的“公告管理”中填写并预览发送公开纯文本公告，确认删除或“再次提醒”；普通档案管理员不能全站发布。公告覆盖登录页、工作台和只读分享，在线约每30秒及重新聚焦检查，已有编辑弹窗关闭后再显示，未在线时下次访问云端接收；纯离线副本不联网取公告。
- **公告边界**：最多50条、每条1–4000字；公告是公开内容，不应填写个人资料或密码。关闭／“我知道了”／Esc记忆本浏览器当前身份的提醒版本，不跨设备同步；主动再次提醒会重新弹出。删除在下次联网检查移除，不能收回已保存副本。独立Blobs文档与CAS，不改业务数据／密码／时间，也不进入申请JSON备份；两本说明书与五语言同步。
- **1.7.0配置完善**：大学名称与简称集中编辑、同步所属专业；院校与专业分开新增，空院校可保存。专业表单就近放在当前行下方，不再跳到顶部；配置列表优先院校分组、组内编号升序（院校按最小编号排列），不改变主表排序。
- **只读隐私收起**：完整详细模式在原解锁位置提供“关闭敏感信息”，二级确认后撤销查看授权、按指定字段重新脱敏；适用于账号／分享／本地，也支持全局密码保护关闭时主动隐藏。关闭偏好记在当前标签页，云端同浏览器共用的查看授权一并撤销；不改全局设置或业务数据，重新查看遵循当前保护规则，无法收回已下载副本。
- **等待排序与删除**：点击“编辑项目顺序”后才可通过鼠标／触控手柄或方向键、Home／End排序，提供保存和取消；独立顺序随账号与JSON备份保存，不更新业务时间。“调整等待起点”右侧可确认“删除项目计时”，只移除计时与冻结记录，不删除专业／进度／录取日期。
- **公开详细模式**：免密进入只读内容；“详细模式查看敏感信息需要密码”保留，1.10.0提供上述七项独立隐藏，未验证时本地／服务端脱敏。简称、英文名、链接、指标和费用同步处理；密码解锁仅完整只读，受限视图不提供完整备份。
- **公开边界**：账号登录隔离不变，分享链接无需登录。未隐藏内容仍可读；保护关闭时包括原备注与准备信息。**隐藏不等于删除或收回已下载副本**，自定义名称仍须检查。保护设置独立于业务备份，不改业务时间。
- **编辑与提示**：高级配置点击专业编辑后在当前行下方展开并聚焦；操作结果及错误以视口内浮动弹窗展示，失败草稿保留。等待标题右侧提供“新建等待记录表”，其它设置等待起点表述保持。用户说明书与管理员说明同步更新。
- **说明书**：全模式可读；登录后位于“只读分享”右侧，其他页面在顶部。介绍查看／分享／金额／日历／等待／账号／备份／舞台，不混入管理员编辑说明；末尾为隐私、授权共享与模型版权条款，另设技术致谢。
- **单向走马灯与舞台入口**：长名称以约36px/s持续向左无缝循环，悬停／键盘聚焦暂停，减少动态时手动横滚。右侧“小小舞台”收起入口可上下拖动、触控或键盘移动并记在本机，拖动不误展开。
- **材料进度**：原“PS进度”改为“材料进度”，分为材料未准备、材料欠缺、材料已备全。材料欠缺可多选CV、PS、实习证明、资产证明、白底照片、身份证/护照扫描件；表格显示缺少项，材料备全后结束该环节的日历待办。
- **材料多选项**：在“高级管理员配置 → 材料多选项”中增删改，与网推等页签共用草稿、保存和取消。改名同步已有选择，删除前确认并移除引用；各账号独立保存，备份包含配置。旧PS三档按顺序兼容迁移，日期、备注、配色与修改时间保留，不推测缺少材料。
- **小小舞台（测试功能）**：琪亚娜再提亮，芙卡洛斯维持上一版亮度。芙卡洛斯支持抚摸、参考圆舞曲、下午茶与鼓励；琪亚娜Q版独立HI、开心／超开心全程完全闭眼笑、跳舞、坐下晃头与站起来。可拖动、方向键微调、X关闭；默认关闭、按需加载，本机记忆宠物／位置／自动开关。24–48秒偶发随机互动可关闭，手动操作／弹窗／隐藏／减少动态优先。不读申请数据；[说明与素材来源](docs/PET_EXPERIMENT.md)。
- **更简洁的提示**：精简两位伙伴的说明并保留作者署名；录取模式没有Offer时显示“静待佳音...”，五语言同步，不生成演示录取。
- **琪亚娜素材随站点加载**：模型与5张贴图已打包到`public/pet-assets/qkiana/`，公网与本地均可直接切换体验；保留原作者署名。原素材使用规则写明“请勿二配”，本次分发按用户明确要求执行。
- **意见反馈**：登录后账号栏发送，管理员可见发送者用户名和时间，并可标记“已解决”或确认后永久删除。反馈不出现在分享或申请备份中，请勿发送密码。
- **自主注销精简**：账号栏“注销账号”，展示本人账号，验证登录密码后最终确认；去掉手输用户名和重复勾选。仍由服务端绑定本人身份和一次性时效令牌，永久删除本人档案、使会话／分享失效；admin不能注销。请先备份，已提交反馈保留。
- **美好即将抵达......**：总览／日历下方独立等待卡片，长院校／专业单行中速走马灯；专业表更紧凑，长名称仍能滚动或展开详情。逐专业选择网申、报名或网推日期，同日0天，Offer后冻结；拒信移除。可再次保存起点或修改实际录取日期重算。缺日期／未来起点有提示；旧Offer不猜日期。新Offer未填实际录取日期时按记录当天冻结（云端UTC），不把它当成真实录取日期；录取页只增加用时数字，不公开起点记录。
- **日历渐变**：有待办的日期从逾期／今天红色渐变到14天以后的绿色，计数与完成逻辑不变。
- **网推多选项**：进入“高级管理员配置 → 网推多选项”增删改“部分提交缺少”选项，与其他页签共用草稿和“保存配置／取消”。改名同步已有选择，删除前确认并同步移除引用；取消不修改。
- **首次使用引导**：新账号注册并登录后立即弹出“第一步：进入管理员模式设置密码”，并有醒目常驻卡片。点击主按钮、验证管理员密码后直接设置独立查看密码（或明确确认关闭查看保护）。未完成时刷新／重新登录仍显示，完成后消失。

## 启动

需要 Node.js 22.12+（推荐24）和npm；Windows可直接双击 `启动留学申请网站.cmd`。

```powershell
npm install
npm run dev
```

访问 **http://127.0.0.1:5173**。保留原浏览器／地址，端口与localhost不同会进入不同离线存储。启动器复用已有服务，不结束其他进程。`npm run build`构建，`npm run preview`在4173预览。

账号隔离试用：`npm run dev:accounts`，访问5175；只用独立本机库，不代理生产。所有者初始化与密码操作见 [维护文档](docs/ACCOUNT_MAINTENANCE.md)。

## 使用与数据保护

- **管理员模式**编辑；**详细模式**免密只读，敏感字段需查看密码解锁；**录取模式**仅Offer安全信息。页面有管理员使用说明，所有模式可打开版本记录与说明书。
- 开启账号层后先账号登录，再验证模式权限。新账号管理密码初始等于注册登录密码；进入管理后设置独立查看密码，或明确确认关闭查看保护。
- 只读分享 `?view=用户名` 不要求账号登录，仅详细／录取；详细模式未验证时在数据边界移除所选敏感项，查看密码解锁完整只读与备份。备注原文保留，准备／考试可整体保护；分享前检查自定义文字及保护开关。
- 云端由服务器保存，成功确认后才算保存；冲突／失败保留草稿，需明确加载最新版本。账号、查看与管理权限独立，不靠隐藏按钮授权。
- 定期导出JSON，包含前期材料和全部考试；导入整份替换，先校验再确认。清空7环节／6项全局任务不删除当前专业配置或前期材料／成绩；后者在对应记录中明确编辑或删除。
- 旧完整20／22条v1可读；高级配置使用可变清单v2。未知或损坏备份拒绝覆盖。密码、会话、用户反馈不在申请JSON中。
- 离线副本只在原浏览器；与云库不自动合并。本机普通“云端共享存档”连接正式库，**不能用于测试**。不要清空localStorage、删除Blobs或重复初始化来排障。

## 技术栈

| 层面 | 技术 |
|---|---|
| 前端 | React 19、TypeScript 7、Vite 8、原生CSS／dialog、SVG图标 |
| 后端与存储 | Node.js、Netlify Functions＋站点级Blobs、strong consistency＋ETag/CAS；离线localStorage |
| 安全 | PBKDF2-SHA256随机盐、HttpOnly/Secure会话、角色／epoch隔离、同源JSON／限速／预览禁写 |
| 国际化 | 简／繁／英／日／德词典、Intl、构建期opencc-js；保留用户原文 |
| 验证 | Vitest 5、Playwright＋Edge/Chrome、Node test、esbuild、uv＋Python标准库核对Excel |
| 工具 | npm＋package-lock、Windows启动器；依赖确切版本见锁文件 |

本轮未增加依赖或技术栈；准备／考试使用现有React及严格可选存档扩展，折叠使用原生CSS grid过渡、inert与减少动态，手机复用matchMedia／dialog，服务端沿用Functions／Blobs及ETag/CAS；无需新增徽章、SQL库、在线翻译、考试平台或汇率API。私人JSON、秘密、浏览器资料与构建产物不得提交仓库。

### 隐私、版权与技术致谢

说明书仅引用《喬喀羅法則》中与本站隐私和授权共享相关的原则；原DOCX及私人附录不上传。它属于私人约定参考，不替代适用法律。舞台素材权利归原权利人，署名不等于再利用授权；本站展示不授予二配、商用、转售或任意改作许可。

感谢 **OpenAI、DeepSeek、OpenCode、Netlify** 以及前述开源技术生态。以上为技术致谢，不代表赞助、合作认证或官方背书；本站无向AI平台自动提交申请存档的运行时功能，云端数据托管与开发辅助工具不可混为一谈。

## 开发与文档

```powershell
npm test
npm run build
npm run test:e2e
npm run test:cloud
npm run test:accounts
npm run test:accounts-preview
npm run test:cloud-build
npm run test:cloud-proxy
npm run test:preview
npm run test:launcher
uv run --no-project --no-config --offline --python 3.12 python scripts/verify-excel.py
```

测试使用独立浏览器／内存库／临时目录，不连接生产。默认Edge，可用 `PLAYWRIGHT_CHANNEL=chrome` 或安装Chromium。

本轮精简了32个重复初始化的隐私组合case，合为一个128组合矩阵；并清除公网验证脚本中过时版本的专属分支，只保留当前版本与生产基线核验。认证／CAS／备份／迁移／移动端／跨重启覆盖继续保留，不因数量删减安全测试；历史文档与用户素材不作为过时文件删除。

- `src/` 前端与纯逻辑；`server/` 认证／账号／存储；`netlify/functions/` 正式入口；`e2e*/` 浏览器测试；`scripts/` 启动和验证。
- [PLAN.md](PLAN.md)：现行规格；[STATE.md](STATE.md)：当前断点；[ACCEPTANCE.md](ACCEPTANCE.md)：本轮验证；[CLOUD_DEPLOY.md](CLOUD_DEPLOY.md)：完整部署。
- [docs/](docs/README.md)：维护与历史归档。旧阶段说明只供追溯，不构成当前授权。`AGENTS.md`／`AGENT.md`／`AGENT_LIMITS.md`是开发规则，继续保留。
