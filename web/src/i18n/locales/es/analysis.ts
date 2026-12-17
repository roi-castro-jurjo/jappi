export const analysis = {
  practiceMode: 'Modo práctica (ocultar lecturas y traducción)',
  analyzing: 'Analizando pantalla…',
  hint: {
    beforeFirstKey: 'Pulsa',
    betweenKeys: 'cuando haya texto en pantalla para pausar y analizarlo. Pulsa',
    afterSecondKey: 'otra vez para seguir jugando.',
  },
  origin: {
    captureAlt: 'Captura analizada',
    fromHistory: (savedAt: string) => `Del historial · ${savedAt}`,
  },
  usage: {
    cached: 'Resultado en caché · sin coste',
  },
  kanji: {
    heading: 'Kanji en pantalla',
    knownCount: (known: number, total: number) => `${known}/${total} conocidos`,
    jlptLevel: (level: string) => `Nivel JLPT ${level}`,
    notInJlpt: 'No está en las listas JLPT',
    reveal: 'Revelar',
    known: 'Lo sé',
  },
  line: {
    reveal: 'Revelar lectura y traducción',
  },
}
