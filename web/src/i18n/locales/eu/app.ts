import type { Messages } from '../es'

export const app: Messages['app'] = {
  noGameRunning: 'Ez dago jokorik martxan',
  framesPerSecond: 'Fotogramak segundoko',
  switchToLight: 'Aldatu modu argira',
  switchToDark: 'Aldatu modu ilunera',
  starting: 'Abiarazten…',
  paused: 'Pausatuta',
  status: {
    playing: (rom) => `Jokatzen: ${rom}`,
    loadedState: (name) => `Kargatuta: ${name}`,
    romMissing: (rom) => `${rom} jada ez dago ROMen karpetan`,
    romNotFound: (rom) => `Ez da aurkitu ${rom} ROMen karpetan`,
    emptySlot: (slot, rom) => `${rom}: ${slot}. zirrikitua hutsik dago`,
    emulatorFailed: (reason) => `Ezin izan da emuladorea abiarazi: ${reason}`,
  },
  menu: {
    gameMenu: 'Jokoaren menua',
    analyze: 'Aztertu',
    pause: 'Pausatu',
    resume: 'Jarraitu',
    saveStates: 'Egoerak',
    moreOptions: 'Aukera gehiago',
    library: 'Liburutegia',
    stats: 'Estatistikak',
    controls: 'Kontrolak',
    appearance: 'Pertsonalizatu',
    settings: 'Ezarpenak',
  },
  tabs: {
    analysis: 'Azterketa',
    review: 'Errepasoa',
    history: (count) => `Historia (${count})`,
  },
  restart: {
    romTitle: 'Jokoz aldatu?',
    coreTitle: 'Nukleoz aldatu?',
    romConfirm: 'Aldatu jokoa',
    coreConfirm: 'Aldatu eta berrabiarazi',
    romBody: (current, next) => `${current} utzi eta ${next} irekiko duzu.`,
    coreBody: (core) => `Emuladorea nukleo honekin berrabiaraziko da: ${core}.`,
    unsavedWarning:
      'Azken gordetzetik aurrera egindakoa galdu egingo da. Jokoaren barruan gordetako partidak mantentzen dira; une zehatz honetara itzuli nahi baduzu, utzi eta sortu egoera bat lehenago.',
  },
  controls: {
    title: 'Kontrolak',
    analyzeKey: 'Pantaila aztertzen du; sakatu berriro jokatzen jarraitzeko',
    mouse: 'Sagua',
    mouseDetail: 'Beheko pantailaren gainean arkatz ukitzailearen lana egiten du',
    gamepad: 'Kontrolagailua eta teklatua',
    gamepadDetail: 'Emuladorearen barrako kontrolagailuaren ikonotik konfiguratzen dira',
  },
  dialog: {
    close: 'Itxi',
    cancel: 'Utzi',
  },
}
