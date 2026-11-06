# 整体移除清单（不在当前执行）

本表是未来收到明确删除授权时的核对依据，不是已清理证明。先停止收集与在途写入，再清数据、代码、依赖、环境及可访问的旧部署。

## 1. 受控数据与环境

- 仅删除Blobs store `flamescion-temp-10043-v1`中的全部对象：`state-v1`、`pdfs/`、`signatures/green/`、`signatures/blue/`、`suggestions/`、`duplicates/`、`removed/`、`limits/`；分页遍历并复查空库。不接触`flamescion-cloud-v1`或任何已有账号／申请记录。
- 移除本模块的`TEMP_10043_ENABLED`、`TEMP_10043_KEY`；**保留**`FLAMESCION_ACCOUNTS`和原站各密钥。不要先销毁唯一密钥，再把无法解密误认为物理删除。
- 本模块未新增localStorage、sessionStorage、IndexedDB或Service Worker键；身份证明、签名与回执不自动存浏览器。显式下载的回执／PDF由各持有人处理，不能由服务器保证召回。
- 清理本机自建的`flamescion-temp-10043-smoke-*`隔离测试目录、`test-results/temp-10043/`、`test-results/temp-10043-production/`和`test-results/temp-10043-live/`；只清精确属于本模块的目录，不递归删除批准Temp根目录。

## 2. 删除本模块新增文件

- 本目录的`client/`、`server/`、`scripts/`、`e2e/`、`data/catalog.json`。
- 本目录的`shared.ts`、`package.json`、`playwright.config.ts`、`.gitignore`及四份模块说明（README、DEPLOYMENT、VALIDATION、本清单）。
- 根目录的`netlify/functions/temp-10043.ts`。
- **不得直接删除本目录整体**：用户原件`上书.pdf`、`上书.docx`、`学院与专业大全.docx`必须保留；若要一并删除，先另行获得明确授权并核对文件。

## 3. 恢复最少集成点

| 文件 | 只移除以下本模块改动 |
|---|---|
| `src/main.tsx` | 标记`TEMP-10043`的路径分支及临时懒加载，保留原初始化表达式 |
| `src/components/AccountGateway.tsx` | 紫色联名链接及其专用排列容器，保留原登录提交按钮 |
| `vite.config.ts` | `petitionTestPlugin`导入、`FLAMESCION_TEST_10043`分支、`_temp_10043/**/*.test.ts`测试包含项；保留原cloud插件 |
| `netlify.toml` | `/10043`和`/10043/`两条精确rewrite；保留原CSP／响应头／Function配置 |
| `package.json` | 唯一临时本地包`@flamescion/temp-10043: file:_temp_10043` |
| `package-lock.json` | 用npm按移除后的manifest更新；不手工整份替换lock、不删除其它模块仍需依赖 |
| `PLAN.md`、`STATE.md` | 更新本模块已撤下状态与实际残留；历史记录是否保留按用户指令，不删其它阶段 |
| `README.md`、`ACCEPTANCE.md`、`CLOUD_DEPLOY.md` | 移除临时入口索引／当前发布配置说明并记实际清理结果；保留原站历史 |

模块内独占直接依赖为`pdf-lib@1.17.1`、`pdfjs-dist@6.5.438`、`pngjs@7.0.0`；移除时复查当时引用与npm依赖树，不能根据当前清单误删后来被其它功能使用的包。

## 4. 资源、部署与回归

- 重新构建，使新产物不再含Page／PDF worker／exportPdf临时chunk，并检索`10043`和本模块标记核对无可执行引用。
- 下线旧路径和API、撤销仍可公开访问的历史部署／缓存；平台备份／日志和Git历史按权限及保留策略单独记录，不能把重新构建当作旧副本全消失。
- 完整原站单测、浏览器、四套preview／重启、Function隔离、启动器与Excel回归，确认账号、密码、申请数据、分享和五语言不变。发布需要另行授权。
- 记录每一项实际删除／复查证据以及无法控制的外部副本，不承诺绝对擦除第三方已下载文件。
