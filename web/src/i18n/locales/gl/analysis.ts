import type { Messages } from '../es'

export const analysis: Messages['analysis'] = {
  practiceMode: 'Modo práctica (ocultar lecturas e tradución)',
  analyzing: 'Analizando a pantalla…',
  hint: {
    beforeFirstKey: 'Preme',
    betweenKeys: 'cando haxa texto na pantalla para pausar e analizalo. Preme',
    afterSecondKey: 'outra vez para seguir xogando.',
  },
  origin: {
    captureAlt: 'Captura analizada',
    fromHistory: (savedAt) => `Do historial · ${savedAt}`,
  },
  usage: {
    cached: 'Resultado en caché · sen custo',
  },
  kanji: {
    heading: 'Kanji na pantalla',
    knownCount: (known, total) => `${known}/${total} coñecidos`,
    jlptLevel: (level) => `Nivel JLPT ${level}`,
    notInJlpt: 'Non está nas listas JLPT',
    reveal: 'Revelar',
    known: 'Sáboo',
  },
  line: {
    reveal: 'Revelar lectura e tradución',
  },
}
