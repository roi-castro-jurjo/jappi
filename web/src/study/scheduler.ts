import type { Grade, ReviewState } from './types'

const MINUTE_MS = 60_000
const DAY_MS = 86_400_000
const RELEARN_DELAY_MS = 10 * MINUTE_MS
const INITIAL_EASE = 2.5
const MIN_EASE = 1.3
const FIRST_INTERVAL_DAYS = 1
const SECOND_INTERVAL_DAYS = 3
const HARD_MULTIPLIER = 1.2
const EASY_BONUS = 1.3

export function newReviewState(now: number): ReviewState {
  return { dueAt: now, intervalDays: 0, ease: INITIAL_EASE, repetitions: 0, lapses: 0 }
}

function goodInterval(state: ReviewState): number {
  if (state.repetitions === 0) return FIRST_INTERVAL_DAYS
  if (state.repetitions === 1) return SECOND_INTERVAL_DAYS
  return Math.round(state.intervalDays * state.ease)
}

function nextIntervalDays(state: ReviewState, grade: Exclude<Grade, 'again'>): number {
  if (grade === 'hard') return Math.max(FIRST_INTERVAL_DAYS, Math.round(state.intervalDays * HARD_MULTIPLIER))
  if (grade === 'easy') {
    const good = goodInterval(state)
    return Math.max(good + 1, Math.round(good * EASY_BONUS))
  }
  return goodInterval(state)
}

const EASE_CHANGE: Record<Grade, number> = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 }

export function scheduleReview(state: ReviewState, grade: Grade, now: number): ReviewState {
  const ease = Math.max(MIN_EASE, state.ease + EASE_CHANGE[grade])
  if (grade === 'again') {
    return { dueAt: now + RELEARN_DELAY_MS, intervalDays: 0, ease, repetitions: 0, lapses: state.lapses + 1 }
  }
  const intervalDays = nextIntervalDays(state, grade)
  return { dueAt: now + intervalDays * DAY_MS, intervalDays, ease, repetitions: state.repetitions + 1, lapses: state.lapses }
}

export function isDue(state: ReviewState, now: number): boolean {
  return state.dueAt <= now
}
