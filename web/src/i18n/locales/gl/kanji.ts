import type { Messages } from '../es'

export const kanji: Messages['kanji'] = {
  stages: {
    new: 'Novo',
    apprentice: 'Aprendiz',
    guru: 'Gurú',
    master: 'Mestre',
    enlightened: 'Iluminado',
    burned: 'Queimado',
  },
  percent: (value) => `${value} %`,
  outsideJlpt: 'Fóra do JLPT',
  overview: {
    seenInGame: 'Vistos no xogo',
    inDeck: 'No teu mazo',
    guruOrAbove: 'Gurú ou máis',
    burned: 'Queimados',
  },
  coverage: {
    title: 'Cobertura',
    scopes: {
      joyo: {
        title: 'Xaponés de uso común',
        description: 'Os 2136 kanji jōyō, os que se usan na prensa, nos libros e nos xogos',
      },
      jlpt: {
        title: 'Todo o JLPT',
        description: 'Os kanji dos niveis N5 a N1',
      },
    },
    summary: (learned, seen, seenPercentage, total) =>
      `${learned} aprendidos (Gurú ou máis) · ${seen} vistos (${seenPercentage}) de ${total}`,
  },
  distribution: {
    title: 'Etapas',
    chartType: 'Tipo de gráfico',
    stacked: 'Barra',
    columns: 'Gráfico de barras',
    stageCount: (stage, count) => `${stage}: ${count}`,
    stageKanjiCount: (stage, count) => `${stage}: ${count} kanji`,
  },
  jlptTable: {
    title: 'Por nivel JLPT',
    level: 'Nivel',
    seen: 'Vistos',
    guruOrAbove: 'Gurú ou máis',
    learnedShare: (percentage) => `${percentage} % en Gurú ou máis`,
  },
  historyImport: {
    description:
      'Analizaches pantallas antes de que existise o seguimento? Conta os kanji do teu historial (as pantallas xa contadas non se repiten).',
    action: 'Contar kanji do historial',
    result: (count) => `${count} kanji actualizados`,
  },
  wanikani: {
    syncing: 'Sincronizando…',
    sync: 'Sincronizar con WaniKani',
    connectBefore: 'Trae aquí o teu progreso de WaniKani engadindo o teu token en',
    settings: 'Axustes',
    synced: ({ total, added, updated }) =>
      added + updated > 0 ? `${total} kanji sincronizados: ${added} novos e ${updated} actualizados.` : `${total} kanji sincronizados. Todo estaba ao día.`,
    lastSync: (date) => `Última sincronización: ${date}`,
    autoSync: {
      done: 'Sincronización automática de stats con WaniKani completada',
      failed: 'Sincronización de stats con WaniKani fallida',
      failedDetail: 'Non se puideron actualizar os stats e poden estar desactualizados.',
      showMore: 'Ver máis',
    },
  },
  browser: {
    title: 'Os teus kanji',
    searchPlaceholder: 'Kanji, significado ou lectura…',
    allStages: 'Todas as etapas',
    allJlpt: 'Todos os JLPT',
    sources: {
      all: 'Calquera orixe',
      game: 'Vistos no xogo',
      deck: 'No mazo',
      wanikani: 'De WaniKani',
    },
    sorts: {
      mostSeen: 'Máis vistos',
      recent: 'Vistos recentemente',
      weakest: 'Menos dominados',
      jlpt: 'Por nivel JLPT',
    },
    includeUntracked: 'Amosar tamén os kanji do JLPT que aínda non comezaches',
    groupedByJlpt: (count) => `${count} kanji · agrupados por nivel JLPT`,
    groupedByStage: (count) => `${count} kanji · agrupados por etapa`,
    sectionSummary: (count, learned) => `${count} kanji · ${learned} aprendidos`,
    levelTotal: (total) => ` · ${total} no nivel`,
    tileTitle: (meaning, stage, timesSeen) =>
      `${meaning} · ${stage} · visto ${timesSeen === 1 ? '1 vez' : `${timesSeen} veces`}`,
  },
  detail: {
    burned: 'Dominado. Xa non precisas repasalo.',
    onWanikani: (level) => `Estás subíndoo en WaniKani (nivel ${level}).`,
    nextWanikaniReview: (date) => ` Próximo repaso alí: ${date}.`,
    addToStart: 'Engádeo ao mazo para comezar a subilo de etapa con repasos.',
    remainingBefore: 'Faltan ',
    correctReviews: (count) => (count === 1 ? 'repaso correcto' : 'repasos correctos'),
    aboutDays: (days) => ` (uns ${days} días)`,
    toReach: 'para chegar a',
    seenInGame: 'Visto no xogo',
    times: (count) => (count === 1 ? '1 vez' : `${count} veces`),
    firstAndLastSeen: 'Primeira / última vez',
    deck: 'Mazo',
    deckSummary: (streak, lapses, dueAt) => `${streak} acertos seguidos · ${lapses} fallos · próximo repaso ${dueAt}`,
    wanikaniSummary: (stage, srsStage, level) => `${stage} (etapa ${srsStage}) · nivel ${level}`,
    known: 'Sáboo',
    addToDeck: 'Engadir ao mazo',
    screensTitle: 'Pantallas onde aparece',
  },
}
