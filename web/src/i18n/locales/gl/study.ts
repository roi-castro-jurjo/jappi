import type { Messages } from '../es'

export const study: Messages['study'] = {
  emptyDeck: {
    beforeAddIcon: 'O mazo está baleiro. Preme',
    afterAddIcon: 'xunto a unha palabra ou un kanji da análise para engadilo.',
  },
  summary: (due, total) => `${due} pendentes · ${total} no mazo`,
  refresh: 'Actualizar',
  exportToAnki: 'Exportar a Anki',
  nothingDue: 'Non hai tarxetas pendentes. Bo traballo!',
  cardKinds: {
    word: 'Palabra',
    kanji: 'Kanji',
  },
  grades: {
    again: 'Outra vez',
    hard: 'Difícil',
    good: 'Ben',
    easy: 'Fácil',
  },
  showAnswer: 'Amosar resposta',
  allCards: 'Ver todas as tarxetas',
  deleteCard: 'Eliminar',
  listen: 'Escoitar',
  alreadyInDeck: 'Xa está no mazo',
  addToDeck: 'Engadir ao mazo',
  voiceNotice: {
    beforeInstallCommand: 'A voz está desactivada porque VOICEVOX non está instalado. Instálao con',
    beforeDownloadLink: 'A voz está desactivada porque VOICEVOX non está instalado. Descárgao de',
    beforeRestartCommand: 'e reinicia',
    afterRestartCommand: '.',
  },
}
