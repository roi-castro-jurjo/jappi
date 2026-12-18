import { kanjiCardIdFor } from '../study/cards'
import type { StudyCard } from '../study/types'
import { allJlptKanji, jlptLevelOf, type JlptLevel } from './jlpt'
import { masteryOf, stageRank, type Mastery } from './mastery'
import { newKanjiProgress, type KanjiProgress } from './progressStore'

export interface KanjiRow {
  progress: KanjiProgress
  mastery: Mastery
  jlpt: JlptLevel | null
  card: StudyCard | null
  meaning: string | null
  tracked: boolean
}

export function isLearned(row: KanjiRow): boolean {
  return stageRank(row.mastery.stage) >= stageRank('guru')
}

function isTracked(progress: KanjiProgress): boolean {
  return progress.timesSeen > 0 || progress.known || progress.wanikani !== null
}

export class KanjiRowFactory {
  private readonly progress: Map<string, KanjiProgress>
  private readonly cardsById: Map<string, StudyCard>
  private readonly now: number

  constructor(progress: Map<string, KanjiProgress>, cards: StudyCard[], now: number) {
    this.progress = progress
    this.cardsById = new Map(cards.map((card) => [card.id, card]))
    this.now = now
  }

  rowFor(character: string): KanjiRow {
    const entry = this.progress.get(character) ?? newKanjiProgress(character, this.now)
    const card = this.cardsById.get(kanjiCardIdFor(character)) ?? null
    return {
      progress: entry,
      mastery: masteryOf(entry, card?.review ?? null, this.now),
      jlpt: jlptLevelOf(character),
      card,
      meaning: entry.details?.meaning ?? entry.wanikani?.meaning ?? null,
      tracked: isTracked(entry) || card !== null,
    }
  }

  trackedRows(): KanjiRow[] {
    const characters = new Set([...this.progress.values()].filter(isTracked).map((entry) => entry.character))
    for (const card of this.cardsById.values()) {
      if (card.kind === 'kanji') characters.add(card.front)
    }
    return [...characters].map((character) => this.rowFor(character))
  }

  learnedCharacters(): Set<string> {
    return new Set(
      this.trackedRows()
        .filter(isLearned)
        .map((row) => row.progress.character),
    )
  }

  untrackedJlptRows(): KanjiRow[] {
    return allJlptKanji()
      .map((character) => this.rowFor(character))
      .filter((row) => !row.tracked)
  }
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
