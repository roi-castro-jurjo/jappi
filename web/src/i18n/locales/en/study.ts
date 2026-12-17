import type { Messages } from '../es'

export const study: Messages['study'] = {
  emptyDeck: {
    beforeAddIcon: 'The deck is empty. Press',
    afterAddIcon: 'next to a word or kanji in the analysis to add it.',
  },
  summary: (due, total) => `${due} due · ${total} in the deck`,
  refresh: 'Refresh',
  exportToAnki: 'Export to Anki',
  nothingDue: 'No cards due. Good job!',
  cardKinds: {
    word: 'Word',
    kanji: 'Kanji',
  },
  grades: {
    again: 'Again',
    hard: 'Hard',
    good: 'Good',
    easy: 'Easy',
  },
  showAnswer: 'Show answer',
  allCards: 'See all cards',
  deleteCard: 'Delete',
  listen: 'Listen',
  alreadyInDeck: 'Already in the deck',
  addToDeck: 'Add to deck',
  voiceNotice: {
    beforeInstallCommand: 'Voice is disabled because VOICEVOX is not installed. Install it with',
    beforeDownloadLink: 'Voice is disabled because VOICEVOX is not installed. Download it from',
    beforeRestartCommand: 'and restart',
    afterRestartCommand: '.',
  },
}
