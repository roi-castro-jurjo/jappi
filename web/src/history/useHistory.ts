import { useEffect, useState } from 'react'
import type { AnalyzeResponse } from '../analysis/types'
import { clearHistory, loadHistory, removeHistoryRecord, storeHistoryRecord } from './historyStore'
import type { HistoryEntry, HistoryRecord } from './types'

export interface AnalysisHistory {
  entries: HistoryEntry[]
  addEntry: (frame: Blob, response: AnalyzeResponse, rom: string | null) => Promise<HistoryEntry>
  deleteEntry: (id: string) => Promise<void>
  clear: () => Promise<void>
}

function toEntry(record: HistoryRecord): HistoryEntry {
  return { ...record, frameUrl: URL.createObjectURL(record.frame) }
}

export function useHistory(): AnalysisHistory {
  const [entries, setEntries] = useState<HistoryEntry[]>([])

  useEffect(() => {
    void loadHistory().then((records) => setEntries(records.map(toEntry)))
  }, [])

  async function addEntry(frame: Blob, response: AnalyzeResponse, rom: string | null) {
    const savedAt = Date.now()
    const record: HistoryRecord = { id: String(savedAt), savedAt, rom, frame, response }
    await storeHistoryRecord(record)
    const entry = toEntry(record)
    setEntries((current) => [entry, ...current])
    return entry
  }

  async function deleteEntry(id: string) {
    await removeHistoryRecord(id)
    setEntries((current) => {
      const removed = current.find((entry) => entry.id === id)
      if (removed) URL.revokeObjectURL(removed.frameUrl)
      return current.filter((entry) => entry.id !== id)
    })
  }

  async function clear() {
    await clearHistory()
    setEntries((current) => {
      current.forEach((entry) => URL.revokeObjectURL(entry.frameUrl))
      return []
    })
  }

  return { entries, addEntry, deleteEntry, clear }
}
