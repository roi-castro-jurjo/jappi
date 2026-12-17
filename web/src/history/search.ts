import type { ScreenAnalysis } from '../analysis/types'
import type { HistoryEntry } from './types'

function searchableTexts(analysis: ScreenAnalysis): string[] {
  const lineTexts = analysis.lines.flatMap((line) => [
    line.text,
    line.translation,
    ...line.furigana.map((segment) => segment.reading ?? ''),
    ...line.words.flatMap((word) => [word.surface, word.dictionaryForm, word.kanji ?? '', word.reading, word.romaji, word.meaning]),
  ])
  const kanjiTexts = analysis.kanji.flatMap((kanji) => [kanji.character, kanji.meaning])
  return [analysis.context, ...lineTexts, ...kanjiTexts]
}

function normalize(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase('es')
}

export function filterHistory(entries: HistoryEntry[], query: string): HistoryEntry[] {
  const needle = normalize(query.trim())
  if (!needle) return entries
  return entries.filter((entry) =>
    searchableTexts(entry.response.analysis).some((text) => normalize(text).includes(needle)),
  )
}
