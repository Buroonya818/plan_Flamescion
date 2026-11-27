import type { ReleaseNote } from './currentRelease'

export const RELEASE_271: ReleaseNote = { version: '2.7.1', date: '2026-11-27', status: 'accepted', title: '可调关联线与申请总览详情', changes: [
  '模拟导图的虚线可拖动改走向，点击可从七色中任选。滚轮上下浏览，Ctrl＋滚轮缩放；队列列表新增简明说明。',
  '模拟标记新增浅薄荷色「已拿不去」，被拒与 Offer淘汰分别用深灰和浅灰。保存成功弹出绿色提示，只有再次修改才显示保存按钮。',
  '申请总览的六张统计卡均可打开，查看材料、网申、推荐人、Offer、待办或仍在等结果的专业。网申全部递交后，流动进度条变为绿色。',
] }
