import { scheduleReview } from '../study/scheduler'
import type { ReviewState } from '../study/types'
import type { KanjiProgress } from './progressStore'

export const STAGES = ['new', 'apprentice', 'guru', 'master', 'enlightened', 'burned'] as const

export type Stage = (typeof STAGES)[number]

export const STAGE_LABELS: Record<Stage, string> = {
  new: 'Nuevo',
  apprentice: 'Aprendiz',
  guru: 'Gurú',
  master: 'Maestro',
  enlightened: 'Iluminado',
  burned: 'Quemado',
}

const MIN_INTERVAL_DAYS: Record<Stage, number> = {
  new: 0,
  apprentice: 0,
  guru: 7,
  master: 30,
  enlightened: 120,
  burned: 180,
}

const DAY_MS = 86_400_000
const MAX_SIMULATED_REVIEWS = 30

export type MasterySource = 'known' | 'deck' | 'wanikani' | 'none'

export interface Remaining {
  reviews: number
  days: number
}

export interface Mastery {
  stage: Stage
  source: MasterySource
  nextStage: Stage | null
  remaining: Remaining | null
  deckStage: Stage
  wanikaniStage: Stage | null
}

export function stageRank(stage: Stage): number {
  return STAGES.indexOf(stage)
}

function stageFromReview(review: ReviewState | null): Stage {
  if (!review) return 'new'
  const reached = STAGES.filter((stage) => stage !== 'new' && review.intervalDays >= MIN_INTERVAL_DAYS[stage])
  return reached.at(-1) ?? 'apprentice'
}

export function stageFromWanikani(srsStage: number): Stage {
  if (srsStage <= 0) return 'new'
  if (srsStage <= 4) return 'apprentice'
  if (srsStage <= 6) return 'guru'
  if (srsStage === 7) return 'master'
  if (srsStage === 8) return 'enlightened'
  return 'burned'
}

function nextStageAfter(stage: Stage): Stage | null {
  return STAGES[stageRank(stage) + 1] ?? null
}

function remainingUntil(review: ReviewState, target: Stage, now: number): Remaining | null {
  let state = review
  let reviewAt = Math.max(review.dueAt, now)
  for (let reviews = 1; reviews <= MAX_SIMULATED_REVIEWS; reviews++) {
    state = scheduleReview(state, 'good', reviewAt)
    if (state.intervalDays >= MIN_INTERVAL_DAYS[target]) {
      return { reviews, days: Math.max(0, Math.ceil((reviewAt - now) / DAY_MS)) }
    }
    reviewAt = state.dueAt
  }
  return null
}

export function masteryOf(progress: KanjiProgress, review: ReviewState | null, now: number): Mastery {
  const deckStage = stageFromReview(review)
  const wanikaniStage = progress.wanikani ? stageFromWanikani(progress.wanikani.srsStage) : null

  if (progress.known) {
    return { stage: 'burned', source: 'known', nextStage: null, remaining: null, deckStage, wanikaniStage }
  }

  const wanikaniLeads = wanikaniStage !== null && stageRank(wanikaniStage) > stageRank(deckStage)
  const stage = wanikaniLeads ? wanikaniStage : deckStage
  const source: MasterySource = wanikaniLeads ? 'wanikani' : review ? 'deck' : 'none'
  const nextStage = nextStageAfter(stage)
  const remaining = review && nextStage && !wanikaniLeads ? remainingUntil(review, nextStage, now) : null
  return { stage, source, nextStage, remaining, deckStage, wanikaniStage }
}
