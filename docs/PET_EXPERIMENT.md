# 网页宠物实验（仅test）

版本：1.4.0-beta.1。**不得合入main或部署生产**；正式站保留1.3.2。test的Netlify构建命令经过`experimental-deploy-guard.mjs`直接拒绝部署；本地`npm run build`及预览不受影响。不要绕过此限制。

## 体验

- `npm run dev`后，在右侧点“网页宠物”。默认关闭，打开才请求Three.js／PMX／贴图；标题和角色都能拖动，标题聚焦后可用方向键微调，X或面板内Escape关闭。
- **摸摸头**：头部轻摆、微笑／眯眼、爱心和略带傲娇的回应；角色轻点与键盘Enter同样可触发。
- **跳支舞**：18秒参考圆舞曲，邀请、展臂、轻步、两次旋转、鞠躬及收势；自动回到待机，也可随时“休息一下”。
- **下午茶**：甜点反应、微笑和品鉴动作；**为你鼓掌**：谢幕致意与鼓励，不虚构申请进度或读取专业内容。
- 戏剧感中保留温柔与允许休息的台词，不模拟角色官方原声，不使用背景音乐。
- 支持五语言、320px、触屏、鼠标和键盘；减少动态偏好下展示静态姿态。加载失败／无WebGL2／GPU上下文丢失只影响宠物，可重试；申请工作台继续使用。
- 本机键`flamescion.pet.v1`只存开关、宠物ID与位置；不保存台词／互动次数，不读写申请、账号或云端数据。刷新／服务与浏览器重启保留；移出屏幕的位置会校正。

## 模型与参考

- 素材来自用户提供的`Pets/Fukaluosi`，只使用原`芙卡洛斯.pmx`和其实际引用的3张`Texture2D/*Diffuse.png`。原文件不改写；其他宠物、TGA、说明截图不上传本批。
- PMX元数据：miHoYo／HoYoverse，模型编辑署名“给你柠檬椰果养乐多你会跟我玩吗”。页面“关于这位伙伴”保留署名。未发现该目录有独立再分发许可文本；用户已指定test实验，不把本次使用解读为可商业发布或任意再分发，进一步公开／商用前应确认素材授权。
- 参考[官方《罪人的终幕》视频入口](https://www.youtube.com/watch?v=2zA4vmvLS_w)、[剧情对轻步、旋转和最后鞠躬的文字说明](https://genshin-impact.fandom.com/wiki/The_Opera_of_Noirceur_and_Blancheur)。**是自行编排的参考动作，不是提取的原版VMD、逐帧复刻或官方产品**。
- 性格参考[官方角色演示“世界皆舞台”](https://genshin.hoyoverse.com/en/news/detail/113559)及[角色资料中的舞台感、甜点和关怀](https://genshin-impact.fandom.com/wiki/Furina/Lore)。互动台词为本项目原创，不冒充官方台词。

## 扩展接口与边界

`src/pets/registry.ts`注册`PetDefinition`（稳定ID、名称、懒加载场景工厂）；`types.ts`约定`setAction`／`dispose`和加载中止信号。新增宠物时增加注册项与适配器即可进入现有选择器；目前只提供芙卡洛斯，不假装其他素材已经可用。

`focalorsModel.ts`解析PMX并构建SkinnedMesh，只加载3张PNG及5个所需顶点表情；启用用户截图要求的“腰を隠す”腰部修正。`motion.ts`为原创连续骨骼姿态，`focalorsScene.ts`负责渲染／低帧率待机／页面隐藏暂停及资源释放。关闭后销毁WebGL上下文、纹理和骨骼资源，重复互动不重新下载。

此版不含MMD布料／刚体物理或原作完整着色器；复杂裙摆／骨骼授予仅作轻量适配，不宣称达到原游戏动作和渲染质量。依赖Three.js与MMD Parser为MIT，确切版本见package-lock。

## 验证

`npm test`、`npm run build`、`npm run test:e2e`、`npm run test:pets-preview`。后者在4191启动最终dist，使用独立临时浏览器与生产同样CSP，重启服务和浏览器核查偏好；不代理或访问生产。其他账号／云端回归仍用隔离测试配置，见`ACCEPTANCE.md`。
