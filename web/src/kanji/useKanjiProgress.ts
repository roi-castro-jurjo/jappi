import { useEffect, useMemo, useRef, useState } from 'react'
import type { Kanji } from '../analysis/types'
import {
  clearKanjiProgress,
  loadKanjiProgress,
  newKanjiProgress,
  storeKanjiProgress,
  type KanjiDetails,
  type KanjiProgress,
  type WanikaniProgress,
} from './progressStore'

export interface SeenScreen {
  screenId: string
  characters: string[]
  kanji: Kanji[]
}

export interface WanikaniSyncSummary {
  total: number
  added: number
  updated: number
}

function wanikaniChanged(previous: WanikaniProgress, next: WanikaniProgress): boolean {
  return (
    previous.srsStage !== next.srsStage ||
    previous.level !== next.level ||
    previous.meaning !== next.meaning ||
    previous.availableAt !== next.availableAt
  )
}

export interface KanjiProgressTracker {
  progress: Map<string, KanjiProgress>
  ready: boolean
  knownKanji: Set<string>
  recordScreens: (screens: SeenScreen[]) => Promise<number>
  setKnown: (character: string, known: boolean) => Promise<void>
  applyWanikani: (entries: Map<string, WanikaniProgress>) => Promise<WanikaniSyncSummary>
  reset: () => Promise<void>
}

function detailsFrom(kanji: Kanji | undefined): KanjiDetails | null {
  if (!kanji) return null
  return { meaning: kanji.meaning, onyomi: kanji.onyomi, kunyomi: kanji.kunyomi }
}

function recordScreen(entry: KanjiProgress, screen: SeenScreen, now: number): KanjiProgress {
  const kanji = screen.kanji.find((candidate) => candidate.character === entry.character)
  return {
    ...entry,
    timesSeen: entry.timesSeen + 1,
    screens: [...entry.screens, screen.screenId],
    firstSeenAt: entry.timesSeen === 0 ? now : entry.firstSeenAt,
    lastSeenAt: now,
    details: detailsFrom(kanji) ?? entry.details,
  }
}

export function useKanjiProgress(): KanjiProgressTracker {
  const [progress, setProgress] = useState(new Map<string, KanjiProgress>())
  const [ready, setReady] = useState(false)
  const latest = useRef(progress)

  useEffect(() => {
    void loadKanjiProgress().then((records) => {
      latest.current = new Map(records.map((record) => [record.character, record]))
      setProgress(latest.current)
      setReady(true)
    })
  }, [])

  const knownKanji = useMemo(
    () => new Set([...progress.values()].filter((entry) => entry.known).map((entry) => entry.character)),
    [progress],
  )

  async function save(updated: Map<string, KanjiProgress>) {
    if (updated.size === 0) return
    latest.current = new Map([...latest.current, ...updated])
    setProgress(latest.current)
    await Promise.all([...updated.values()].map(storeKanjiProgress))
  }

  function current(character: string, pending: Map<string, KanjiProgress>, now: number): KanjiProgress {
    return pending.get(character) ?? latest.current.get(character) ?? newKanjiProgress(character, now)
  }

  async function recordScreens(screens: SeenScreen[]) {
    const now = Date.now()
    const updated = new Map<string, KanjiProgress>()
    for (const screen of screens) {
      for (const character of screen.characters) {
        const entry = current(character, updated, now)
        if (entry.screens.includes(screen.screenId)) continue
        updated.set(character, recordScreen(entry, screen, now))
      }
    }
    await save(updated)
    return updated.size
  }

  async function setKnown(character: string, known: boolean) {
    const updated = new Map<string, KanjiProgress>()
    updated.set(character, { ...current(character, updated, Date.now()), known })
    await save(updated)
  }

  async function applyWanikani(entries: Map<string, WanikaniProgress>): Promise<WanikaniSyncSummary> {
    const now = Date.now()
    const updated = new Map<string, KanjiProgress>()
    const summary = { total: entries.size, added: 0, updated: 0 }
    for (const [character, wanikani] of entries) {
      const entry = current(character, updated, now)
      if (!entry.wanikani) summary.added++
      else if (wanikaniChanged(entry.wanikani, wanikani)) summary.updated++
      updated.set(character, { ...entry, wanikani })
    }
    await save(updated)
    return summary
  }

  async function reset() {
    await clearKanjiProgress()
    latest.current = new Map()
    setProgress(latest.current)
  }

  return { progress, ready, knownKanji, recordScreens, setKnown, applyWanikani, reset }
}
