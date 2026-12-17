export const settings = {
  title: 'Ajustes',
  loadError: 'No se pudo conectar con el servidor de Jappi. ¿Está arrancado `npm run dev`?',
  save: 'Guardar',
  language: {
    title: 'Idioma',
    label: 'Idioma de la interfaz',
    hint: 'También es el idioma en que Claude explica las pantallas. Los análisis anteriores se quedan en el idioma en que se hicieron.',
  },
  apiKeyNotice: {
    title: 'Falta la API key de Claude',
    intro:
      'Jappi usa Claude para leer la pantalla del juego y explicarte los kanji, y para eso necesita una API key de Anthropic.',
    consequence:
      'Sin ella puedes jugar, repasar tus tarjetas y consultar tu historial, pero el botón Analizar (y la tecla T) no funcionará.',
    howTo: 'Créala en console.anthropic.com › API Keys, pégala en Ajustes › Análisis con Claude y pulsa Guardar.',
    later: 'Más tarde',
    openSettings: 'Ir a Ajustes',
  },
  claude: {
    title: 'Análisis con Claude',
    apiKey: 'API key de Anthropic',
    testing: 'Probando…',
    apiKeyWorks: (model: string) => `La API key funciona y tiene acceso a ${model}`,
    test: 'Probar',
    savedKey: (key: string) => `Guardada: ${key}. `,
    noSavedKey: 'Aún no hay ninguna guardada. ',
    apiKeyHintBefore: 'Créala en console.anthropic.com › API Keys. Se guarda en ',
    apiKeyHintAfter: ', solo en este ordenador.',
    model: 'Modelo',
    modelDescriptions: {
      'claude-haiku-5-5': 'Rápido y muy barato. Recomendado para empezar.',
      'claude-sonnet-5-5': 'Más preciso con kanji pequeños o ambiguos.',
      'claude-opus-5-5': 'El más capaz y el más caro.',
    },
    costPerScreen: (cost: string) => `≈ $${cost} por pantalla`,
    effort: 'Esfuerzo de razonamiento',
    efforts: {
      low: 'Bajo · más rápido y barato',
      medium: 'Medio',
      high: 'Alto · más cuidadoso y lento',
    },
  },
  voice: {
    title: 'Voz',
    speaker: 'Voz de VOICEVOX',
    test: '🔊 Probar',
    missingBefore: 'VOICEVOX no está instalado. Instálalo con ',
    missingDownloadBefore: 'VOICEVOX no está instalado. Descárgalo de ',
    missingAfter: ' para escuchar la pronunciación.',
  },
  wanikani: {
    token: 'Token personal de la API',
    optional: 'Opcional',
    hint: 'WaniKani › Settings › API Tokens (basta con solo lectura). Se guarda en este navegador y solo se envía a WaniKani. Sincroniza desde la pestaña Estadísticas.',
    saved: 'Token guardado.',
  },
  emulator: {
    title: 'Emulador',
    core: 'Núcleo de Nintendo DS',
    coreHint: 'Cambiarlo con una partida abierta recarga la página.',
    needsGame: 'Abre un juego para cambiar el filtro y las velocidades.',
    shader: 'Filtro de pantalla',
    noShader: 'Ninguno',
    shaderHint:
      'Cambia cómo se ven las pantallas, por ejemplo imitando un monitor antiguo (CRT) o suavizando los píxeles.',
    speedTitle: 'Control de velocidad',
    speedControls: 'Habilitar controles de velocidad',
    speedDiscouraged:
      'No recomendado: acelerar el juego invita a saltarse textos. Leerlos enteros es lo que más te ayuda a aprender y a meterte en la historia.',
    fastForward: 'Velocidad del avance rápido',
    fastForwardKey: 'Tecla de avance rápido',
    fastForwardHold: 'Mantener pulsada',
    fastForwardToggle: 'Pulsar para activar o desactivar',
    slowMotion: 'Velocidad de la cámara lenta',
    ratio: (ratio: string) => (ratio === 'unlimited' ? 'Sin límite' : `×${Number(ratio)}`),
    rewind: 'Rebobinado',
    rewindHint:
      'Permite volver unos segundos atrás. Se aplica al reiniciar el juego y consume algo más de memoria.',
    enabled: 'Activado',
    disabled: 'Desactivado',
    speedKeysHint:
      'La cámara lenta y el rebobinado también se activan con teclas; asígnalas en Controles.',
    advancedWarning:
      '⚠ Las opciones avanzadas dan acceso a todo el menú de EmulatorJS. Algunas pueden romper el lápiz táctil, el análisis con T o el guardado. Tócalas bajo tu propia responsabilidad.',
    advanced: 'Opciones avanzadas del emulador',
  },
  danger: {
    title: '⚠ ¡Zona de peligro! ⚠',
    introBefore: 'Reinicia tu progreso ',
    introEmphasis: 'solo en este navegador',
    introAfter:
      '. Tu cuenta de WaniKani no se toca: no se envía nada y podrás volver a sincronizarla desde Estadísticas cuando quieras.',
    whatToDelete: 'Qué borrar',
    options: {
      kanji: {
        label: 'Progreso de kanji',
        detail: 'Kanji vistos, marcados como sabidos y niveles importados de WaniKani.',
      },
      deck: {
        label: 'Mazo de repaso',
        detail: 'Todas las tarjetas guardadas y su programación de repasos.',
      },
      history: {
        label: 'Historial de análisis',
        detail: 'Las capturas analizadas y sus resultados.',
      },
    },
    kept: 'No se borran tus ROMs, tus estados guardados, tus ajustes ni tu token de WaniKani.',
    resetting: 'Reiniciando…',
    reset: '¡Reiniciar progreso!',
    done: 'Progreso reiniciado.',
    confirmTitle: '¿Seguro que quieres reiniciar tu progreso?',
    confirmLabel: 'Sí, borrarlo todo',
    confirmIntro: 'Se borrará para siempre de este navegador:',
    cannotUndo: 'No se puede deshacer.',
    wanikaniUntouched: ' WaniKani no se toca.',
  },
}
