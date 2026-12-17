import type { Messages } from '../es'

export const tutorial: Messages['tutorial'] = {
  welcome: {
    title: 'Dámosche a benvida a Jappi!',
    intro:
      'Jappi axúdache a aprender a ler xaponés mentres xogas a xogos de Nintendo DS en xaponés. Premes unha tecla e Claude explícache o texto da pantalla: lecturas, tradución, palabras, gramática e kanji.',
    question: 'Queres un percorrido rápido pola interface? Dura un minuto e podes saír cando queiras.',
    start: 'Comezar o titorial',
    skip: 'Saltar',
  },
  progress: (step, total) => `Paso ${step} de ${total}`,
  exit: 'Saír do titorial',
  previous: 'Anterior',
  next: 'Seguinte',
  finish: 'Rematar',
  replay: 'Ver o titorial',
  steps: {
    library: {
      title: 'Biblioteca',
      body: 'Aquí escolles a que xogar. Copia as túas ROM (.nds, .zip ou .7z) no cartafol roms do proxecto; desde a biblioteca podes abrir ese cartafol e buscar entre os teus xogos.',
    },
    settings: {
      title: 'Axustes',
      body: 'Antes de analizar, engade aquí a túa API key de Anthropic. Tamén podes cambiar o idioma, o modelo de Claude e a voz, e conectar a túa conta de WaniKani.',
    },
    analyze: {
      title: 'Analizar',
      body: 'Cando apareza texto no xogo, preme este botón ou a tecla T. O xogo detense mentres Claude le a pantalla; volve premer T para seguir xogando.',
    },
    analysis: {
      title: 'Análise',
      body: 'Aquí aparece o resultado: cada liña con furigana e tradución, as súas palabras, a gramática e os kanji. Desde cada palabra podes escoitar a súa pronuncia e engadila ao repaso.',
    },
    review: {
      title: 'Repaso',
      body: 'As palabras e kanji que engadas convértense en tarxetas. Repásaas aquí e valora cada unha (Outra vez, Difícil, Ben ou Fácil) para decidir cando volve saír.',
    },
    history: {
      title: 'Historial',
      body: 'Cada pantalla analizada gárdase aquí coa súa captura. Podes buscar no historial e volver abrir calquera análise sen pagar outra vez.',
    },
    stats: {
      title: 'Estatísticas',
      body: 'Mira cantos kanji viches e aprendiches, o teu avance no JLPT e nos jōyō, e sincroniza o teu progreso con WaniKani.',
    },
    saveStates: {
      title: 'Estados',
      body: 'Garda a partida en calquera momento nunha das 5 rañuras de cada xogo e volve a ese punto exacto cando queiras.',
    },
    appearance: {
      title: 'Personalizar',
      body: 'Cambia entre modo claro e escuro, escolle outra paleta de cores ou crea a túa.',
    },
    controls: {
      title: 'Controis',
      body: 'Aquí tes os controis de teclado, rato e mando. Se queres repetir este titorial, tamén o atoparás aquí.',
    },
  },
}
