import type { Messages } from '../es'

export const kanji: Messages['kanji'] = {
  stages: {
    new: 'Berria',
    apprentice: 'Ikastuna',
    guru: 'Guru',
    master: 'Maisua',
    enlightened: 'Argitua',
    burned: 'Erreta',
  },
  percent: (value) => `%${value}`,
  outsideJlpt: 'JLPTtik kanpo',
  overview: {
    seenInGame: 'Jokoan ikusiak',
    inDeck: 'Zure sortan',
    guruOrAbove: 'Guru edo gorago',
    burned: 'Erretak',
  },
  coverage: {
    title: 'Estaldura',
    scopes: {
      joyo: {
        title: 'Japoniera arrunta',
        description: '2136 jōyō kanjiak, prentsan, liburuetan eta jokoetan erabiltzen direnak',
      },
      jlpt: {
        title: 'JLPT osoa',
        description: 'N5etik N1era bitarteko mailetako kanjiak',
      },
    },
    summary: (learned, seen, seenPercentage, total) =>
      `${learned} ikasita (Guru edo gorago) · ${seen} ikusita (${seenPercentage}), guztira ${total}`,
  },
  distribution: {
    title: 'Etapak',
    chartType: 'Grafiko mota',
    stacked: 'Barra',
    columns: 'Barra-grafikoa',
    stageCount: (stage, count) => `${stage}: ${count}`,
    stageKanjiCount: (stage, count) => `${stage}: ${count} kanji`,
  },
  jlptTable: {
    title: 'JLPT mailaka',
    level: 'Maila',
    seen: 'Ikusiak',
    guruOrAbove: 'Guru edo gorago',
    learnedShare: (percentage) => `%${percentage} Guru edo gorago`,
  },
  historyImport: {
    description:
      'Jarraipena egon aurretik aztertu zenituen pantailak? Zenbatu zure historiako kanjiak (dagoeneko zenbatutako pantailak ez dira errepikatzen).',
    action: 'Zenbatu historiako kanjiak',
    result: (count) => `${count} kanji eguneratuta`,
  },
  wanikani: {
    syncing: 'Sinkronizatzen…',
    sync: 'Sinkronizatu WaniKanirekin',
    connectBefore: 'Ekarri hona zure WaniKaniko aurrerapena, tokena gehituz hemen:',
    settings: 'Ezarpenak',
    synced: ({ total, added, updated }) =>
      added + updated > 0 ? `${total} kanji sinkronizatuta: ${added} berri eta ${updated} eguneratuta.` : `${total} kanji sinkronizatuta. Dena eguneratuta zegoen.`,
    lastSync: (date) => `Azken sinkronizazioa: ${date}`,
    autoSync: {
      done: 'Estatistiken sinkronizazio automatikoa WaniKanirekin osatuta',
      failed: 'Estatistiken sinkronizazioak WaniKanirekin huts egin du',
      failedDetail: 'Ezin izan dira estatistikak eguneratu eta zaharkituta egon daitezke.',
      showMore: 'Ikusi gehiago',
    },
  },
  browser: {
    title: 'Zure kanjiak',
    searchPlaceholder: 'Kanjia, esanahia edo irakurketa…',
    allStages: 'Etapa guztiak',
    allJlpt: 'JLPT maila guztiak',
    sources: {
      all: 'Edozein jatorri',
      game: 'Jokoan ikusiak',
      deck: 'Sortan',
      wanikani: 'WaniKanitik',
    },
    sorts: {
      mostSeen: 'Gehien ikusiak',
      recent: 'Azkenaldian ikusiak',
      weakest: 'Gutxien menderatuak',
      jlpt: 'JLPT mailaka',
    },
    includeUntracked: 'Erakutsi oraindik hasi ez dituzun JLPTko kanjiak ere',
    groupedByJlpt: (count) => `${count} kanji · JLPT mailaka multzokatuta`,
    groupedByStage: (count) => `${count} kanji · etapaka multzokatuta`,
    sectionSummary: (count, learned) => `${count} kanji · ${learned} ikasita`,
    levelTotal: (total) => ` · ${total} mailan`,
    tileTitle: (meaning, stage, timesSeen) =>
      `${meaning} · ${stage} · ${timesSeen === 1 ? 'behin ikusia' : `${timesSeen} aldiz ikusia`}`,
  },
  detail: {
    burned: 'Menderatuta. Ez duzu gehiago errepasatu beharrik.',
    onWanikani: (level) => `WaniKanin igotzen ari zara (${level}. maila).`,
    nextWanikaniReview: (date) => ` Hango hurrengo errepasoa: ${date}.`,
    addToStart: 'Gehitu sortara errepasoekin etapaz igotzen hasteko.',
    remainingBefore: '',
    correctReviews: (count) => (count === 1 ? 'errepaso zuzen gehiago behar duzu' : 'errepaso zuzen gehiago behar dituzu'),
    aboutDays: (days) => ` (${days === 1 ? 'egun bat' : `${days} egun`} inguru)`,
    toReach: 'etapa honetara iristeko:',
    seenInGame: 'Jokoan ikusia',
    times: (count) => (count === 1 ? 'behin' : `${count} aldiz`),
    firstAndLastSeen: 'Lehen / azken aldia',
    deck: 'Sorta',
    deckSummary: (streak, lapses, dueAt) =>
      `${streak} asmatze jarraian · ${lapses} huts · hurrengo errepasoa: ${dueAt}`,
    wanikaniSummary: (stage, srsStage, level) => `${stage} (${srsStage}. etapa) · ${level}. maila`,
    known: 'Badakit',
    addToDeck: 'Gehitu sortara',
    screensTitle: 'Agertzen deneko pantailak',
  },
}
