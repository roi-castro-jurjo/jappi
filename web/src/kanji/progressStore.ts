import { clearStore, getAllRecords, putRecord } from '../storage/database'

export interface KanjiDetails {
  meaning: string
  onyomi: string[]
  kunyomi: string[]
}

export interface WanikaniProgress {
  srsStage: number
  level: number
  meaning: string
  availableAt: number | null
  syncedAt: number
}

export interface KanjiProgress {
  character: string
  timesSeen: number
  screens: string[]
  firstSeenAt: number
  lastSeenAt: number
  known: boolean
  details: KanjiDetails | null
  wanikani: WanikaniProgress | null
}

export function newKanjiProgress(character: string, now: number): KanjiProgress {
  return {
    character,
    timesSeen: 0,
    screens: [],
    firstSeenAt: now,
    lastSeenAt: now,
    known: false,
    details: null,
    wanikani: null,
  }
}

function withDefaults(record: Partial<KanjiProgress> & { character: string }): KanjiProgress {
  return { ...newKanjiProgress(record.character, Date.now()), ...record }
}

export async function loadKanjiProgress(): Promise<KanjiProgress[]> {
  const records = await getAllRecords<Partial<KanjiProgress> & { character: string }>('kanjiProgress')
  return records.map(withDefaults)
}

export function storeKanjiProgress(progress: KanjiProgress): Promise<void> {
  return putRecord('kanjiProgress', progress.character, progress)
}

export function clearKanjiProgress(): Promise<void> {
  return clearStore('kanjiProgress')
}
