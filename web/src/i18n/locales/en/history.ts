import type { Messages } from '../es'

export const history: Messages['history'] = {
  empty: 'No saved analyses yet. Every screen you analyze will show up here.',
  searchPlaceholder: 'Search word, kanji, reading or translation…',
  noMatches: (query) => `Nothing matches “${query}”.`,
  entrySummary: (savedAt, lines, kanji) => `${savedAt} · ${lines} ${lines === 1 ? 'line' : 'lines'} · ${kanji} kanji`,
  deleteEntry: 'Delete',
  zoom: 'Zoom in',
}
