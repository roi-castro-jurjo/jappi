import type { Messages } from '../es'

export const analysis: Messages['analysis'] = {
  practiceMode: 'Mode pràctica (amaga lectures i traducció)',
  analyzing: 'S’està analitzant la pantalla…',
  hint: {
    beforeFirstKey: 'Prem',
    betweenKeys: 'quan hi hagi text a la pantalla per posar el joc en pausa i analitzar-lo. Prem',
    afterSecondKey: 'una altra vegada per continuar jugant.',
  },
  origin: {
    captureAlt: 'Captura analitzada',
    fromHistory: (savedAt) => `De l’historial · ${savedAt}`,
  },
  usage: {
    cached: 'Resultat en memòria cau · sense cost',
  },
  kanji: {
    heading: 'Kanji a la pantalla',
    knownCount: (known, total) => `${known}/${total} coneguts`,
    jlptLevel: (level) => `Nivell JLPT ${level}`,
    notInJlpt: 'No és a les llistes JLPT',
    reveal: 'Mostra',
    known: 'Me’l sé',
  },
  line: {
    reveal: 'Mostra la lectura i la traducció',
  },
}
