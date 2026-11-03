# 院校校徽／校标与等待特色方案

2.4.0-pre1隔离验收通过，尚未发布；正式站仍为2.3.1。既有院校目录仍258所，身份、排名和CPT边界不变。候选中191所支持已审校徽／校标，其余67所暂无经审适合素材；全部258所另有独立特色配色，缺图不再禁用已核实的配色。实际验证与发布授权见STATE／ACCEPTANCE。

## 来源、选择与权利

- 从既有257唯一Wikidata QID获取P154标志／P94纹章候选，186校有候选、共215文件；逐文件查询Commons元数据、作者、许可、尺寸和来源，不执行来源HTML或SVG脚本。
- 拒用UNSW Canberra分校替代Sydney、Exeter学生报、Rutgers体育队、Purdue系统、UCL明确unofficial徽章；另拒用Edinburgh／Otago／Chalmers／KTH的立面或招牌实拍。独立学校／海外校区不自动借母校。Exeter／Otago／Chalmers本轮找到另外的适合图案，旧拒用记录保留在retiredExclusions。NUS、NTU、部分香港及大陆合办院校仍未找到适合的自由素材，不用同名社团或旧标志凑齐。
- 2.3.1的176张已审图案保留；本轮再从准确百科条目的100个追加候选核对Commons许可，实际看图后采用15张。现191张均≤192px、总3,360,856bytes，逐图SHA和来源可复查；无图案重绘。只是识别性标志，有的为校徽，有的为官方文字校标，不能把全体统称为官方盾徽。百科本地非自由文件不冒充Commons自由素材。
- 采用Public domain、CC0、CC BY或CC BY-SA的明确版本，保留逐图作者／信用说明／原文件／许可。无法确定条件的“Copyrighted free use”不自动采用。开放著作权许可不等于商标授权，不代表学校背书或合作。
- 公共完整署名：[逐图来源与许可](../public/university-logos/ATTRIBUTION.md)，随站点在`/university-logos/ATTRIBUTION.md`提供；CC BY／BY-SA PNG衍生版继续适用其各自许可，不能以代码许可覆盖第三方标志。

## 显示与兼容

- `src/data/universityBranding.json`包含191校ID、相对图片路径与尺寸，保留旧图案取色作审计兼容，但等待卡片不再使用它决定配色。`src/data/universityThemes.json`独立包含258校代表色和应用浅底；图案是否可公开再分发不影响颜色事实。构建时共用轻量精确身份索引，不把全排名库拉回首屏。只接受已绑定knowledgeId或唯一精确名称／alias，不模糊猜测，不靠相似简称套校区。
- 知识库图片放在大学名右侧的独立预留空间，标题保持完整单行走马灯，不增行高或盖字。等待卡片只有明确选“校徽特色方案（实验）”才加载可用图案，原8色保留；缺图仍可选已核实配色。图像在走马灯下方details区偏右，16%透明度、pointer-events:none，不遮标题或拦交互。
- 缺日期／未来仍灰，Offer保留专属渐变和冻结；隐藏院校不解析标志或身份色，丢图不影响文本，浏览器不向第三方发学校搜索或申请数据。所有图片均为固定本地PNG，不保存用户图片URL、不开放上传。
- 新方案为严格`waiting.color='university'`，原存档不自动启用，服务端按既有color外观偏好处理，不改业务修改时间。当前版本备份保留；较旧版本可能不识别，新版导入仍整份验证、失败保留原档。

## 可复核文件与命令

- 候选：`scripts/data/university-branding-candidates.json`；Commons元数据：`university-branding-files.json`；人工取舍：`university-branding-review.json`；下载／处理／SHA：`university-branding-downloads.json`。
- `node scripts/collect-university-branding.mjs`、`node scripts/collect-branding-files.mjs`仅开发采集公开元数据；后者可续跑已保存批次。
- `node scripts/download-university-branding.mjs`下载并离线转位图；`node scripts/review-university-branding.mjs`生成独立截图联系表，必须实际检查后更新review。勿自动把每个Wikidata claim当作批准。
- `node scripts/generate-university-branding.mjs`校验ID／许可／路径／PNG魔数／尺寸／SHA、拒用及多余图片，输出轻量catalog与署名文件。新增或替换后同步覆盖数、说明、测试与五语言；不要改原用户素材或实时调用生产写接口。

## 独立特色配色

- 逐校核对声明的代表色、已审准确图案或本校品牌指南，代表色与柔和背景分开记录。44项显式补充／修正及214项已审候选保存于`university-theme-review.json`；采用时固定候选快照SHA，未来采集变化不会自动获准。
- 重点排除学科／学院／围巾配色、网页错误色、通用Bootstrap／WordPress默认色和相近学校替代。Glasgow选2026品牌蓝，LSE选红，CUHK选紫，HKUST选官方徽章蓝；Chalmers按2026新紫色。海外校区须有本地身份／配色依据。
- 原始参考图可能为非自由素材，只留批准临时目录，不复制到public、源码图像或部署包；只有颜色事实和来源进入配色记录。颜色来源与公开校徽许可是两回事，不因检查了非自由图片就宣称支持该校校徽。
- 浅底保持代表色色相、限制饱和度和亮度；258张样张已实际查看，标题／计时／小字／操作／删除五种文字对比度均≥4.5:1。Charité／Helsinki／Strasbourg／LSHTM的中性色是明确身份选择，不是缺图时随意套灰；无起点的灰卡与Offer庆祝仍走原独立规则。
- `adopt-reviewed-university-themes.mjs --accept-reviewed`只接受固定已审快照；`generate-university-themes.mjs`只从全量已审choices生成应用目录与`/university-themes/SOURCES.md`，不读未审草稿。`review-university-theme-palette.mjs`离线生成全量浅底联系表。
- RGB可能是声明色或图案的代表采样，不一律冒称精确官方品牌规范；应用浅底更不是官方规范。共同代表色不为凑258种独特色而改成随机色，也不表示校方授权、赞助或认可。
