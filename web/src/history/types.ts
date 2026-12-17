import type { AnalyzeResponse } from '../analysis/types'

export interface HistoryRecord {
  id: string
  savedAt: number
  rom: string | null
  frame: Blob
  response: AnalyzeResponse
}

export interface HistoryEntry extends HistoryRecord {
  frameUrl: string
}
