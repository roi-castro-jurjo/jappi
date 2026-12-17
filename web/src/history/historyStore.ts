import { clearStore, deleteRecord, getAllRecords, putRecord } from '../storage/database'
import type { HistoryRecord } from './types'

export async function loadHistory(): Promise<HistoryRecord[]> {
  const records = await getAllRecords<HistoryRecord>('history')
  return records.sort((a, b) => b.savedAt - a.savedAt)
}

export function storeHistoryRecord(record: HistoryRecord): Promise<void> {
  return putRecord('history', record.id, record)
}

export function removeHistoryRecord(id: string): Promise<void> {
  return deleteRecord('history', id)
}

export function clearHistory(): Promise<void> {
  return clearStore('history')
}
