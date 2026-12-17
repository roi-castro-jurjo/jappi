import type { Messages } from '../es'

export const settings: Messages['settings'] = {
  title: 'Axustes',
  loadError: 'Non se puido conectar co servidor de Jappi. Está arrancado `npm run dev`?',
  save: 'Gardar',
  language: {
    title: 'Idioma',
    label: 'Idioma da interface',
    hint: 'Tamén é o idioma no que Claude explica as pantallas. As análises anteriores quedan no idioma en que se fixeron.',
  },
  apiKeyNotice: {
    title: 'Falta a API key de Claude',
    intro:
      'Jappi usa Claude para ler a pantalla do xogo e explicarche os kanji, e para iso precisa unha API key de Anthropic.',
    consequence:
      'Sen ela podes xogar, repasar as túas tarxetas e consultar o teu historial, pero o botón Analizar (e a tecla T) non funcionará.',
    howTo: 'Créaa en console.anthropic.com › API Keys, pégaa en Axustes › Análise con Claude e preme Gardar.',
    later: 'Máis tarde',
    openSettings: 'Ir a Axustes',
  },
  claude: {
    title: 'Análise con Claude',
    apiKey: 'API key de Anthropic',
    testing: 'Probando…',
    apiKeyWorks: (model) => `A API key funciona e ten acceso a ${model}`,
    test: 'Probar',
    savedKey: (key) => `Gardada: ${key}. `,
    noSavedKey: 'Aínda non hai ningunha gardada. ',
    apiKeyHintBefore: 'Créaa en console.anthropic.com › API Keys. Gárdase en ',
    apiKeyHintAfter: ', só neste ordenador.',
    model: 'Modelo',
    modelDescriptions: {
      'claude-haiku-5-5': 'Rápido e moi barato. Recomendado para comezar.',
      'claude-sonnet-5-5': 'Máis preciso con kanji pequenos ou ambiguos.',
      'claude-opus-5-5': 'O máis capaz e o máis caro.',
    },
    costPerScreen: (cost) => `≈ $${cost} por pantalla`,
    effort: 'Esforzo de razoamento',
    efforts: {
      low: 'Baixo · máis rápido e barato',
      medium: 'Medio',
      high: 'Alto · máis coidadoso e lento',
    },
  },
  voice: {
    title: 'Voz',
    speaker: 'Voz de VOICEVOX',
    test: '🔊 Probar',
    missingBefore: 'VOICEVOX non está instalado. Instálao con ',
    missingDownloadBefore: 'VOICEVOX non está instalado. Descárgao de ',
    missingAfter: ' para escoitar a pronuncia.',
  },
  wanikani: {
    token: 'Token persoal da API',
    optional: 'Opcional',
    hint: 'WaniKani › Settings › API Tokens (abonda con só lectura). Gárdase neste navegador e só se envía a WaniKani. Sincroniza desde a lapela Estatísticas.',
    saved: 'Token gardado.',
  },
  emulator: {
    title: 'Emulador',
    core: 'Núcleo de Nintendo DS',
    coreHint: 'Cambialo cunha partida aberta recarga a páxina.',
    needsGame: 'Abre un xogo para cambiar o filtro e as velocidades.',
    shader: 'Filtro de pantalla',
    noShader: 'Ningún',
    shaderHint:
      'Cambia como se ven as pantallas, por exemplo imitando un monitor antigo (CRT) ou suavizando os píxeles.',
    speedTitle: 'Control de velocidade',
    speedControls: 'Habilitar controis de velocidade',
    speedDiscouraged:
      'Non recomendado: acelerar o xogo invita a saltar textos. Lelos enteiros é o que máis che axuda a aprender e a meterte na historia.',
    fastForward: 'Velocidade do avance rápido',
    fastForwardKey: 'Tecla de avance rápido',
    fastForwardHold: 'Manter premida',
    fastForwardToggle: 'Premer para activar ou desactivar',
    slowMotion: 'Velocidade da cámara lenta',
    ratio: (ratio: string) => (ratio === 'unlimited' ? 'Sen límite' : `×${Number(ratio)}`),
    rewind: 'Rebobinado',
    rewindHint:
      'Permite volver uns segundos atrás. Aplícase ao reiniciar o xogo e consome algo máis de memoria.',
    enabled: 'Activado',
    disabled: 'Desactivado',
    speedKeysHint:
      'A cámara lenta e o rebobinado tamén se activan con teclas; asígnaas en Controis.',
    advancedWarning:
      '⚠ As opcións avanzadas dan acceso a todo o menú de EmulatorJS. Algunhas poden romper o lapis táctil, a análise con T ou o gardado. Tócaas baixo a túa propia responsabilidade.',
    advanced: 'Opcións avanzadas do emulador',
  },
  danger: {
    title: '⚠ Zona de perigo! ⚠',
    introBefore: 'Reinicia o teu progreso ',
    introEmphasis: 'só neste navegador',
    introAfter:
      '. A túa conta de WaniKani non se toca: non se envía nada e poderás volver sincronizala desde Estatísticas cando queiras.',
    whatToDelete: 'Que borrar',
    options: {
      kanji: {
        label: 'Progreso de kanji',
        detail: 'Kanji vistos, marcados como sabidos e niveis importados de WaniKani.',
      },
      deck: {
        label: 'Mazo de repaso',
        detail: 'Todas as tarxetas gardadas e a súa programación de repasos.',
      },
      history: {
        label: 'Historial de análises',
        detail: 'As capturas analizadas e os seus resultados.',
      },
    },
    kept: 'Non se borran as túas ROMs, os teus estados gardados, os teus axustes nin o teu token de WaniKani.',
    resetting: 'Reiniciando…',
    reset: 'Reiniciar progreso!',
    done: 'Progreso reiniciado.',
    confirmTitle: 'Seguro que queres reiniciar o teu progreso?',
    confirmLabel: 'Si, borralo todo',
    confirmIntro: 'Borrarase para sempre deste navegador:',
    cannotUndo: 'Non se pode desfacer.',
    wanikaniUntouched: ' WaniKani non se toca.',
  },
}
