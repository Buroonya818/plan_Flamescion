import type { ReleaseNote } from './currentRelease'

export const RELEASE_263: ReleaseNote = { version: '2.6.3', date: '2026-11-25', status: 'accepted', title: '跨地区大学排名对比', changes: [
  '院校知识库可多选目的地，显示任一所选地区的大学；仍可按名称搜索、按榜单排序。',
  '最多可选 5 所大学，不限地区，并排查看本校五榜和适用的全美排名。更换筛选、搜索或翻页不会清空对比名单。',
] }
