import { kanjiCardIdFor } from '../study/cards'
import type { StudyCard } from '../study/types'
import { jlptLevelOf, type JlptLevel } from './jlpt'
import { masteryOf, stageRank, type Mastery } from './mastery'
import type { KanjiProgress } from './progressStore'

export interface KanjiRow {
  progress: KanjiProgress
  mastery: Mastery
  jlpt: JlptLevel | null
  card: StudyCard | null
  meaning: string | null
}

export function isLearned(row: KanjiRow): boolean {
  return stageRank(row.mastery.stage) >= stageRank('guru')
}

export function isTracked(progress: KanjiProgress): boolean {
  return progress.timesSeen > 0 || progress.known || progress.wanikani !== null
}

export function buildKanjiRows(progress: Map<string, KanjiProgress>, cards: StudyCard[], now: number): KanjiRow[] {
  const cardsById = new Map(cards.map((card) => [card.id, card]))
  return [...progress.values()].filter(isTracked).map((entry) => {
    const card = cardsById.get(kanjiCardIdFor(entry.character)) ?? null
    return {
      progress: entry,
      mastery: masteryOf(entry, card?.review ?? null, now),
      jlpt: jlptLevelOf(entry.character),
      card,
      meaning: entry.details?.meaning ?? entry.wanikani?.meaning ?? null,
    }
  })
}

export type KanjiSort = 'mostSeen' | 'recent' | 'weakest' | 'jlpt'

const JLPT_ORDER = ['N5', 'N4', 'N3', 'N2', 'N1']

function jlptRank(row: KanjiRow): number {
  return row.jlpt ? JLPT_ORDER.indexOf(row.jlpt) : JLPT_ORDER.length
}

const COMPARATORS: Record<KanjiSort, (a: KanjiRow, b: KanjiRow) => number> = {
  mostSeen: (a, b) => b.progress.timesSeen - a.progress.timesSeen,
  recent: (a, b) => b.progress.lastSeenAt - a.progress.lastSeenAt,
  weakest: (a, b) => stageRank(a.mastery.stage) - stageRank(b.mastery.stage) || b.progress.timesSeen - a.progress.timesSeen,
  jlpt: (a, b) => jlptRank(a) - jlptRank(b),
}

export function sortKanjiRows(rows: KanjiRow[], sort: KanjiSort): KanjiRow[] {
  return [...rows].sort(COMPARATORS[sort])
}
