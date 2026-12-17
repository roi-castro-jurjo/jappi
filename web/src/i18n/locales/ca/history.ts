import type { Messages } from '../es'

export const history: Messages['history'] = {
  empty: 'Encara no hi ha cap anàlisi desada. Cada pantalla que analitzis apareixerà aquí.',
  searchPlaceholder: 'Cerca una paraula, kanji, lectura o traducció…',
  noMatches: (query) => `No hi ha cap coincidència amb «${query}».`,
  entrySummary: (savedAt, lines, kanji) =>
    `${savedAt} · ${lines} ${lines === 1 ? 'línia' : 'línies'} · ${kanji} kanji`,
  deleteEntry: 'Elimina',
  zoom: 'Amplia',
}
