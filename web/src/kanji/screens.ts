import type { AnalyzeResponse } from '../analysis/types'
import type { HistoryEntry } from '../history/types'
import { extractKanji } from './jlpt'
import type { SeenScreen } from './useKanjiProgress'

export function seenScreen(screenId: string, response: AnalyzeResponse): SeenScreen {
  const { lines, kanji } = response.analysis
  return { screenId, characters: extractKanji(lines.map((line) => line.text).join('')), kanji }
}

export function screenFromHistory(entry: HistoryEntry): SeenScreen {
  return seenScreen(entry.id, entry.response)
}
