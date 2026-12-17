import { getAllRecords, putRecord } from '../storage/database'

export interface KanjiProgress {
  character: string
  timesSeen: number
  firstSeenAt: number
  lastSeenAt: number
  known: boolean
}

export function loadKanjiProgress(): Promise<KanjiProgress[]> {
  return getAllRecords<KanjiProgress>('kanjiProgress')
}

export function storeKanjiProgress(progress: KanjiProgress): Promise<void> {
  return putRecord('kanjiProgress', progress.character, progress)
}

export function newKanjiProgress(character: string, now: number): KanjiProgress {
  return { character, timesSeen: 0, firstSeenAt: now, lastSeenAt: now, known: false }
}
