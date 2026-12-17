import { useEffect, useMemo, useState } from 'react'
import { loadKanjiProgress, newKanjiProgress, storeKanjiProgress, type KanjiProgress } from './progressStore'

export interface KanjiProgressTracker {
  progress: Map<string, KanjiProgress>
  knownKanji: Set<string>
  recordSeen: (characters: string[]) => Promise<void>
  setKnown: (character: string, known: boolean) => Promise<void>
}

export function useKanjiProgress(): KanjiProgressTracker {
  const [progress, setProgress] = useState(new Map<string, KanjiProgress>())

  useEffect(() => {
    void loadKanjiProgress().then((records) => setProgress(new Map(records.map((record) => [record.character, record]))))
  }, [])

  const knownKanji = useMemo(
    () => new Set([...progress.values()].filter((entry) => entry.known).map((entry) => entry.character)),
    [progress],
  )

  async function save(updated: KanjiProgress[]) {
    await Promise.all(updated.map(storeKanjiProgress))
    setProgress((current) => new Map([...current, ...updated.map((entry) => [entry.character, entry] as const)]))
  }

  async function recordSeen(characters: string[]) {
    const now = Date.now()
    await save(
      characters.map((character) => {
        const entry = progress.get(character) ?? newKanjiProgress(character, now)
        return { ...entry, timesSeen: entry.timesSeen + 1, lastSeenAt: now }
      }),
    )
  }

  async function setKnown(character: string, known: boolean) {
    const entry = progress.get(character) ?? newKanjiProgress(character, Date.now())
    await save([{ ...entry, known }])
  }

  return { progress, knownKanji, recordSeen, setKnown }
}
