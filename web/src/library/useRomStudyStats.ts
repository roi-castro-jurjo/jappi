import { useEffect, useState } from 'react'
import { loadHistory } from '../history/historyStore'
import { loadKanjiProgress } from '../kanji/progressStore'
import { loadSpending } from '../spending/spendingStore'
import { loadDeck } from '../study/deck'
import { romStudyStats, type RomStudyStats } from './romStudyStats'

export function useRomStudyStats(rom: string): RomStudyStats | null {
  const [stats, setStats] = useState<RomStudyStats | null>(null)

  useEffect(() => {
    let current = true
    Promise.all([loadHistory(), loadDeck(), loadKanjiProgress(), loadSpending()]).then(
      ([history, cards, progress, spending]) => {
        if (current) setStats(romStudyStats(rom, { history, cards, progress, spending }, Date.now()))
      },
      () => undefined,
    )
    return () => {
      current = false
    }
  }, [rom])

  return stats
}
