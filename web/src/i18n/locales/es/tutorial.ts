export const tutorial = {
  welcome: {
    title: '¡Te damos la bienvenida a Jappi!',
    intro:
      'Jappi te ayuda a aprender a leer japonés mientras juegas a juegos de Nintendo DS en japonés. Pulsas una tecla y Claude te explica el texto de la pantalla: lecturas, traducción, palabras, gramática y kanji.',
    question: '¿Quieres un recorrido rápido por la interfaz? Dura un minuto y puedes salir cuando quieras.',
    start: 'Empezar tutorial',
    skip: 'Saltar',
  },
  progress: (step: number, total: number) => `Paso ${step} de ${total}`,
  exit: 'Salir del tutorial',
  previous: 'Anterior',
  next: 'Siguiente',
  finish: 'Terminar',
  replay: 'Hacer el tutorial',
  sample: {
    context: 'Un personaje te recibe en un laboratorio y te pregunta cómo te llamas.',
    translations: {
      welcome: '¡Bienvenido al laboratorio!',
      name: 'Dime tu nombre, por favor.',
    },
    words: {
      laboratory: { meaning: 'laboratorio, instituto de investigación', partOfSpeech: 'sustantivo' },
      welcome: { meaning: 'bienvenido', partOfSpeech: 'expresión' },
      you: { meaning: 'tú (informal)', partOfSpeech: 'pronombre' },
      name: { meaning: 'nombre', partOfSpeech: 'sustantivo' },
      tell: { meaning: 'enseñar, decir', partOfSpeech: 'verbo (forma て)' },
      please: { meaning: 'por favor (petición)', partOfSpeech: 'expresión' },
    },
    grammar: {
      welcome: '〜へようこそ significa «bienvenido a…»; へ marca el lugar al que llegas.',
      request: '〜てください convierte un verbo en forma て en una petición educada: 教えてください es «dímelo, por favor».',
    },
    kanjiMeanings: {
      polish: 'pulir, afilar',
      research: 'investigar a fondo',
      place: 'lugar',
      you: 'señor; tú',
      name: 'nombre',
      front: 'delante, antes',
      teach: 'enseñar',
    },
  },
  steps: {
    library: {
      title: 'Biblioteca',
      body: 'Aquí eliges a qué jugar. Copia tus ROMs (.nds, .zip o .7z) en la carpeta roms del proyecto; desde la biblioteca puedes abrir esa carpeta y buscar entre tus juegos.',
    },
    settings: {
      title: 'Ajustes',
      body: 'Antes de analizar, añade aquí tu API key de Anthropic. También puedes cambiar el idioma, el modelo de Claude y la voz, y conectar tu cuenta de WaniKani.',
    },
    analyze: {
      title: 'Analizar',
      body: 'Cuando aparezca texto en el juego, pulsa este botón o la tecla T. El juego se pausa mientras Claude lee la pantalla; vuelve a pulsar T para seguir jugando.',
    },
    analysis: {
      title: 'Análisis',
      body: 'Aquí aparece el resultado: cada línea con furigana y traducción, sus palabras, la gramática y los kanji. Desde cada palabra puedes escuchar su pronunciación y añadirla al repaso.',
    },
    review: {
      title: 'Repaso',
      body: 'Las palabras y kanji que añadas se convierten en tarjetas. Repásalas aquí y valora cada una (Otra vez, Difícil, Bien o Fácil) para decidir cuándo vuelve a salir.',
    },
    history: {
      title: 'Historial',
      body: 'Cada pantalla analizada se guarda aquí con su captura. Puedes buscar en el historial y volver a abrir cualquier análisis sin pagar otra vez.',
    },
    stats: {
      title: 'Estadísticas',
      body: 'Mira cuántos kanji has visto y aprendido, tu avance en el JLPT y los jōyō, y sincroniza tu progreso con WaniKani.',
    },
    saveStates: {
      title: 'Estados',
      body: 'Guarda la partida en cualquier momento en una de las 5 ranuras de cada juego y vuelve a ese punto exacto cuando quieras.',
    },
    controls: {
      title: 'Controles',
      body: 'Aquí tienes los controles de teclado, ratón y mando. Si quieres repetir este tutorial, también lo encontrarás aquí.',
    },
  },
}
