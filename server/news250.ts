/** Owner-requested correction of two exact legacy articles. Pure, idempotent read migration;
 * no anonymous write, no broad country heuristic, and explicit later edits always win.
 * The next authorized moderation write persists the normalized records through existing CAS.
 */
export function news250Record(raw: Record<string, unknown>): Record<string, unknown> {
  if (raw.scope !== undefined || raw.universities !== undefined || raw.state !== 'published') return raw
  const usa = raw.id === '4bcd28b5-5cdb-453a-a4c8-7056431f48d2' && raw.version === 2 && raw.updatedAt === '2026-11-03T07:29:48.110Z' && JSON.stringify(raw.countries) === '["USA"]' && raw.content === '华盛顿大学(西雅图)CS硕士只招本校学生\n\n华盛顿大学(西雅图)的计算机科学硕士不招其他国家就读的本科生!只招自己学校的本科学生!\n不要盲目递交申请，以免浪费时间和申请费!'
  const gbr = raw.id === '3a91dd37-c20d-4cc5-ace7-d7a1ae7b143f' && raw.version === 1 && raw.updatedAt === '2026-11-03T16:49:47.027Z' && JSON.stringify(raw.countries) === '["GBR"]' && raw.content === '学生签不再计入十年永居'
  if (!usa && !gbr) return raw
  return { ...raw, scope: usa ? 'schools' : 'country', ...(usa ? { universities: [{ country: 'USA', knowledgeId: 'usa-universityofwashington' }] } : {}), version: Number(raw.version) + 1, updatedAt: '2026-11-04T00:00:00.000Z' }
}
