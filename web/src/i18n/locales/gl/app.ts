import type { Messages } from '../es'

export const app: Messages['app'] = {
  noGameRunning: 'Ningún xogo en marcha',
  framesPerSecond: 'Fotogramas por segundo',
  switchToLight: 'Cambiar ao modo claro',
  switchToDark: 'Cambiar ao modo escuro',
  starting: 'Arrancando…',
  paused: 'Pausa',
  status: {
    playing: (rom) => `Xogando: ${rom}`,
    loadedState: (name) => `Cargado: ${name}`,
    romMissing: (rom) => `${rom} xa non está no cartafol de ROMs`,
    romNotFound: (rom) => `Non se atopou ${rom} no cartafol de ROMs`,
    emptySlot: (slot, rom) => `A rañura ${slot} de ${rom} está baleira`,
    emulatorFailed: (reason) => `Non se puido arrancar o emulador: ${reason}`,
  },
  menu: {
    gameMenu: 'Menú do xogo',
    analyze: 'Analizar',
    pause: 'Pausa',
    resume: 'Seguir',
    saveStates: 'Estados',
    moreOptions: 'Máis opcións',
    library: 'Biblioteca',
    stats: 'Estatísticas',
    controls: 'Controis',
    appearance: 'Personalizar',
    settings: 'Axustes',
  },
  tabs: {
    analysis: 'Análise',
    review: 'Repaso',
    history: (count) => `Historial (${count})`,
  },
  restart: {
    romTitle: 'Cambiar de xogo?',
    coreTitle: 'Cambiar de núcleo?',
    romConfirm: 'Cambiar de xogo',
    coreConfirm: 'Cambiar e reiniciar',
    romBody: (current, next) => `Vas saír de ${current} para abrir ${next}.`,
    coreBody: (core) => `O emulador reiniciarase con ${core}.`,
    unsavedWarning:
      'O que avanzases desde o teu último gardado perderase. As partidas gardadas dentro do xogo consérvanse; se queres poder volver a este momento exacto, cancela e crea antes un estado.',
  },
  controls: {
    title: 'Controis',
    analyzeKey: 'Analiza a pantalla; prémea outra vez para seguir xogando',
    mouse: 'Rato',
    mouseDetail: 'Sobre a pantalla inferior actúa como o lapis táctil',
    gamepad: 'Mando e teclado',
    gamepadDetail: 'Configúranse desde a icona do mando da barra do emulador',
  },
  dialog: {
    close: 'Pechar',
    cancel: 'Cancelar',
  },
}
