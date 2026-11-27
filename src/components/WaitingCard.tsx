import type { ReactNode } from 'react'
import type { AppData, Program } from '../types'
import { currentLocale, Localized, tf, tr } from '../lib/i18n'
import { schoolDisplay } from '../lib/schoolDisplay'
import { schoolBranding } from '../lib/universityBranding'
import { schoolTheme } from '../lib/universityThemes'
import { waitingAppearance, waitingResult, WAITING_SOURCES } from '../lib/waiting'
import { useDetailVisibility } from './DetailVisibilityContext'
import { MarqueeText } from './MarqueeText'
import { UniversityMark } from './UniversityMark'

export function WaitingLabel({ program, today }: { program: Program; today?: string }) {
  const result = waitingResult(program, today)
  if (!result) return null
  return <Localized><span className={`waiting-label ${result.offer ? 'waiting-offer' : ''}`}>
    {result.rejected && <strong>再接再厉 · </strong>}{result.days === null ? result.issue : tf(result.rejected ? '过程用时 {0} 天' : result.offer ? 'Offer 用时 {0} 天' : '已等待 {0} 天', [result.days])}
  </span></Localized>
}

export function waitingCardView(program: Program, schools: AppData['schools'], hiddenSchool: boolean, today: string) {
  const theme = hiddenSchool ? undefined : schoolTheme(program.school, schools), appearance = waitingAppearance(program, today, theme)
  const universityColor = !program.waiting?.color || program.waiting.color === 'university'
  const offer = program.stages.admission.status === 'Offer'
  const inactive = appearance.inactive || (!program.waiting && !offer)
  const state = appearance.rejected ? ' is-rejected' : inactive ? ' is-inactive' : offer ? ' is-offer' : universityColor && theme ? ' is-university' : ''
  const branding = !hiddenSchool && (inactive || appearance.rejected || universityColor) ? schoolBranding(program.school, schools) : undefined
  const locale = currentLocale(), name = `${schoolDisplay(program.school, schools, locale)} · ${locale.startsWith('zh') || !program.nameEn ? program.nameZh : program.nameEn}`
  return { state, name, branding, backgroundColor: inactive && !appearance.rejected ? '#edf0f3' : appearance.background }
}
/** A single visual for the waiting board and read-only overview. Controls are supplied only by the board. */
export function WaitingCard({ program, schools, today, before, children, placeholder, board }: { program: Program; schools: AppData['schools']; today: string; before?: ReactNode; children?: ReactNode; placeholder?: boolean; board?: boolean }) {
  const { state, name, branding, backgroundColor } = waitingCardView(program, schools, useDetailVisibility().hiddenFields.includes('school'), today)
  const result = waitingResult(program, today), source = WAITING_SOURCES.find(s => s.value === program.waiting?.source)
  return <Localized><article style={{ backgroundColor }} className={`waiting-card${state}${placeholder ? ' is-placeholder' : ''}`} data-waiting-id={program.id} data-testid={board ? `waiting-${program.id}` : undefined}>
    {before}<strong className="waiting-name"><MarqueeText focusable text={name} /></strong><div className="waiting-details">
      {branding && <UniversityMark key={branding.path} branding={branding} className="waiting-school-mark" />}
      <WaitingLabel program={program} today={today} />
      {result && source ? <><small>{source.label} · <time>{result.start || tr('起点日期未设置')}</time>{(result.offer || result.rejected) && result.end && <> → <time>{result.end}</time></>}</small>{result.recorded && !result.rejected && <small>结束日期为标记 Offer 当天，不代表实际录取日期。</small>}</> : <>
        {program.stages.admission.status === 'Offer' && <small>{program.stages.admission.offerDate ? <>录取日期：<time>{program.stages.admission.offerDate}</time></> : '录取日期未设置'}</small>}
        <small>尚未设置等待起点。</small>
      </>}{children}
    </div></article></Localized>
}
