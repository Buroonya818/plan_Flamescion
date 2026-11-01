/** Matches cptmap effStatus/voteWeight. No network, votes or AI text executed. */
export const CPT_SEVERITY = { normal: 1, review: 2, suspend: 3 } as const
export type CptStatus = keyof typeof CPT_SEVERITY
export interface CptPost { id: string | number; parent_id: string | number | null; color: string | null; created_at: string }
export function effectiveCpt(initial: CptStatus, posts: readonly CptPost[], now: number) {
  if (!(initial in CPT_SEVERITY) || !Number.isFinite(now)) throw new Error('Invalid CPT calculation input')
  const valid = posts.filter(p => !p.parent_id && Object.hasOwn(CPT_SEVERITY, p.color ?? ''))
  const votes = { normal: 0, review: 0, suspend: 0 }, weightedVotes = { ...votes }
  for (const post of valid) {
    const date = Date.parse(post.created_at)
    if (!Number.isFinite(date)) throw new Error('Invalid CPT report date')
    const status = post.color as CptStatus
    votes[status]++
    weightedVotes[status] += Math.pow(.5, Math.max(0, (now - date) / 864e5) / 7)
  }
  const status = valid.length ? (Object.keys(CPT_SEVERITY) as CptStatus[]).sort((a, b) => weightedVotes[b] - weightedVotes[a] || CPT_SEVERITY[b] - CPT_SEVERITY[a])[0] : initial
  return { status, basis: valid.length ? 'community' as const : 'initial' as const, votes, weightedVotes, latestReport: valid.map(p => p.created_at).sort().at(-1) ?? null }
}
