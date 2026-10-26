# Phase15.6 / 1.3.1历史验收与发布

Phase15.6 / 1.3.1，2026-10-26。**全部隔离验证、test→main推送、完整生产部署及线上只读核验通过**。1.3.0验证见[归档](docs/archive/ACCEPTANCE-1.3.0.md)。

| 验证 | 本轮结果 |
|---|---|
| 高级配置整合网推选项 | 统一草稿跨页签保留、保存／取消、增删改引用迁移、无改动不写均通过；独立入口已移除 |
| 首次密码强引导 | 注册登录即刻弹窗，真实管理密码校验后直接进入设置；稍后／刷新／重登及旧注册账号兼容通过；旧revision先加载后配置并立即新增专业通过 |
| 反馈解决／删除 | 状态持久化、确认／取消删除、失败不假更新、CAS冲突保护及身份／来源／预览／方法／ID校验通过 |
| 本地／云端／账号浏览器 | 57/57、14/14、13/13全部通过；五语言320px无横溢，已查看第一步弹窗、高级配置页签及解决状态截图 |
| 服务及浏览器重启持久化 | 通过；高级配置网推、反馈解决／删除跨重启保留，原凭据／进度／Offer快照／账号隔离／注销回归通过 |
| 正式单测／构建 | 1.3.1单测197/197、build/typecheck通过；index-DOgyR-4m.js 600.80kB/gzip190.96kB，index-CjkBbwbj.css |
| Function／代理／dist预览／启动器／Excel | 全部通过；独立Function打包及静态安全、真实双Cookie回环代理、最终dist重开持久化、启动器13/13、Excel22条 |
| diff及敏感内容检查 | diff --check通过；128候选文件／118文本无禁止私人路径、高置信凭据或冲突标记匹配，不作绝对无秘密保证 |
| test推送与生产未变 | 应用2ef88f9已push test；再次核验生产deploy／旧入口和哈希、账号状态及匿名401均保持 |
| main及完整发布 | 发布前核验8c8a524先推test，main快进并推送；完整Production部署6adeec485712ecff7c0c8151 live／ready |
| 线上只读核验 | 首页200，JS／CSS与dist逐字节一致，账号true／true、匿名data401／反馈箱401，新resolve/delete GET405；独立Edge320px简中／德语登录页和正式版本说明正常，无横溢／页面错误 |

## 发布证据

- 应用`2ef88f9`、发布前核验`8c8a524`先push test，再main快进并push，无force；完整dist及planner Function同次发布。
- 生产入口`/assets/index-DOgyR-4m.js`，SHA256 **45167a4286f7416114b7426b9f106af24349fc0b8be44229da54f8397ae26d7b**与本地一致，CSS `index-CjkBbwbj.css`同样匹配。
- 新反馈管理接口只用GET验证405，不提交真实反馈、执行解决或删除；匿名私有data／反馈箱均401。
- 线上浏览器只允许GET/HEAD，未尝试写入；v1.3.1已验证条目、两项公开说明与320px布局正常，已查看`test-results/phase156-live-version.png`。没有真实账号登录，真实新用户引导及反馈操作由隔离测试覆盖，不冒称已操作生产数据验收。

## 生产只读基线与边界

- 发布前生产1.3.0：入口`/assets/index-WfuWAOIV.js`，SHA256 `889081d1bc478a94ef99f08afd50ceaf39645accb80a216b86044e0a8938c59e`；最新published deploy `6adedc7d6a324cc60964031a`（会话外同版部署）。
- siteId `b4ce07ff-8563-4765-8e88-077edea2cff1`；生产分支main、allowedBranches=[main]。账号enabled／initialized均true，匿名完整data401。
- 保留现有云库、账号、密码与查看保护，不重复初始化。生产业务／凭据写入0，不在生产注册、反馈或删除测试数据，不读取私人备份／真实用户明细。

首轮发现并修复重复React key、无修改误写及首次密码设置后的revision竞态；最终三套浏览器均通过。既有npm配置／Vite未来loader／主包>500kB警告不作新问题，也未降低密码或安全断言。实际命令与后续证据见`STATE.md`。
