import type { Messages } from '../es'

export const settings: Messages['settings'] = {
  title: 'Ezarpenak',
  loadError: 'Ezin izan da Jappiren zerbitzariarekin konektatu. Martxan al dago `npm run dev`?',
  save: 'Gorde',
  language: {
    title: 'Hizkuntza',
    label: 'Interfazearen hizkuntza',
    hint: 'Claudek ere hizkuntza honetan azaltzen ditu pantailak. Aurreko azterketak egin ziren hizkuntzan geratzen dira.',
  },
  apiKeyNotice: {
    title: 'Claude-ren API gakoa falta da',
    intro:
      'Jappik Claude erabiltzen du jokoaren pantaila irakurri eta kanjiak azaltzeko, eta horretarako Anthropic-en API gako bat behar du.',
    consequence:
      'Gakorik gabe jolastu, zure txartelak errepasatu eta historia kontsultatu dezakezu, baina Aztertu botoiak (eta T teklak) ez du funtzionatuko.',
    howTo: 'Sortu console.anthropic.com › API Keys atalean, itsatsi Ezarpenak › Claude bidezko azterketa atalean eta sakatu Gorde.',
    later: 'Geroago',
    openSettings: 'Joan Ezarpenetara',
  },
  claude: {
    title: 'Claude bidezko azterketa',
    apiKey: 'Anthropic-en API gakoa',
    testing: 'Probatzen…',
    apiKeyWorks: (model) => `API gakoak funtzionatzen du eta eredu honetarako sarbidea du: ${model}`,
    test: 'Probatu',
    savedKey: (key) => `Gordeta: ${key}. `,
    noSavedKey: 'Oraindik ez dago bat ere gordeta. ',
    apiKeyHintBefore: 'Sortu console.anthropic.com › API Keys atalean. Hemen gordetzen da: ',
    apiKeyHintAfter: ', ordenagailu honetan soilik.',
    model: 'Eredua',
    modelDescriptions: {
      'claude-haiku-5-5': 'Azkarra eta oso merkea. Hasteko gomendatua.',
      'claude-sonnet-5-5': 'Zehatzagoa kanji txiki edo anbiguoekin.',
      'claude-opus-5-5': 'Gaitasun handiena eta garestiena.',
    },
    costPerScreen: (cost) => `≈ $${cost} pantailako`,
    effort: 'Arrazoitze-ahalegina',
    efforts: {
      low: 'Txikia · azkarragoa eta merkeagoa',
      medium: 'Ertaina',
      high: 'Handia · zainduagoa eta motelagoa',
    },
  },
  voice: {
    title: 'Ahotsa',
    speaker: 'VOICEVOX ahotsa',
    test: '🔊 Probatu',
    missingBefore: 'VOICEVOX ez dago instalatuta. Ahoskera entzuteko, instalatu honekin: ',
    missingDownloadBefore: 'VOICEVOX ez dago instalatuta. Ahoskera entzuteko, deskargatu hemendik: ',
    missingAfter: '.',
  },
  wanikani: {
    token: 'APIaren token pertsonala',
    optional: 'Aukerakoa',
    hint: 'WaniKani › Settings › API Tokens (irakurtzeko baimena nahikoa da). Nabigatzaile honetan gordetzen da eta WaniKanira soilik bidaltzen da. Sinkronizatu Estatistikak fitxatik.',
    saved: 'Tokena gordeta.',
  },
  emulator: {
    title: 'Emuladorea',
    core: 'Nintendo DSren nukleoa',
    coreHint: 'Partida bat irekita dagoela aldatzen bada, orria berriro kargatzen da.',
    needsGame: 'Ireki joko bat iragazkia eta abiadurak aldatzeko.',
    shader: 'Pantaila-iragazkia',
    noShader: 'Bat ere ez',
    shaderHint:
      'Pantailen itxura aldatzen du, adibidez monitore zahar bat (CRT) imitatuz edo pixelak leunduz.',
    speedTitle: 'Abiadura-kontrola',
    speedControls: 'Gaitu abiadura-kontrolak',
    speedDiscouraged:
      'Ez da gomendagarria: jokoa azkartzeak testuak saltatzera bultzatzen du. Osorik irakurtzea da ikasten eta istorioan murgiltzen gehien laguntzen dizuna.',
    fastForward: 'Aurrera azkarraren abiadura',
    fastForwardKey: 'Aurrera azkarraren tekla',
    fastForwardHold: 'Eutsi sakatuta',
    fastForwardToggle: 'Sakatu aktibatzeko edo desaktibatzeko',
    slowMotion: 'Kamera geldoaren abiadura',
    ratio: (ratio: string) => (ratio === 'unlimited' ? 'Mugarik gabe' : `×${Number(ratio)}`),
    rewind: 'Atzera egitea',
    rewindHint:
      'Segundo batzuk atzera egiteko aukera ematen du. Jokoa berrabiaraztean aplikatzen da eta memoria pixka bat gehiago erabiltzen du.',
    enabled: 'Aktibatuta',
    disabled: 'Desaktibatuta',
    speedKeysHint:
      'Kamera geldoa eta atzera egitea ere teklekin aktibatzen dira; esleitu itzazu Kontroletan.',
    advancedWarning:
      '⚠ Aukera aurreratuek EmulatorJS-ren menu osorako sarbidea ematen dute. Batzuek arkatz ukimena, T bidezko azterketa edo gordetzea hautsi ditzakete. Zure ardurapean aldatu.',
    advanced: 'Emuladorearen aukera aurreratuak',
  },
  danger: {
    title: '⚠ Arrisku-eremua! ⚠',
    introBefore: 'Zure aurrerapena berrezartzen du ',
    introEmphasis: 'nabigatzaile honetan soilik',
    introAfter:
      '. Zure WaniKani kontua ez da ukitzen: ez da ezer bidaltzen, eta nahi duzunean berriro sinkroniza dezakezu Estatistikak fitxatik.',
    whatToDelete: 'Zer ezabatu',
    options: {
      kanji: {
        label: 'Kanjien aurrerapena',
        detail: 'Ikusitako kanjiak, badakizula markatutakoak eta WaniKanitik inportatutako mailak.',
      },
      deck: {
        label: 'Errepaso-sorta',
        detail: 'Gordetako txartel guztiak eta haien errepaso-programazioa.',
      },
      history: {
        label: 'Azterketen historia',
        detail: 'Aztertutako pantaila-argazkiak eta haien emaitzak.',
      },
    },
    kept: 'Ez dira ezabatzen zure ROMak, gordetako egoerak, ezarpenak eta WaniKaniko tokena.',
    resetting: 'Berrezartzen…',
    reset: 'Berrezarri aurrerapena!',
    done: 'Aurrerapena berrezarrita.',
    confirmTitle: 'Ziur zure aurrerapena berrezarri nahi duzula?',
    confirmLabel: 'Bai, ezabatu dena',
    confirmIntro: 'Betiko ezabatuko da nabigatzaile honetatik:',
    cannotUndo: 'Ezin da desegin.',
    wanikaniUntouched: ' WaniKani ez da ukitzen.',
  },
}
