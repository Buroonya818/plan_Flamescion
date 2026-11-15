# 院校校徽／校标与等待特色方案

2.6.0覆盖**221／258所**，其余37所目前尚无本仓库已采用的适合素材；不代表这些学校不存在logo。身份、排名、CPT与全部258所独立特色配色保持，缺图不禁用已核实颜色。新增六校本地SHA／许可／身份及四处实际展示已通过定向验证；完整发布状态见[验收记录](<../ACCEPTANCE.md>)，不冒称新图已在生产逐图核验。

## 2.6.0新增六校

| 院校 | 采用的准确文件 | 许可 |
|---|---|---|
| Khalifa University | Khalifa University New Logo.png | CC BY-SA 4.0 |
| University of Wollongong | Logotype of the University of Wollongong.svg | Public domain |
| McMaster University | McMaster University wordmark.png，优先文字logo而非另有纹章 | Public domain |
| LSHTM | LSHTM.Logo.png，保留Allan Gairdner Wyon／Russell Sewell Design Associates双署名 | CC BY-SA 4.0 |
| University of Milan | Unimi-logo.png | Public domain |
| Rutgers New Brunswick | Rutgers University New Brunswick logotype.svg，明确含NEW BRUNSWICK | Public domain |

原始Commons文件标题不是本仓库原件；准确URL、作者、许可与最终SHA见[逐图署名](<../public/university-logos/ATTRIBUTION.md>)。六图保留原图案和颜色，仅规范为不超过192px的本地PNG，当前全部221图共3,804,359bytes；不重绘商标、不改变258所主题色。Rutgers原体育队拒用记录保留在retiredExclusions，新采用的是明确校区文字logo，不是体育或系统标志。

奥克兰候选身份虽匹配，但向前追溯至书本元件时发现CC BY-SA 4.0与下游CC BY 4.0声明链不一致，暂不发布，不直接相信扁平API许可。三轮公开候选查询不是全网穷尽检索；零结果也不当成没有logo。审图与取舍见[本轮审查](<../scripts/data/university-branding260-review.json>)、[元件记录](<../scripts/data/university-branding260-components.json>)及[书本来源](<../scripts/data/university-branding260-book-source.json>)。

## 来源、选择与权利

- 从既有257唯一Wikidata QID获取P154标志／P94纹章候选，186校有候选、共215文件；逐文件查询Commons元数据、作者、许可、尺寸和来源，不执行来源HTML或SVG脚本。
- 拒用UNSW Canberra分校替代Sydney、Exeter学生报、Rutgers体育队、Purdue系统、UCL明确unofficial徽章；另拒用Edinburgh／Otago／Chalmers／KTH的立面或招牌实拍。独立学校／海外校区不自动借母校。Exeter／Otago／Chalmers此前找到另外的适合Commons图案；2.4.1用户提供UCL／Edinburgh／Purdue／UNSW当前标志后，将旧拒用原因保留在retiredExclusions并显式替换，不把旧候选当已支持。2.6.0找到准确Rutgers校区logo后同样保留原体育队拒用理由；当前37所未采用图案，不用同名社团、旧标志或母校凑齐。
- 2.3.1的176张已审图案保留；2.4.0-pre1再从准确百科条目追加15张Commons素材。2.4.1按用户`Schools/`素材再采用25个目标ID（24个新增＋Nottingham替换），现215张均≤192px、总约3.64MB，逐图SHA和来源可复查；无图案重绘。只是识别性标志，有的为校徽，有的为官方文字校标，不能把全体统称为官方盾徽。用户提供素材按“许可未独立核验”记录，不冒充Commons或开放许可，也不把本仓库代码许可覆盖这些商标／图案。
- 共用关系按用户明确要求：Nottingham／宁波诺丁汉／马来西亚诺丁汉共用，CUHK／CUHKSZ共用，HKUST／HKUST GZ共用，CityU／CityU DG共用。每校保留独立本地PNG路径，但图像字节相同；知识库、地图与等待卡按各自学校ID查找同一图像内容。NUS／NTU／HKU／HKBU／PolyU等本轮用户素材已纳入，不借母校或社团。
- Commons素材采用Public domain、CC0、CC BY或CC BY-SA的明确版本，保留逐图作者／信用说明／原文件／许可；无法确定条件的“Copyrighted free use”不自动采用。用户提供素材单独标记为“许可未独立核验”，不声称开放许可。所有来源都不等于商标授权，也不代表学校背书或合作。
- 公共完整署名：[逐图来源与许可](../public/university-logos/ATTRIBUTION.md)，随站点在`/university-logos/ATTRIBUTION.md`提供；CC BY／BY-SA PNG衍生版继续适用其各自许可，不能以代码许可覆盖第三方标志。

## 显示与兼容

- [校标目录](<../src/data/universityBranding.json>)包含221校ID、相对图片路径与尺寸，保留旧图案取色作审计兼容，但等待卡片不再使用它决定配色。`src/data/universityThemes.json`独立包含258校代表色和应用浅底；图案是否可公开再分发不影响颜色事实。构建时共用轻量精确身份索引，不把全排名库拉回首屏。只接受已绑定knowledgeId或唯一精确名称／alias，不模糊猜测，不靠相似简称套校区。
- 知识库图片放在大学名右侧的独立68px预留槽、60×40显示区，标题保持完整单行走马灯，不增行高或盖字。等待卡片沿用2.5.0的默认学校主题及已有明确选色，原8色保留；缺图仍可选已核实配色，不凭读取写回color。图像在走马灯下方details区偏右，16%透明度、pointer-events:none，不遮标题或拦交互；地图标记使用同一目录。
- 2.5.0：缺日期／未来仍灰，但可用校徽继续显示；Offer保留专属渐变和冻结；拒信保留计时、深灰置底，校徽用CSS黑白显示，不改PNG原件。隐藏院校不解析标志或身份色，丢图不影响文本，浏览器不向第三方发学校搜索或申请数据。所有图片均为固定本地PNG，不保存用户图片URL、不开放上传。
- 2.5.0默认显示准确学校主题（无主题回退蓝），不凭读取写入color；已有明确选色继续保持，手动选择学校主题仍用严格`waiting.color='university'`，服务端按既有color外观偏好处理，不改业务修改时间。当前版本备份保留；较旧版本可能不识别，新版导入仍整份验证、失败保留原档。此前2.3.1–2.4.1仅主动选择的规则由本轮新默认覆盖。
- 最终决策卡默认使用独立学校色和准确可用校徽，隐藏身份仍不恢复；最终大卡和总览采用红金庆祝配色与较大准确标志，缺徽保留文字。公开录取只传本Offer对应的已知公共知识库ID用于校徽，不传私有学校目录、任意用户key、决策排序或放弃标记。
- 2.5.1新增用户指定例外（已发布）：确认选定后，受限详细／只读分享仅最终大卡公开校名、专业名与可用校徽，普通决策候选和专业行仍遵守隐藏。服务端与本地使用独立最小`finalIdentity`，不公开私有目录、其它字段或任意私有knowledgeId；未知显式身份不回退借用相近院校。撤销／删除专业／Offer失效后移除例外，恢复原隐藏；不改PNG、颜色来源或既有账号保护。应用838a4cb的369单测／199浏览器及跨服务浏览器重启已通过，公网22代码资源／账号保护／版本手册与两模型已过；215徽逐图远程核验因Manchester连接超时未全部完成，图片本轮未改，本地215一致性已过，限制见ACCEPTANCE。

- 2.6.0阶段任务规划新增学校／专业栏右侧独立淡标，桌面42×48、手机36×40、透明度20%、不拦点击，文字不被覆盖。按原始院校身份解析而非翻译后名字；院校隐藏时不请求／显示身份图。六新增图在任务、等待、320px知识库和选中3D路线的准确路径与实际解码均有[浏览器验证](<../e2e/branding260.spec.ts>)。

## 可复核文件与命令

- 本轮[候选暂存脚本](<../scripts/review-branding260-candidates.mjs>)只下载七个明确标题供审图；[采用脚本](<../scripts/apply-branding260.py>)仅允许六个已批准ID，以维护期Pillow规范PNG，用户原图不动。先暂存、审查再采用，不能将API查到的所有文件自动发布；临时审图输出会被后续浏览器测试清理，重跑采用前须重新暂存来源。

- 候选：`scripts/data/university-branding-candidates.json`；Commons元数据：`university-branding-files.json`；人工取舍：`university-branding-review.json`；下载／处理／SHA：`university-branding-downloads.json`。
- `node scripts/collect-university-branding.mjs`、`node scripts/collect-branding-files.mjs`仅开发采集公开元数据；后者可续跑已保存批次。
- `node scripts/download-university-branding.mjs`下载并离线转位图；`node scripts/review-university-branding.mjs`生成独立截图联系表，必须实际检查后更新review。勿自动把每个Wikidata claim当作批准。
- `node scripts/generate-university-branding.mjs`校验ID／许可／路径／PNG魔数／尺寸／SHA、拒用及多余图片，输出轻量catalog与署名文件。新增或替换后同步覆盖数、说明、测试与五语言；不要改原用户素材或实时调用生产写接口。
- `node scripts/adopt-user-branding.mjs --accept-reviewed`只接入用户在`Schools/`明确提供的素材：离线解码／裁边／缩放为PNG，记录原文件SHA、共用组和“许可未独立核验”，不保存或提交原图。该目录不是公开资源，也不得把原图加入部署包。

## 独立特色配色

- 逐校核对声明的代表色、已审准确图案或本校品牌指南，代表色与柔和背景分开记录。44项显式补充／修正及214项已审候选保存于`university-theme-review.json`；采用时固定候选快照SHA，未来采集变化不会自动获准。
- 重点排除学科／学院／围巾配色、网页错误色、通用Bootstrap／WordPress默认色和相近学校替代。Glasgow选2026品牌蓝，LSE选红，CUHK选紫，HKUST选官方徽章蓝；Chalmers按2026新紫色。海外校区须有本地身份／配色依据。
- 原始参考图可能为非自由素材，只留批准临时目录，不复制到public、源码图像或部署包；只有颜色事实和来源进入配色记录。颜色来源与公开校徽许可是两回事，不因检查了非自由图片就宣称支持该校校徽。
- 浅底保持代表色色相、限制饱和度和亮度；258张样张已实际查看，标题／计时／小字／操作／删除五种文字对比度均≥4.5:1。Charité／Helsinki／Strasbourg／LSHTM的中性色是明确身份选择，不是缺图时随意套灰；无起点的灰卡与Offer庆祝仍走原独立规则。
- `adopt-reviewed-university-themes.mjs --accept-reviewed`只接受固定已审快照；`generate-university-themes.mjs`只从全量已审choices生成应用目录与`/university-themes/SOURCES.md`，不读未审草稿。`review-university-theme-palette.mjs`离线生成全量浅底联系表。
- RGB可能是声明色或图案的代表采样，不一律冒称精确官方品牌规范；应用浅底更不是官方规范。共同代表色不为凑258种独特色而改成随机色，也不表示校方授权、赞助或认可。
