import type { HistoryRecord } from '../history/types'
import { isLearned, KanjiRowFactory } from '../kanji/kanjiRows'
import type { KanjiProgress } from '../kanji/progressStore'
import { totalCost } from '../spending/summary'
import type { SpendingRecord } from '../spending/spendingStore'
import { kanjiCardIdFor, wordCardId } from '../study/cards'
import type { StudyCard } from '../study/types'

export interface RomStudyStats {
  screens: number
  firstAnalyzedAt: number | null
  lastAnalyzedAt: number | null
  kanji: number
  learnedKanji: number
  discoveredKanji: number
  words: number
  cards: number
  costUsd: number
  requests: number
}

export interface StudySources {
  history: HistoryRecord[]
  cards: StudyCard[]
  progress: KanjiProgress[]
  spending: SpendingRecord[]
}

function firstGameOfEachKanji(history: HistoryRecord[]): Map<string, string | null> {
  const firstGame = new Map<string, string | null>()
  for (const record of [...history].sort((a, b) => a.savedAt - b.savedAt)) {
    for (const kanji of record.response.analysis.kanji) {
      if (!firstGame.has(kanji.character)) firstGame.set(kanji.character, record.rom)
    }
  }
  return firstGame
}

export function romStudyStats(rom: string, sources: StudySources, now: number): RomStudyStats {
  const analyses = sources.history.filter((record) => record.rom === rom)
  const kanji = new Set(analyses.flatMap((record) => record.response.analysis.kanji.map((entry) => entry.character)))
  const words = analyses.flatMap((record) => record.response.analysis.lines.flatMap((line) => line.words))
  const cardIds = new Set([...words.map(wordCardId), ...[...kanji].map(kanjiCardIdFor)])
  const rows = new KanjiRowFactory(
    new Map(sources.progress.map((entry) => [entry.character, entry])),
    sources.cards,
    now,
  )
  const firstGame = firstGameOfEachKanji(sources.history)
  const spending = sources.spending.filter((record) => record.rom === rom)
  const analyzedAt = analyses.map((record) => record.savedAt)

  return {
    screens: analyses.length,
    firstAnalyzedAt: analyzedAt.length ? Math.min(...analyzedAt) : null,
    lastAnalyzedAt: analyzedAt.length ? Math.max(...analyzedAt) : null,
    kanji: kanji.size,
    learnedKanji: [...kanji].filter((character) => isLearned(rows.rowFor(character))).length,
    discoveredKanji: [...kanji].filter((character) => firstGame.get(character) === rom).length,
    words: new Set(words.map(wordCardId)).size,
    cards: sources.cards.filter((card) => cardIds.has(card.id)).length,
    costUsd: totalCost(spending),
    requests: spending.length,
  }
}
