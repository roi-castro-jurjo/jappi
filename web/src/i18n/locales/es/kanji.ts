export const kanji = {
  stages: {
    new: 'Nuevo',
    apprentice: 'Aprendiz',
    guru: 'Gurú',
    master: 'Maestro',
    enlightened: 'Iluminado',
    burned: 'Quemado',
  },
  percent: (value: string) => `${value} %`,
  outsideJlpt: 'Fuera del JLPT',
  overview: {
    seenInGame: 'Vistos en el juego',
    inDeck: 'En tu mazo',
    guruOrAbove: 'Gurú o más',
    burned: 'Quemados',
  },
  coverage: {
    title: 'Cobertura',
    scopes: {
      joyo: {
        title: 'Japonés de uso común',
        description: 'Los 2136 kanji jōyō, los que se usan en prensa, libros y juegos',
      },
      jlpt: {
        title: 'Todo el JLPT',
        description: 'Los kanji de los niveles N5 a N1',
      },
    },
    summary: (learned: number, seen: number, seenPercentage: string, total: number) =>
      `${learned} aprendidos (Gurú o más) · ${seen} vistos (${seenPercentage}) de ${total}`,
  },
  distribution: {
    title: 'Etapas',
    chartType: 'Tipo de gráfico',
    stacked: 'Barra',
    columns: 'Gráfico de barras',
    stageCount: (stage: string, count: number) => `${stage}: ${count}`,
    stageKanjiCount: (stage: string, count: number) => `${stage}: ${count} kanji`,
  },
  jlptTable: {
    title: 'Por nivel JLPT',
    level: 'Nivel',
    seen: 'Vistos',
    guruOrAbove: 'Gurú o más',
    learnedShare: (percentage: number) => `${percentage} % en Gurú o más`,
  },
  historyImport: {
    description:
      '¿Analizaste pantallas antes de que existiera el seguimiento? Cuenta los kanji de tu historial (las pantallas ya contadas no se repiten).',
    action: 'Contar kanji del historial',
    result: (count: number) => `${count} kanji actualizados`,
  },
  wanikani: {
    syncing: 'Sincronizando…',
    sync: 'Sincronizar con WaniKani',
    connectBefore: 'Trae aquí tu progreso de WaniKani añadiendo tu token en',
    settings: 'Ajustes',
    synced: ({ total, added, updated }: { total: number; added: number; updated: number }) =>
      added + updated > 0 ? `${total} kanji sincronizados: ${added} nuevos y ${updated} actualizados.` : `${total} kanji sincronizados. Todo estaba al día.`,
    lastSync: (date: string) => `Última sincronización: ${date}`,
    autoSync: {
      done: 'Sincronización automática de stats con WaniKani completada',
      failed: 'Sincronización de stats con WaniKani fallida',
      failedDetail: 'No se han podido actualizar los stats y pueden estar desactualizados.',
      showMore: 'Ver más',
    },
  },
  browser: {
    title: 'Tus kanji',
    searchPlaceholder: 'Kanji, significado o lectura…',
    allStages: 'Todas las etapas',
    allJlpt: 'Todos los JLPT',
    sources: {
      all: 'Cualquier origen',
      game: 'Vistos en el juego',
      deck: 'En el mazo',
      wanikani: 'De WaniKani',
    },
    sorts: {
      mostSeen: 'Más vistos',
      recent: 'Vistos recientemente',
      weakest: 'Menos dominados',
      jlpt: 'Por nivel JLPT',
    },
    includeUntracked: 'Mostrar también los kanji del JLPT que aún no has empezado',
    groupedByJlpt: (count: number) => `${count} kanji · agrupados por nivel JLPT`,
    groupedByStage: (count: number) => `${count} kanji · agrupados por etapa`,
    sectionSummary: (count: number, learned: number) => `${count} kanji · ${learned} aprendidos`,
    levelTotal: (total: number) => ` · ${total} en el nivel`,
    tileTitle: (meaning: string, stage: string, timesSeen: number) =>
      `${meaning} · ${stage} · visto ${timesSeen === 1 ? '1 vez' : `${timesSeen} veces`}`,
  },
  detail: {
    burned: 'Dominado. Ya no necesitas repasarlo.',
    onWanikani: (level: number) => `Lo estás subiendo en WaniKani (nivel ${level}).`,
    nextWanikaniReview: (date: string) => ` Próximo repaso allí: ${date}.`,
    addToStart: 'Añádelo al mazo para empezar a subirlo de etapa con repasos.',
    remainingBefore: 'Faltan ',
    correctReviews: (count: number): string => (count === 1 ? 'repaso correcto' : 'repasos correctos'),
    aboutDays: (days: number) => ` (unos ${days} días)`,
    toReach: 'para llegar a',
    seenInGame: 'Visto en el juego',
    times: (count: number) => (count === 1 ? '1 vez' : `${count} veces`),
    firstAndLastSeen: 'Primera / última vez',
    deck: 'Mazo',
    deckSummary: (streak: number, lapses: number, dueAt: string) =>
      `${streak} aciertos seguidos · ${lapses} fallos · próximo repaso ${dueAt}`,
    wanikaniSummary: (stage: string, srsStage: number, level: number) =>
      `${stage} (etapa ${srsStage}) · nivel ${level}`,
    known: 'Lo sé',
    addToDeck: 'Añadir al mazo',
    screensTitle: 'Pantallas donde aparece',
  },
}
