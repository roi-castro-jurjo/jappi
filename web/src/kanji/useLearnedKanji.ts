import { useMemo, useState } from 'react'
import type { StudyCard } from '../study/types'
import { KanjiRowFactory } from './kanjiRows'
import type { KanjiProgress } from './progressStore'

const NONE = new Set<string>()

export function useLearnedKanji(progress: Map<string, KanjiProgress>, cards: StudyCard[], enabled: boolean) {
  const [now] = useState(Date.now)
  return useMemo(
    () => (enabled ? new KanjiRowFactory(progress, cards, now).learnedCharacters() : NONE),
    [progress, cards, enabled, now],
  )
}
