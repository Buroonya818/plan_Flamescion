# 院校知识库：来源、身份与更新口径

> 2.1.0 数据说明。本次本地库 **248 所院校**；包含原247所及NYU阿布扎比校区。最终验证／发布状态以 `STATE.md`／`ACCEPTANCE.md` 为准。

## 收录范围与快照

四大全球**综合**榜前 200 名在本系统支持目的地内的并集，不是四榜交集，也不是学科榜。按榜面名次判断门槛，包含并列及完整落在门槛内的排名区间；额外收录 U.S. News 全美综合大学前 50 名（2027 版含并列共 51 校）、香港浸会大学、澳门大学、澳门科技大学、用户指定的 11 所大陆独立法人中外合办院校及纽约大学（阿布扎比分校）。普通大陆院校不因进入全球榜而收录。

采集日期：**2026-10-31**。用户选择各榜最新已发布版，不强制统一榜单年份。应用使用本地静态资料，不向排名网站发送用户的校名、申请清单或搜索输入，不实时刷新名次。

| 榜单 | 版本／统计区间 | 本次资料来源 | 原快照规模 |
| --- | --- | --- | ---: |
| QS World University Rankings | 2027 | [官方榜单](https://www.topuniversities.com/world-university-rankings)，页面公开分页 endpoint，`nid=4153156` | 1,504 |
| THE World University Rankings | 2027 | [官方 latest 页面](https://www.timeshighereducation.com/world-university-rankings/latest/world-ranking)公开页面数据 | 3,146，含未排名／Reporter |
| Academic Ranking of World Universities | 2026 | [软科官方榜单](https://www.shanghairanking.com/rankings/arwu/2026)公开 Nuxt 数据 | 1,000 |
| U.S. News Best Global Universities | 2026–2027 | [公开转载：选校网](https://xuanxiao.org/en/rankings/usnews/global-rankings/2027) | 2,250 有排名机构 |
| U.S. News National Universities | 2027 | [公开转载：选校网](https://xuanxiao.org/en/rankings/usnews/regional/national-universities/2027)，前100行核验收录边界；2.1补第3／4页核对既有院校较后名次 | 前200行，收录门槛仍前50含并列51校 |
| CSRankings | **2016–2026 · All Areas · World** | [官方网站默认年份、选择全部领域及全球](https://csrankings.org/#/index?all&world) | 675 |

本次生成 248 所唯一院校，按目的地：ARE 2、AUS 16、AUT 3、CAN 11、CHE 7、CHN 11、DEU 19、DNK 3、ESP 3、FIN 2、FRA 9、GBR 30、HKG 6、ITA 6、JPN 8、KOR 7、MAC 2、MYS 5、NLD 11、NZL 2、RUS 1、SGP 2、SWE 7、USA 75。THA 本次四榜前 200 无符合院校，因此不虚构收录；其他国家仅收门槛内或指定补充。CHN 的 11 所全部为指定独立法人中外合办，不含普通大陆高校。

**U.S. News 来源限制：**本轮访问[全球官方页](https://www.usnews.com/education/best-global-universities/rankings)及[全美官方页](https://www.usnews.com/best-colleges/rankings/national-universities)超时或 HTTP/2 错误，未声称直接下载官方完整数据。转载页显式引用官方榜单，版本、日期及部分名次另与[欧美同学会 2026-06-16 转载](https://www.sohu.com/a/1037334345_121123992)、[普瑞教育 2026-09-22 报道](https://www.puruigroup.com/c-3/l-17/d-9400)交叉核对；这不等于逐项取得官方认证。需使用最新名次作决定时应复查榜单及大学官网。

CSRankings 默认起止年均包含端点，因此本次是 2016–2026，而不是自行改成十个完整自然年。它衡量所选领域与区间的计算机研究发表，不是本科教学、全部学科或个人录取竞争力的排序。

## 身份与缺项

- 逐个来源保留原始院校 ID 与原名；只用相同目的地内的明确名称及审阅过的别名匹配。模糊相似度只能发现待核查项，不用于自动合并。
- 不将中国香港的母校名次复制给深圳／广州／东莞的独立法人大学，不把 NYU／Duke／Nottingham 的名次继承给上海／昆山／宁波的大学。北师香港浸会大学保留历史 UIC 名称供搜索，但不是北京师范大学或香港浸会大学。
- 大学系统与单校区分列。例如 [THE 的 University of Massachusetts](https://www.timeshighereducation.com/world-university-rankings/university-massachusetts)明确指五校区系统，不把其 THE 名次写入 UMass Amherst。QS 的 [University of Minnesota (System)](https://www.topuniversities.com/universities/university-minnesota-system)也不直接等同 Twin Cities。
- 医学院、独立科研大学、大学联盟或系统按榜面身份保留，不把其排名分配给相关机构。CSRankings 的实验室／科研组织或 Chalmers/GU 等联合单位，不能擅自把联合排名分摊给一所大学。
- 保留并列符号与排名区间，排序比较其起始名次，同名次不编造先后。未参与、未收录、无独立名次／不适用显示 **NA**；NA 不是 0、倒数或“差”。来源无法核实时应阻止更新，不能用 NA 掩盖采集失败。
- 五语言名称优先采用 Wikidata 的对应语言标签及人工核对的通行译名；若某语言没有可靠通行译名，则保留该校英文名或原名，不编造音译。简称优先采用官方／校方通用缩写或品牌短名，同名缩写可并存，候选框同时显示完整校名以消歧。
- 在四榜及 CS 中低于 200 的院校，只要因其它依据入库，仍显示其本版可匹配的真实名次，不把“未进前 200”误写成 NA。全美排名是美国额外收录依据，不冒充全球排名。

### 2.1.0 补充与纠错

- 纽约大学（阿布扎比分校）身份为 [Q566189](https://www.wikidata.org/wiki/Q566189)，[校方介绍](https://nyuad.nyu.edu/en/about.html)确认其为NYU全球网络校区。原CSRankings同区间事实中 **NYU Abu Dhabi独立第214名**，因此只填该独立CS名次；四大综合榜未在本次完整快照中独立列出，显示NA，不把NYU的58／=29／26／36写成校区名次。关联区域另列NYU本校名次，并明确“非本校排名”。
- 石溪大学全美 **=59** 原已有来源事实，2.0因原名附带SBU未匹配而漏记，2.1已补显式别名。额外采集第3／4页后补既有ASU =121、Arizona =121、UAB =137、UCSC =109、Boulder =109、Utah =179；未扩大收录门槛。
- UMass系统与Amherst继续分列，即使中文显示改成“马萨诸塞大学”也不改变系统身份；Amherst的全美=59仅为关联参考，不是系统名次。UCSF、UT医学机构和CU Anschutz只列真实所属系统，不套用Berkeley／Austin／Boulder名次；独立医学院／科研大学没有可替代母校，保留NA说明。
- 11所合办的外方合作院校依次为NYU、Duke、CUHK、HKUST、CityUHK、Liverpool、Nottingham、HKBU、Technion、Kean、Lomonosov Moscow State University。关联链接见`scripts/data/university-relations.json`；中国香港合作方保留其真实地区，不冒称外国。

## CPT政策参考（2.1.0）

- 来源：[cptmap.com](https://cptmap.com/)，采集 **2026-10-31**。页面顶部声明“上次更新：2026年8月22日”；个别条目另有核对日期，不能把采集日期冒称各校官方政策最后更新日。
- 采集其公开DATA字面量335条状态事实：normal309、review20、suspend6。只保存状态、名称、学校政策链接、证据等级和必要范围注释，不分发其网站代码、地图、照片、用户评论或分析追踪脚本，不调用其写接口。
- 75所USA中66个身份显式对应；另9个（系统、独立医学／科研机构等）未覆盖，显示“未覆盖／待核实”，**不是“无变化”**。Purdue主校、Stony Brook使用显式别名；Baylor College of Medicine不映射Baylor University，UMass系统不映射Amherst。非USA校区不复制美国母校CPT状态。
- 状态分别显示“无变化／审查加强／暂停收紧”，仅反映追踪站的快照判断，并非本项目对当前校方政策的逐条认证。例如哈佛暂停记录仅指GSAS博士生且来源自述为二手内部邮件，不扩大成全校禁止；Berkeley记录区分课程学分型与学位必修型。
- UI保留适用范围、证据原文、来源声明及学校政策链接；请以学校国际学生办公室／DSO的最新指引为准。本项目不作CPT资格、签证或移民法律判断，不提供保证。来源事实与显式对应分别见`cpt-reference.json`、`university-cpt-mapping.json`。

## 复核与维护

开发脚本不是应用的在线功能，也不接触用户存档：

1. `scripts/collect-university-sources.mjs` 收集公开原始快照到临时目录；QS／U.S. News 在原生请求不可达时须另行从合法公开来源归档并注明方法，不绕过登录／付费。
2. `scripts/prepare-university-facts.mjs <snapshot-directory>` 校验原数量、唯一来源 ID，保留支持目的地的事实及原文件 SHA256 到 `scripts/data/university-ranking-facts.json`。
3. `scripts/data/university-identities.json` 显式记录审阅过的跨榜别名与补充院校；`scripts/build-university-catalog.mjs` 进行离线并集及来源匹配，冲突须人工解决。当前校验四榜门槛源行恰好覆盖一次：QS 164、THE 173、ARWU 153、U.S. News 全球 160、全美 51。
4. `scripts/collect-university-metadata.mjs` 缓存 Wikidata 身份候选、名称及相关字段；必须人工检查身份、国家／地区、机构类型及更名，不自动采信搜索首项。`scripts/data/university-metadata-review.json` 记录248个显式选择及纠错（如巴黎西岱大学、伦敦大学学院、Rutgers New Brunswick），`scripts/data/university-editorial.json` 记录人工校名／简称补充。
5. `scripts/generate-university-catalog.mjs --draft` 只生成未审阅提案；审阅完成后冻结身份并正式生成 `src/data/universities.json`。应用只导入生成后的本地 JSON，不实时抓取、不调用 Wikidata 或排名 API。
6. 发布前检查覆盖门槛的每一来源行、全部指定补充、跨榜冲突、五语言名称、本国语言名、简称、NA 理由以及父子机构边界，再执行完整单测／浏览器验证。

排名名称、商标与榜单权利归各出版者；本项目只提供注明版本的参考事实，不代表其授权、合作或背书，不复制评分说明、商业分析或院校宣传全文。多语言名称元数据采用 [Wikidata CC0 结构化资料](https://www.wikidata.org/wiki/Wikidata:Licensing)，校名译写可能存在通行变体，用户可修改填入草稿的名称。

## 国旗素材

选择器及知识库使用本地 SVG，不依赖 Windows 的旗帜 emoji 字体：来自 [flag-icons v7.5.0](https://github.com/lipis/flag-icons/tree/v7.5.0)，MIT许可保留在`public/flags/LICENSE`。2.1起不显示欧盟旗；知识库筛选采用相同热门优先、其余三字码排序。国旗不单独承担名称、国家代码或筛选含义。没有增加运行时依赖或技术栈。
