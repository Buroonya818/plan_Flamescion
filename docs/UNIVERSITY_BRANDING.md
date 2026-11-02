# 院校校徽／校标与等待特色方案

已随2.3.1发布并核验，素材核对2026-11-02。既有院校目录仍258所，身份、排名和CPT边界不变；目前176所支持校徽／校标，其余82所暂无经审适合素材，并非遗漏学校或排名NA。上线状态见STATE／ACCEPTANCE。

## 来源、选择与权利

- 从既有257唯一Wikidata QID获取P154标志／P94纹章候选，186校有候选、共215文件；逐文件查询Commons元数据、作者、许可、尺寸和来源，不执行来源HTML或SVG脚本。
- 拒用UNSW Canberra分校替代Sydney、Exeter学生报、Rutgers体育队、Purdue系统、UCL明确unofficial徽章；另拒用Edinburgh／Otago／Chalmers／KTH的立面或招牌实拍。独立学校／海外校区不自动借母校。NUS、NTU、香港与大陆合办等多校目前未找到适合的已审素材，不用同名社团或旧标志凑齐。
- 下载180张公开缩略位图，离线canvas等比缩放／转PNG，实际查看8张联系表，现176张均≤192px、总2,951,349bytes，逐图原始SHA和来源可复查；无图案重绘。只是识别性标志，有的为校徽，有的为官方文字校标，不能把全体统称为官方盾徽。
- 采用Public domain、CC0、CC BY或CC BY-SA的明确版本，保留逐图作者／信用说明／原文件／许可。无法确定条件的“Copyrighted free use”不自动采用。开放著作权许可不等于商标授权，不代表学校背书或合作。
- 公共完整署名：[逐图来源与许可](../public/university-logos/ATTRIBUTION.md)，随站点在`/university-logos/ATTRIBUTION.md`提供；CC BY／BY-SA PNG衍生版继续适用其各自许可，不能以代码许可覆盖第三方标志。

## 显示与兼容

- `src/data/universityBranding.json`仅包含176校ID、相对图片路径、尺寸及图案取色。构建时编译轻量索引，不把全排名库拉回首屏。由已绑定knowledgeId或唯一精确名称／alias对应，不模糊猜测，不靠相似简称套校区。
- 知识库图片按需本地加载；等待卡片只有明确选“校徽特色方案”才加载，原8色保留。图像在走马灯下方的details区偏右，16%透明度、pointer-events:none，不遮标题或拦交互。色彩从图案有色像素提取后混90%白，单色取中性浅色，不冒称官方品牌规范。
- 缺日期／未来仍灰，Offer保留专属渐变和冻结；隐藏院校不解析标志或身份色，丢图不影响文本，浏览器不向第三方发学校搜索或申请数据。所有图片均为固定本地PNG，不保存用户图片URL、不开放上传。
- 新方案为严格`waiting.color='university'`，原存档不自动启用，服务端按既有color外观偏好处理，不改业务修改时间。当前版本备份保留；较旧版本可能不识别，新版导入仍整份验证、失败保留原档。

## 可复核文件与命令

- 候选：`scripts/data/university-branding-candidates.json`；Commons元数据：`university-branding-files.json`；人工取舍：`university-branding-review.json`；下载／处理／SHA：`university-branding-downloads.json`。
- `node scripts/collect-university-branding.mjs`、`node scripts/collect-branding-files.mjs`仅开发采集公开元数据；后者可续跑已保存批次。
- `node scripts/download-university-branding.mjs`下载并离线转位图；`node scripts/review-university-branding.mjs`生成独立截图联系表，必须实际检查后更新review。勿自动把每个Wikidata claim当作批准。
- `node scripts/generate-university-branding.mjs`校验ID／许可／路径／PNG魔数／尺寸／SHA、拒用及多余图片，输出轻量catalog与署名文件。新增或替换后同步覆盖数、说明、测试与五语言；不要改原用户素材或实时调用生产写接口。
