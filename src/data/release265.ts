import type { ReleaseNote } from './currentRelease'

export const RELEASE_265: ReleaseNote = { version: '2.6.5', date: '2026-11-26', status: 'accepted', title: '全屏画布与直接拖排', changes: [
  '模拟排序默认浏览。打开编辑模式后直接拖动，不必长按；卡片跟随指针，列表和金字塔提前让位，导图区分下级分支与右侧并列。',
  '导图可右键删除当前框，或选择“关联”连接另一个专业。Shift 多选同级框可合并，组合也可分裂；子分支保留在最左侧专业下。手机可用多选按钮和“框操作”。',
  '主要排序区可全屏查看或编辑。“−／＋”与画布内滚轮支持 50%–200% 缩放，点击百分比恢复 100%。查看操作不改已存队列。',
] }
