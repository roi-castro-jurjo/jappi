import type { Messages } from '../es'

export const analysis: Messages['analysis'] = {
  practiceMode: 'Practice mode (hide readings and translation)',
  analyzing: 'Analyzing screen…',
  hint: {
    beforeFirstKey: 'Press',
    betweenKeys: 'when there is text on screen to pause and analyze it. Press',
    afterSecondKey: 'again to keep playing.',
  },
  origin: {
    captureAlt: 'Analyzed capture',
    fromHistory: (savedAt) => `From history · ${savedAt}`,
  },
  usage: {
    cached: 'Cached result · no cost',
  },
  kanji: {
    heading: 'Kanji on screen',
    knownCount: (known, total) => `${known}/${total} known`,
    jlptLevel: (level) => `JLPT level ${level}`,
    notInJlpt: 'Not in the JLPT lists',
    reveal: 'Reveal',
    known: 'I know it',
  },
  line: {
    reveal: 'Reveal reading and translation',
  },
}
