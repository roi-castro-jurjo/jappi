export const history = {
  empty: 'Todavía no hay análisis guardados. Cada pantalla que analices aparecerá aquí.',
  searchPlaceholder: 'Buscar palabra, kanji, lectura o traducción…',
  noMatches: (query: string) => `Nada coincide con «${query}».`,
  entrySummary: (savedAt: string, lines: number, kanji: number) =>
    `${savedAt} · ${lines} ${lines === 1 ? 'línea' : 'líneas'} · ${kanji} kanji`,
  deleteEntry: 'Eliminar',
  zoom: 'Ampliar',
}
