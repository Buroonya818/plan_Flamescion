import { DIFFICULTY_COLORS, PRIORITY_COLORS } from '../data/programs'
import { optionFor } from '../lib/domain'
import type { ProgramInfo, StageKey } from '../types'

export function StatusBadge({ stage, status }: { stage: StageKey; status: string | null }) {
  return <span className={`status-badge tone-${optionFor(stage, status)?.tone ?? 'gray'} ${status === null ? 'is-unset' : ''}`}>{status ?? '未设置'}</span>
}

export function Indicator({ program, type }: { program: ProgramInfo; type: 'priority' | 'difficulty' }) {
  const color = type === 'priority' ? PRIORITY_COLORS[program.priority] : DIFFICULTY_COLORS[program.difficultyCode]
  const dark = type === 'difficulty' && ['A1', 'A2'].includes(program.difficultyCode)
  return <span className={`indicator ${type === 'difficulty' ? 'difficulty-label' : ''}`} style={{ backgroundColor: color, color: dark ? '#ffffff' : '#101824' }} title={type === 'priority' ? `优先度 ${program.priority}` : program.difficulty}>
    {type === 'priority' ? program.priority : program.difficulty}
  </span>
}
