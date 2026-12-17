export const study = {
  emptyDeck: {
    beforeAddIcon: 'El mazo está vacío. Pulsa',
    afterAddIcon: 'junto a una palabra o un kanji del análisis para añadirlo.',
  },
  summary: (due: number, total: number) => `${due} pendientes · ${total} en el mazo`,
  refresh: 'Actualizar',
  exportToAnki: 'Exportar a Anki',
  nothingDue: 'No hay tarjetas pendientes. ¡Buen trabajo!',
  cardKinds: {
    word: 'Palabra',
    kanji: 'Kanji',
  },
  grades: {
    again: 'Otra vez',
    hard: 'Difícil',
    good: 'Bien',
    easy: 'Fácil',
  },
  showAnswer: 'Mostrar respuesta',
  allCards: 'Ver todas las tarjetas',
  deleteCard: 'Eliminar',
  listen: 'Escuchar',
  alreadyInDeck: 'Ya está en el mazo',
  addToDeck: 'Añadir al mazo',
  voiceNotice: {
    beforeInstallCommand: 'La voz está desactivada porque VOICEVOX no está instalado. Instálalo con',
    beforeDownloadLink: 'La voz está desactivada porque VOICEVOX no está instalado. Descárgalo de',
    beforeRestartCommand: 'y reinicia',
    afterRestartCommand: '.',
  },
}
