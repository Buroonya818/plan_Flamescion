import { DIFFICULTY_COLORS, PRIORITY_COLORS } from '../data/programs'
import { optionFor } from '../lib/domain'
import type { ProgramInfo, StageKey } from '../types'
import { useCustomization } from './CustomizationContext'
import { contrast, optionStyle } from '../lib/customization'
import { tr } from '../lib/i18n'

export function StatusBadge({ stage, status }: { stage: StageKey; status: string | null }) {
  const option = optionFor(stage, status, useCustomization())
  return <span data-verbatim className={`status-badge tone-${option?.tone ?? 'gray'} ${status === null ? 'is-unset' : ''}`} style={optionStyle(option)}>{status?.startsWith('custom-') ? option?.label : tr(status ?? '未设置')}</span>
}

export function Indicator({ program, type }: { program: ProgramInfo; type: 'priority' | 'difficulty' }) {
  const tag = useCustomization()?.[type].find(t => t.id === (type === 'priority' ? program.priority : program.difficultyCode))
  const color = tag?.color ?? (type === 'priority' ? PRIORITY_COLORS[program.priority] : DIFFICULTY_COLORS[program.difficultyCode]) ?? 'transparent'
  return <span data-verbatim className={`indicator ${type === 'difficulty' ? 'difficulty-label' : ''}`} style={{ backgroundColor: color, color: contrast(color) }} title={tag?.label ?? (type === 'priority' ? `优先度 ${program.priority}` : program.difficulty)}>
    {tag?.label ?? (type === 'priority' ? program.priority : program.difficulty)}
  </span>
}
