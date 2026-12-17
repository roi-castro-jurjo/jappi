import type { AnalyzeResponse } from '../analysis/types'
import { loadHistory } from '../history/historyStore'
import { loadSpendingBackfilled, storeSpendingBackfilled } from '../settings/localSettings'
import { clearStore, getAllRecords, listKeys, putRecord } from '../storage/database'

export interface SpendingRecord {
  id: string
  at: number
  rom: string | null
  model: string
  inputTokens: number
  outputTokens: number
  costUsd: number | null
  durationMs: number
}

function spendingRecord(id: string, at: number, response: AnalyzeResponse, rom: string | null): SpendingRecord {
  return {
    id,
    at,
    rom,
    model: response.model,
    inputTokens: response.inputTokens,
    outputTokens: response.outputTokens,
    costUsd: response.costUsd,
    durationMs: response.durationMs,
  }
}

export async function recordSpending(id: string, response: AnalyzeResponse, rom: string | null) {
  if (response.cached) return
  await putRecord('spending', id, spendingRecord(id, Date.now(), response, rom))
}

async function backfillFromHistory() {
  if (loadSpendingBackfilled()) return
  const known = new Set(await listKeys('spending'))
  const history = await loadHistory()
  await Promise.all(
    history
      .filter((record) => !known.has(record.id) && !record.response.cached)
      .map((record) =>
        putRecord('spending', record.id, spendingRecord(record.id, record.savedAt, record.response, record.rom)),
      ),
  )
  storeSpendingBackfilled()
}

export async function loadSpending(): Promise<SpendingRecord[]> {
  await backfillFromHistory()
  const records = await getAllRecords<SpendingRecord>('spending')
  return records.sort((a, b) => b.at - a.at)
}

export function clearSpending(): Promise<void> {
  return clearStore('spending')
}
