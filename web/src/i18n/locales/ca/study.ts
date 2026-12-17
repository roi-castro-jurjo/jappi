import type { Messages } from '../es'

export const study: Messages['study'] = {
  emptyDeck: {
    beforeAddIcon: 'La baralla és buida. Prem',
    afterAddIcon: 'al costat d’una paraula o d’un kanji de l’anàlisi per afegir-ho.',
  },
  summary: (due, total) => `${due} pendents · ${total} a la baralla`,
  refresh: 'Actualitza',
  exportToAnki: 'Exporta a Anki',
  nothingDue: 'No hi ha cap targeta pendent. Bona feina!',
  cardKinds: {
    word: 'Paraula',
    kanji: 'Kanji',
  },
  grades: {
    again: 'Una altra vegada',
    hard: 'Difícil',
    good: 'Bé',
    easy: 'Fàcil',
  },
  showAnswer: 'Mostra la resposta',
  allCards: 'Mostra totes les targetes',
  deleteCard: 'Elimina',
  listen: 'Escolta',
  alreadyInDeck: 'Ja és a la baralla',
  addToDeck: 'Afegeix a la baralla',
  voiceNotice: {
    beforeInstallCommand: 'La veu està desactivada perquè VOICEVOX no està instal·lat. Instal·la’l amb',
    beforeDownloadLink: 'La veu està desactivada perquè VOICEVOX no està instal·lat. Baixa’l de',
    beforeRestartCommand: 'i reinicia',
    afterRestartCommand: '.',
  },
}
