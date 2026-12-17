import type { Kanji, Line, Word } from '../analysis/types'
import { newReviewState } from './scheduler'
import type { StudyCard } from './types'

export function wordCardId(word: Word): string {
  return `word:${word.kanji ?? word.dictionaryForm}`
}

export function kanjiCardIdFor(character: string): string {
  return `kanji:${character}`
}

export function kanjiCardId(kanji: Kanji): string {
  return kanjiCardIdFor(kanji.character)
}

export function cardFromWord(word: Word, line: Line, now: number): StudyCard {
  return {
    id: wordCardId(word),
    kind: 'word',
    front: word.kanji ?? word.dictionaryForm,
    reading: word.reading,
    meaning: word.meaning,
    example: { text: line.text, translation: line.translation },
    addedAt: now,
    review: newReviewState(now),
  }
}

function formatKanjiReadings(kanji: Kanji): string {
  return [...kanji.onyomi, ...kanji.kunyomi].join('、')
}

export function cardFromKanji(kanji: Kanji, now: number): StudyCard {
  const firstUsage = kanji.usages[0]
  return {
    id: kanjiCardId(kanji),
    kind: 'kanji',
    front: kanji.character,
    reading: formatKanjiReadings(kanji),
    meaning: kanji.meaning,
    example: firstUsage ? { text: firstUsage.word, translation: firstUsage.reading } : null,
    addedAt: now,
    review: newReviewState(now),
  }
}
