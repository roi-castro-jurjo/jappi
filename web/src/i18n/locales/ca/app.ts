import type { Messages } from '../es'

export const app: Messages['app'] = {
  noGameRunning: 'Cap joc en marxa',
  framesPerSecond: 'Fotogrames per segon',
  switchToLight: 'Canvia al mode clar',
  switchToDark: 'Canvia al mode fosc',
  starting: 'S’està iniciant…',
  paused: 'Pausa',
  status: {
    playing: (rom) => `Jugant: ${rom}`,
    loadedState: (name) => `Carregat: ${name}`,
    romMissing: (rom) => `${rom} ja no és a la carpeta de ROMs`,
    romNotFound: (rom) => `No s’ha trobat ${rom} a la carpeta de ROMs`,
    emptySlot: (slot, rom) => `La ranura ${slot} és buida (${rom})`,
    emulatorFailed: (reason) => `No s’ha pogut iniciar l’emulador: ${reason}`,
  },
  menu: {
    gameMenu: 'Menú del joc',
    analyze: 'Analitza',
    pause: 'Pausa',
    resume: 'Continua',
    saveStates: 'Estats',
    moreOptions: 'Més opcions',
    library: 'Biblioteca',
    stats: 'Estadístiques',
    controls: 'Controls',
    appearance: 'Personalitza',
    settings: 'Configuració',
  },
  tabs: {
    analysis: 'Anàlisi',
    review: 'Repàs',
    history: (count) => `Historial (${count})`,
  },
  restart: {
    romTitle: 'Vols canviar de joc?',
    coreTitle: 'Vols canviar de nucli?',
    romConfirm: 'Canvia de joc',
    coreConfirm: 'Canvia i reinicia',
    romBody: (current, next) => `Deixaràs ${current} per obrir ${next}.`,
    coreBody: (core) => `L’emulador es reiniciarà amb ${core}.`,
    unsavedWarning:
      'Perdràs el que hagis avançat des de l’última vegada que vas desar. Les partides desades dins del joc es conserven; si vols poder tornar a aquest moment exacte, cancel·la i crea abans un estat.',
  },
  controls: {
    title: 'Controls',
    analyzeKey: 'Analitza la pantalla; torna-la a prémer per continuar jugant',
    mouse: 'Ratolí',
    mouseDetail: 'Sobre la pantalla inferior fa de llapis tàctil',
    gamepad: 'Comandament i teclat',
    gamepadDetail: 'Es configuren des de la icona del comandament de la barra de l’emulador',
  },
  dialog: {
    close: 'Tanca',
    cancel: 'Cancel·la',
  },
}
