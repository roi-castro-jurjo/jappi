import type { Messages } from '../es'

export const kanji: Messages['kanji'] = {
  stages: {
    new: 'Nou',
    apprentice: 'Aprenent',
    guru: 'Guru',
    master: 'Mestre',
    enlightened: 'Il·luminat',
    burned: 'Cremat',
  },
  percent: (value) => `${value} %`,
  outsideJlpt: 'Fora del JLPT',
  overview: {
    seenInGame: 'Vistos al joc',
    inDeck: 'A la teva baralla',
    guruOrAbove: 'Guru o més',
    burned: 'Cremats',
  },
  coverage: {
    title: 'Cobertura',
    scopes: {
      joyo: {
        title: 'Japonès d’ús comú',
        description: 'Els 2136 kanji jōyō, els que s’utilitzen a la premsa, als llibres i als jocs',
      },
      jlpt: {
        title: 'Tot el JLPT',
        description: 'Els kanji dels nivells N5 a N1',
      },
    },
    summary: (learned, seen, seenPercentage, total) =>
      `${learned} apresos (Guru o més) · ${seen} vistos (${seenPercentage}) de ${total}`,
  },
  distribution: {
    title: 'Etapes',
    chartType: 'Tipus de gràfic',
    stacked: 'Barra',
    columns: 'Gràfic de barres',
    stageCount: (stage, count) => `${stage}: ${count}`,
    stageKanjiCount: (stage, count) => `${stage}: ${count} kanji`,
  },
  jlptTable: {
    title: 'Per nivell JLPT',
    level: 'Nivell',
    seen: 'Vistos',
    guruOrAbove: 'Guru o més',
    learnedShare: (percentage) => `${percentage} % a Guru o més`,
  },
  historyImport: {
    description:
      'Vas analitzar pantalles abans que existís el seguiment? Compta els kanji del teu historial (les pantalles ja comptades no es repeteixen).',
    action: 'Compta els kanji de l’historial',
    result: (count) => `${count} kanji actualitzats`,
  },
  wanikani: {
    syncing: 'S’està sincronitzant…',
    sync: 'Sincronitza amb WaniKani',
    connectBefore: 'Porta aquí el teu progrés de WaniKani afegint el teu token a',
    settings: 'Configuració',
    synced: ({ total, added, updated }) =>
      added + updated > 0 ? `${total} kanji sincronitzats: ${added} de nous i ${updated} d’actualitzats.` : `${total} kanji sincronitzats. Tot estava al dia.`,
    lastSync: (date) => `Última sincronització: ${date}`,
    autoSync: {
      done: 'Sincronització automàtica d’estadístiques amb WaniKani completada',
      failed: 'Sincronització d’estadístiques amb WaniKani fallida',
      failedDetail: 'No s’han pogut actualitzar les estadístiques i poden estar desactualitzades.',
      showMore: 'Mostra’n més',
    },
  },
  browser: {
    title: 'Els teus kanji',
    searchPlaceholder: 'Kanji, significat o lectura…',
    allStages: 'Totes les etapes',
    allJlpt: 'Tots els nivells JLPT',
    sources: {
      all: 'Qualsevol origen',
      game: 'Vistos al joc',
      deck: 'A la baralla',
      wanikani: 'De WaniKani',
    },
    sorts: {
      mostSeen: 'Més vistos',
      recent: 'Vistos recentment',
      weakest: 'Menys dominats',
      jlpt: 'Per nivell JLPT',
    },
    includeUntracked: 'Mostra també els kanji del JLPT que encara no has començat',
    groupedByJlpt: (count) => `${count} kanji · agrupats per nivell JLPT`,
    groupedByStage: (count) => `${count} kanji · agrupats per etapa`,
    sectionSummary: (count, learned) => `${count} kanji · ${learned} apresos`,
    levelTotal: (total) => ` · ${total} al nivell`,
    tileTitle: (meaning, stage, timesSeen) =>
      `${meaning} · ${stage} · vist ${timesSeen === 1 ? '1 vegada' : `${timesSeen} vegades`}`,
  },
  detail: {
    burned: 'Dominat. Ja no cal que el repassis.',
    onWanikani: (level) => `L’estàs pujant a WaniKani (nivell ${level}).`,
    nextWanikaniReview: (date) => ` Proper repàs allà: ${date}.`,
    addToStart: 'Afegeix-lo a la baralla per començar a pujar-lo d’etapa amb repassos.',
    remainingBefore: 'Necessites ',
    correctReviews: (count) => (count === 1 ? 'repàs correcte' : 'repassos correctes'),
    aboutDays: (days) => (days === 1 ? ' (un dia)' : ` (uns ${days} dies)`),
    toReach: 'per arribar a',
    seenInGame: 'Vist al joc',
    times: (count) => (count === 1 ? '1 vegada' : `${count} vegades`),
    firstAndLastSeen: 'Primera / última vegada',
    deck: 'Baralla',
    deckSummary: (streak, lapses, dueAt) =>
      `${streak === 1 ? '1 encert' : `${streak} encerts seguits`} · ${lapses} ${lapses === 1 ? 'error' : 'errors'}` +
      ` · proper repàs ${dueAt}`,
    wanikaniSummary: (stage, srsStage, level) => `${stage} (etapa ${srsStage}) · nivell ${level}`,
    known: 'Me’l sé',
    addToDeck: 'Afegeix a la baralla',
    screensTitle: 'Pantalles on apareix',
  },
}
