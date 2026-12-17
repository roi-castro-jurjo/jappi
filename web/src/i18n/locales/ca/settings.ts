import type { Messages } from '../es'

export const settings: Messages['settings'] = {
  title: 'Configuració',
  loadError: 'No s’ha pogut connectar amb el servidor de Jappi. S’està executant `npm run dev`?',
  save: 'Desa',
  language: {
    title: 'Llengua',
    label: 'Llengua de la interfície',
    hint: 'També és la llengua en què Claude explica les pantalles. Les anàlisis anteriors es mantenen en la llengua en què es van fer.',
  },
  apiKeyNotice: {
    title: 'Falta la clau de l’API de Claude',
    intro:
      'Jappi fa servir Claude per llegir la pantalla del joc i explicar-te els kanji, i per això necessita una clau de l’API d’Anthropic.',
    consequence:
      'Sense ella pots jugar, repassar les teves targetes i consultar l’historial, però el botó Analitza (i la tecla T) no funcionarà.',
    howTo: 'Crea-la a console.anthropic.com › API Keys, enganxa-la a Configuració › Anàlisi amb Claude i prem Desa.',
    later: 'Més tard',
    openSettings: 'Vés a Configuració',
  },
  claude: {
    title: 'Anàlisi amb Claude',
    apiKey: 'Clau de l’API d’Anthropic',
    testing: 'S’està provant…',
    apiKeyWorks: (model) => `La clau de l’API funciona i té accés a ${model}`,
    test: 'Prova',
    savedKey: (key) => `Desada: ${key}. `,
    noSavedKey: 'Encara no n’hi ha cap de desada. ',
    apiKeyHintBefore: 'Crea-la a console.anthropic.com › API Keys. Es desa a ',
    apiKeyHintAfter: ', només en aquest ordinador.',
    model: 'Model',
    modelDescriptions: {
      'claude-haiku-5-5': 'Ràpid i molt barat. Recomanat per començar.',
      'claude-sonnet-5-5': 'Més precís amb kanji petits o ambigus.',
      'claude-opus-5-5': 'El més capaç i el més car.',
    },
    costPerScreen: (cost) => `≈ $${cost} per pantalla`,
    effort: 'Esforç de raonament',
    efforts: {
      low: 'Baix · més ràpid i barat',
      medium: 'Mitjà',
      high: 'Alt · més acurat i lent',
    },
  },
  voice: {
    title: 'Veu',
    speaker: 'Veu de VOICEVOX',
    test: '🔊 Prova',
    missingBefore: 'VOICEVOX no està instal·lat. Instal·la’l amb ',
    missingDownloadBefore: 'VOICEVOX no està instal·lat. Baixa’l de ',
    missingAfter: ' per escoltar la pronunciació.',
  },
  wanikani: {
    token: 'Token personal de l’API',
    optional: 'Opcional',
    hint: 'WaniKani › Settings › API Tokens (n’hi ha prou amb només lectura). Es desa en aquest navegador i només s’envia a WaniKani. Sincronitza des de la pestanya Estadístiques.',
    saved: 'Token desat.',
  },
  emulator: {
    title: 'Emulador',
    core: 'Nucli de Nintendo DS',
    coreHint: 'Si el canvies amb una partida oberta, es recarrega la pàgina.',
    needsGame: 'Obre un joc per canviar el filtre i les velocitats.',
    shader: 'Filtre de pantalla',
    noShader: 'Cap',
    shaderHint:
      'Canvia com es veuen les pantalles, per exemple imitant un monitor antic (CRT) o suavitzant els píxels.',
    speedTitle: 'Control de velocitat',
    speedControls: 'Habilita els controls de velocitat',
    speedDiscouraged:
      'No recomanat: accelerar el joc convida a saltar-se textos. Llegir-los sencers és el que més t’ajuda a aprendre i a endinsar-te en la història.',
    fastForward: 'Velocitat de l’avançament ràpid',
    fastForwardKey: 'Tecla d’avançament ràpid',
    fastForwardHold: 'Mantenir premuda',
    fastForwardToggle: 'Prémer per activar o desactivar',
    slowMotion: 'Velocitat de la càmera lenta',
    ratio: (ratio: string) => (ratio === 'unlimited' ? 'Sense límit' : `×${Number(ratio)}`),
    rewind: 'Rebobinat',
    rewindHint:
      'Permet tornar uns segons enrere. S’aplica en reiniciar el joc i fa servir una mica més de memòria.',
    enabled: 'Activat',
    disabled: 'Desactivat',
    speedKeysHint:
      'La càmera lenta i el rebobinat també s’activen amb tecles; assigna-les a Controls.',
    advancedWarning:
      '⚠ Les opcions avançades donen accés a tot el menú d’EmulatorJS. Algunes poden trencar el llapis tàctil, l’anàlisi amb la T o el desament. Toca-les sota la teva responsabilitat.',
    advanced: 'Opcions avançades de l’emulador',
  },
  danger: {
    title: '⚠ Zona de perill! ⚠',
    introBefore: 'Reinicia el teu progrés ',
    introEmphasis: 'només en aquest navegador',
    introAfter:
      '. El teu compte de WaniKani no es toca: no s’hi envia res i el podràs tornar a sincronitzar des d’Estadístiques quan vulguis.',
    whatToDelete: 'Què vols esborrar',
    options: {
      kanji: {
        label: 'Progrés dels kanji',
        detail: 'Kanji vistos, marcats com a sabuts i nivells importats de WaniKani.',
      },
      deck: {
        label: 'Baralla de repàs',
        detail: 'Totes les targetes desades i la programació dels seus repassos.',
      },
      history: {
        label: 'Historial d’anàlisis',
        detail: 'Les captures analitzades i els seus resultats.',
      },
    },
    kept: 'No s’esborren les teves ROMs, els estats desats, la configuració ni el token de WaniKani.',
    resetting: 'S’està reiniciant…',
    reset: 'Reinicia el progrés!',
    done: 'S’ha reiniciat el progrés.',
    confirmTitle: 'Segur que vols reiniciar el teu progrés?',
    confirmLabel: 'Sí, esborra-ho tot',
    confirmIntro: 'S’esborrarà per sempre d’aquest navegador:',
    cannotUndo: 'No es pot desfer.',
    wanikaniUntouched: ' WaniKani no es toca.',
  },
}
