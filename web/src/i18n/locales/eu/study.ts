import type { Messages } from '../es'

export const study: Messages['study'] = {
  emptyDeck: {
    beforeAddIcon: 'Sorta hutsik dago. Sakatu',
    afterAddIcon: 'azterketako hitz edo kanji baten ondoan, sortara gehitzeko.',
  },
  summary: (due, total) => `${due} zain · ${total} sortan`,
  refresh: 'Eguneratu',
  exportToAnki: 'Esportatu Ankira',
  nothingDue: 'Ez dago txartelik zain. Lan bikaina!',
  cardKinds: {
    word: 'Hitza',
    kanji: 'Kanjia',
  },
  grades: {
    again: 'Berriro',
    hard: 'Zaila',
    good: 'Ondo',
    easy: 'Erraza',
  },
  showAnswer: 'Erakutsi erantzuna',
  allCards: 'Ikusi txartel guztiak',
  deleteCard: 'Ezabatu',
  listen: 'Entzun',
  alreadyInDeck: 'Dagoeneko sortan dago',
  addToDeck: 'Gehitu sortara',
  voiceNotice: {
    beforeInstallCommand: 'Ahotsa desaktibatuta dago, VOICEVOX ez dagoelako instalatuta. Instalatu honekin:',
    beforeDownloadLink: 'Ahotsa desaktibatuta dago, VOICEVOX ez dagoelako instalatuta. Deskargatu hemendik:',
    beforeRestartCommand: 'eta berrabiarazi',
    afterRestartCommand: '.',
  },
}
