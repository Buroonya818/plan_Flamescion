# 院校知识库：来源、身份与更新口径

> 2.3.0 数据说明。本地库仍 **258 所院校**，排名、身份和收录边界不变；CPT改为cptmap社区每日自动缓存，保留注明日期的内置回退。最终验证／发布状态以 `STATE.md`／`ACCEPTANCE.md` 为准。

2.3.1为既有院校增加176校校徽／校标参考；2.4.0-pre1开发候选扩展到191校，并为全部258校提供独立的代表色／柔底参考，均不改本文件的身份、排名或CPT数据。其余67校不自动借母校标志；色彩与校徽资产分开。[校徽覆盖／来源与许可](UNIVERSITY_BRANDING.md)。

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

本次生成258所唯一院校：ARE3、AUS16、AUT3、CAN11、CHE7、CHN11、DEU19、DNK3、ESP3、FIN2、FRA9、GBR30、HKG6、ITA6、JPN8、KOR7、MAC2、MYS9、NLD11、NZL2、QAT3、RUS1、SGP3、SWE7、THA1、USA75。QAT为其它地区，不改变热门顺序。CHN仍仅指定11所独立法人中外合办，参考母校不作为普通大陆可选院校加入。

**U.S. News 来源限制：**原2.0排名快照采集时访问[全球官方页](https://www.usnews.com/education/best-global-universities/rankings)及[全美官方页](https://www.usnews.com/best-colleges/rankings/national-universities)超时或HTTP/2错误，未声称直接下载官方完整数据。转载页显式引用官方榜单，版本、日期及部分名次另与[欧美同学会2026-06-16转载](https://www.sohu.com/a/1037334345_121123992)、[普瑞教育2026-09-22报道](https://www.puruigroup.com/c-3/l-17/d-9400)交叉核对。本次2.1.1复用原完整排名快照，未用CPT文档的排名，不等于逐项取得官方认证。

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

### 2.1.1 新增海外校区及关联五榜

- 朱拉隆功大学五榜：QS2027 **212**、THE2027 **501–550**、U.S. News全球2026–2027 **=491**、ARWU2026 **601–700**、CS2016–2026 **615**。均来自既有完整快照，不以“未进前200”误作NA。
- 新增XMUM、Nottingham Malaysia、Southampton Malaysia、Monash Malaysia、TUM Asia（新加坡）、Birmingham Dubai、Georgetown Qatar、CMU Qatar及Northwestern Qatar。Monash Malaysia有独立CS **521**；其余8校区在本版完整五榜未发现独立记录，本校五榜显示NA；相关母校另列，不继承美国母校National排名或CPT。
- 11所大陆合办均新增“关联院校（非本校排名）”五榜表，保留原伙伴名称。本校原独立名次不变；9新校区也以同样方式另列母校五榜。五榜外的National只在关联对象为USA时列示。
- Xiamen、Technion与Kean未在可选目录中，使用独立只读reference对象。`prepare-overseas-reference-facts.mjs`只从原五榜完整归档提取，校验各源1504／3146／1000／2250／675行及SHA；事实存`university-reference-facts.json`。Xiamen为=303／=224／176／101–150／138；Technion为334／326–350／=394／101–150／40（QS／THE／USNewsGlobal／ARWU／CS）。Kean未在五榜快照中收录，五NA不代表不存在或排名差。
- 258个稳定ID使用257个唯一Wikidata实体；Birmingham Dubai未找到独立实体，以[官方Dubai校区页](https://www.birmingham.ac.uk/dubai)及Dubai International Academic City地址显式审核，保存identitySource，不借用英国母校QID。其余新校区以独立实体的名称／国家／官方域名核对；身份页面仅用于非CPT身份资料。

## CPT政策参考（2.3.0：每日自动缓存）

- 用户指定**每24小时1次**，新`netlify/functions/cpt-refresh.ts`按UTC每日00:00执行，23小时防重复、120秒CAS锁；共享缓存独立于申请档案。48小时过期或本次失败即提示旧数据，失败不清空上次成功记录／采集时间，损坏存储不自动覆盖。
- `server/cptSource.ts`只GET固定`https://cptmap.com/`与它当前公开的Supabase接口`cpt_posts`／`cpt_summaries`。只词法解析DATA字面量，不执行来源JS／追踪，不请求校网，不向来源发送学校搜索或申请资料。每请求8秒／2MB限制，重定向失败停止，来源规则变动／已审66身份缺失／坏日期拒绝更新；公开anon配置仅内存使用，不保存或下发给浏览器。
- 沿用下方社区算法：最新1000窗口、顶层有效状态票、7天半衰期、平票更严重，无票用初始状态，AI总结独立不计票；AI接口失败不阻断有效状态更新。只覆盖既有66显式身份，不自动模糊合并、不把9未覆盖当normal、不变更任何排名。
- 知识库打开后只请求本站只读`cpt-reference`共享缓存；初次加载不依赖CPT网络，慢或失败时仍可浏览内置资料。本机5分钟缓存／在途去重，显示最近成功时间与过期／失败。未覆盖不等于无变化；原DATA证据日期与社区线报日期分开，仍非官方政策核验。
- 原内置快照仍为2026-11-01、66映射normal9／review1／suspend56；2026-11-02T10:50:48.960Z真实只读采集干跑再次获得相同比例，Princeton suspend。该干跑未写生产缓存或保存上游配置，线上实际时间以公共缓存响应为准。
- CPT下侧声明：**仅为学子反馈，仅供参考，实际操作详见各校官网，本站对结果概不负责。** UI不再贴学校政策链接。离线副本不联网更新；没有承诺实时、全校适用或CPT／签证／法律资格保证。

### 历史与内置回退：2.2.0社区快照

- **当前源**：[美国大学CPT政策追踪地图](https://cptmap.com/)，开发者“下辈子再也不抽签”。只GET首页公开数据和其公开Supabase REST（`cpt_posts`、`cpt_summaries`）；本轮不访问院校官网，不执行第三方JavaScript、广告或追踪，不POST／PATCH／DELETE。网页公开anon key只在内存使用，既不记录，也不加入Git、dist或浏览器配置。
- 采集时刻 **2026-11-01T09:02:02.565Z**，335初始学校、来源页面最近1000条窗口实际593条线报。严格沿用来源页面窗口而非擅自改为全历史；`window.contentRange`记录接口数量范围。75USA中66一一显式匹配、9未覆盖；名称映射为`scripts/data/university-cpt-mapping.json`，Purdue／Stony Brook显式别名，系统／校区／医学院不串校。
- **计算**：仅`parent_id`为空且`color`为normal／review／suspend的顶层线报；权重`0.5^(max(0,采集时刻−created_at的天数)/7)`。各状态权重之和最高者胜，平票取suspend＞review＞normal；没有有效票才回退DATA初始状态，回复、点赞和AI总结不计票。脚本检测来源规则变化时失败停止，不用静态值冒充结果。日期或身份缺失亦阻止更新。
- 当前匹配结果normal9／review1／suspend56；**Princeton初始normal，但6条有效顶层票normal2／suspend4，加权结果suspend**。不是简单多数票；单测包含较新的少数票胜出、7天衰减、同票严重度、回复排除／未来时间等边界。
- `scripts/data/cpt-community-reference.json`保存初始状态、最终结果、票数、权重、最小顶层id／状态／日期、页面与响应SHA256、映射SHA和未覆盖ID，可离线复算。不保存社区作者、用户帖子全文、图片或追踪。`cpt_summaries`为来源AI文字，独立注明更新时间，作为纯文本展示，**不参与政策状态计算、不自动认可其内容**。
- `collect-cpt-reference.mjs`仅开发手动运行；`generate-university-catalog.mjs`只读取此快照后生成应用静态JSON，不向运行中的访客请求Supabase、排名站点或校网，不上传申请清单／搜索。更新需重新采集、复核、测试及发布，**不是实时查询或每60秒刷新本站**。
- 来源DATA证据、范围及校方核对日期属于初始资料，可与新社区票时间不同，不冒称本轮官方核验。展示采集时间、社区／初始依据、顶层计票规则与独立AI标签；未覆盖不等于无变化。社区信息不代表所有项目或全校统一适用，不提供CPT资格／签证／法律保证。

### 历史：2.1.1仅用户文档（不再作为当前源）

- **唯一更新依据：用户提供`cpt1031.docx`**，不查询学校官网或其它网站进行CPT核验，也不使用文档内任何排名。离线标准ZIP/XML提取正文，不执行宏、外部关系或链接；原DOCX不提交／不随站点分发。
- 文件SHA256：`5b61fa031900f7e38dd43e6bcf5a275d4dd2ad728191ec6d3107d6d62507aee9`。`import-cpt-document.py`严格核验三组335条：无变化177、审查加强20、暂停／收紧138；只导出现有USA的显式匹配，不新增文档中的其它大学。
- 已有75USA中66明确对应：无变化9、审查加强1、暂停收紧56；9个系统／独立医学科研机构等未覆盖，明确“未覆盖／待核实”，不是“无变化”。Purdue与Stony Brook保留显式身份对应，Baylor医学院不套Baylor University，UMass系统不套Amherst。
- 文档没有逐校适用范围、证据等级或政策核实日期；不保留旧网站的GSAS／课程型等范围细节冒充此文档的说明。导入日2026-10-31不代表官方政策更新日；来源标签明确是用户文档、未作外部核验，不作签证／CPT资格／法律保证。
- 当时生成器读取`cpt-document-reference.json`；它与2.1.0网站静态快照`cpt-reference.json`现仅留历史审计，不用于2.2.0当前CPT。只保存匹配身份／状态／原段落位置及文档哈希，不保存文档排名、私人元数据或原件；非USA海外校区不复制母校CPT。

## 复核与维护

开发脚本不是应用的在线功能，也不接触用户存档：

1. `scripts/collect-university-sources.mjs` 收集公开原始快照到临时目录；QS／U.S. News 在原生请求不可达时须另行从合法公开来源归档并注明方法，不绕过登录／付费。
2. `scripts/prepare-university-facts.mjs <snapshot-directory>` 校验原数量、唯一来源 ID，保留支持目的地的事实及原文件 SHA256 到 `scripts/data/university-ranking-facts.json`。
3. `scripts/data/university-identities.json` 显式记录审阅过的跨榜别名与补充院校；`scripts/build-university-catalog.mjs` 进行离线并集及来源匹配，冲突须人工解决。当前校验四榜门槛源行恰好覆盖一次：QS 164、THE 173、ARWU 153、U.S. News 全球 160、全美 51。
4. `scripts/collect-university-metadata.mjs`缓存Wikidata候选；必须人工核对身份／国家／机构类型，不自动采信首项。`university-metadata-review.json`记录257个显式QID及1个官方来源身份；`university-editorial.json`补五语言与简称，手工名称覆盖不允许改独立排名。
5. `scripts/generate-university-catalog.mjs --draft` 只生成未审阅提案；审阅完成后冻结身份并正式生成 `src/data/universities.json`。应用只导入生成后的本地 JSON，不实时抓取、不调用 Wikidata 或排名 API。
6. 发布前检查覆盖门槛的每一来源行、全部指定补充、跨榜冲突、五语言名称、本国语言名、简称、NA 理由以及父子机构边界，再执行完整单测／浏览器验证。

排名名称、商标与榜单权利归各出版者；本项目只提供注明版本的参考事实，不代表其授权、合作或背书，不复制评分说明、商业分析或院校宣传全文。多语言名称元数据采用 [Wikidata CC0 结构化资料](https://www.wikidata.org/wiki/Wikidata:Licensing)，校名译写可能存在通行变体，用户可修改填入草稿的名称。

## 国旗素材

选择器及知识库使用本地 SVG，不依赖 Windows 的旗帜 emoji 字体：来自 [flag-icons v7.5.0](https://github.com/lipis/flag-icons/tree/v7.5.0)，MIT许可保留在`public/flags/LICENSE`。2.1起不显示欧盟旗；知识库筛选采用相同热门优先、其余三字码排序。国旗不单独承担名称、国家代码或筛选含义。没有增加运行时依赖或技术栈。
