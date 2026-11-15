# 启航地图数据与许可

- 默认路线总览在本机用SVG绘制，可选3D地球才加载Three.js；二者共用同源静态纹理。没有地图瓦片、在线地理编码、自动定位、外部纹理或追踪服务，不向第三方传递出发城市、申请清单或录取状态。
- 陆地轮廓：[Natural Earth 1:50m land](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_land.geojson)，[公有领域条款](https://www.naturalearthdata.com/about/terms-of-use/)，Tom Patterson、Nathaniel Vaughn Kelso及贡献者。共1421个多边形，较原1:110m增加海岸与岛屿细节；此图仅绘制陆地，不表示行政边界或导航信息。
- 2.6.0纹理预生成：仍使用上述1421个多边形、3072×1536像素，将颜色量化为128色，避免浏览器解析完整几何并逐点画海岸线；保留轮廓精度，未新增地理来源。源文件与纹理SHA256、生成方法见仓库`scripts/data/sailing-texture.json`及`scripts/generate-sailing-texture.mjs`。二维投影以出发地经线居中、在日界线接缝处分段；地图不表达政治边界。
- 城市／地区：[GeoNames](https://www.geonames.org/)，cities5000及admin1／admin2静态快照，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。只收录已支持的13个出发国家／地区，共27063个城市或聚居地。台湾采用县市层级以避开旧admin1地区名称；新加坡和澳门不凭旧代码猜省份。数据按原样提供，不保证每个地点的收录、名称或及时性；同名地点请结合地区和坐标确认。
- 院校位置：既有目录的准确Wikidata实体P625，结构化事实[CC0](https://www.wikidata.org/wiki/Wikidata:Licensing)，不继承母校坐标。明确补充的城大东莞校园坐标来自中文维基百科，官网地址交叉核对。GTIIT汕头、南安普顿马来西亚、伯明翰迪拜为官网确认城市的GeoNames城市参考点，并非精确校园坐标。每条路线链接其位置来源。
- 大学可能有多个校园，数据是静态参考位置，不代表所申请专业的实际授课楼。UMass大学系统没有单一适用校园，不借Amherst或系统办公室作为学生目的地；请在申请清单明确具体学校／校区后使用地图。未知自填院校不推测位置。
- 校徽：[逐图来源与许可](/university-logos/ATTRIBUTION.md)。缺少适用校徽时保留文字标记，不制作替代校徽、不借用母校图案。
- 旗帜：既有旗帜来自flag-icons7.5.0（MIT，见[原许可](/flags/LICENSE)）。新增印度／印度尼西亚旗与指定中华台北奥运旗见[独立署名](/sailing-flags/ATTRIBUTION.md)。奥运标志／徽章／商标仍有独立法律限制，图片只用于地点识别，不代表背书。
- 弧线与距离只用于展示，非真实航班、交通线路、签证或录取建议；绿色表示当前已录取，蓝色表示计划中全部院校，与实际申请结果无推测关系。

开发源快照、哈希和逐校对应见项目scripts/data/sailing-*-sources.json及sailing-location-review.json。
