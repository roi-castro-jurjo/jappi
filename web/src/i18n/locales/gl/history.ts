import type { Messages } from '../es'

export const history: Messages['history'] = {
  empty: 'Aínda non hai análises gardadas. Cada pantalla que analices aparecerá aquí.',
  searchPlaceholder: 'Buscar palabra, kanji, lectura ou tradución…',
  noMatches: (query) => `Nada coincide con «${query}».`,
  entrySummary: (savedAt, lines, kanji) => `${savedAt} · ${lines} ${lines === 1 ? 'liña' : 'liñas'} · ${kanji} kanji`,
  deleteEntry: 'Eliminar',
  zoom: 'Ampliar',
}
