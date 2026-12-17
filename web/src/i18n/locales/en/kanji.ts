import type { Messages } from '../es'

export const kanji: Messages['kanji'] = {
  stages: {
    new: 'New',
    apprentice: 'Apprentice',
    guru: 'Guru',
    master: 'Master',
    enlightened: 'Enlightened',
    burned: 'Burned',
  },
  percent: (value) => `${value}%`,
  outsideJlpt: 'Outside the JLPT',
  overview: {
    seenInGame: 'Seen in the game',
    inDeck: 'In your deck',
    guruOrAbove: 'Guru or above',
    burned: 'Burned',
  },
  coverage: {
    title: 'Coverage',
    scopes: {
      joyo: {
        title: 'Everyday Japanese',
        description: 'The 2136 jōyō kanji, the ones used in newspapers, books and games',
      },
      jlpt: {
        title: 'The whole JLPT',
        description: 'Kanji from levels N5 to N1',
      },
    },
    summary: (learned, seen, seenPercentage, total) =>
      `${learned} learned (Guru or above) · ${seen} seen (${seenPercentage}) of ${total}`,
  },
  distribution: {
    title: 'Stages',
    chartType: 'Chart type',
    stacked: 'Bar',
    columns: 'Bar chart',
    stageCount: (stage, count) => `${stage}: ${count}`,
    stageKanjiCount: (stage, count) => `${stage}: ${count} kanji`,
  },
  jlptTable: {
    title: 'By JLPT level',
    level: 'Level',
    seen: 'Seen',
    guruOrAbove: 'Guru or above',
    learnedShare: (percentage) => `${percentage}% at Guru or above`,
  },
  historyImport: {
    description:
      'Analyzed screens before progress tracking existed? Count the kanji in your history (screens already counted are skipped).',
    action: 'Count kanji from history',
    result: (count) => `${count} kanji updated`,
  },
  wanikani: {
    syncing: 'Syncing…',
    sync: 'Sync with WaniKani',
    connectBefore: 'Bring your WaniKani progress here by adding your token in',
    settings: 'Settings',
    synced: ({ total, added, updated }) =>
      added + updated > 0 ? `${total} kanji synced: ${added} added and ${updated} updated.` : `${total} kanji synced. Everything was up to date.`,
    lastSync: (date) => `Last sync: ${date}`,
    autoSync: {
      done: 'Automatic stats sync with WaniKani completed',
      failed: 'Stats sync with WaniKani failed',
      failedDetail: 'Your stats couldn\'t be updated and may be out of date.',
      showMore: 'Show more',
    },
  },
  browser: {
    title: 'Your kanji',
    searchPlaceholder: 'Kanji, meaning or reading…',
    allStages: 'All stages',
    allJlpt: 'All JLPT levels',
    sources: {
      all: 'Any source',
      game: 'Seen in the game',
      deck: 'In the deck',
      wanikani: 'From WaniKani',
    },
    sorts: {
      mostSeen: 'Most seen',
      recent: 'Recently seen',
      weakest: 'Least mastered',
      jlpt: 'By JLPT level',
    },
    includeUntracked: "Also show JLPT kanji you haven't started yet",
    groupedByJlpt: (count) => `${count} kanji · grouped by JLPT level`,
    groupedByStage: (count) => `${count} kanji · grouped by stage`,
    sectionSummary: (count, learned) => `${count} kanji · ${learned} learned`,
    levelTotal: (total) => ` · ${total} in the level`,
    tileTitle: (meaning, stage, timesSeen) =>
      `${meaning} · ${stage} · seen ${timesSeen === 1 ? 'once' : `${timesSeen} times`}`,
  },
  detail: {
    burned: 'Mastered. You no longer need to review it.',
    onWanikani: (level) => `You are leveling it up on WaniKani (level ${level}).`,
    nextWanikaniReview: (date) => ` Next review there: ${date}.`,
    addToStart: 'Add it to the deck to start leveling it up with reviews.',
    remainingBefore: '',
    correctReviews: (count) => (count === 1 ? 'more correct review' : 'more correct reviews'),
    aboutDays: (days) => ` (about ${days} ${days === 1 ? 'day' : 'days'})`,
    toReach: 'to reach',
    seenInGame: 'Seen in the game',
    times: (count) => (count === 1 ? 'once' : `${count} times`),
    firstAndLastSeen: 'First / last time',
    deck: 'Deck',
    deckSummary: (streak, lapses, dueAt) => `${streak} correct in a row · ${lapses} lapses · next review ${dueAt}`,
    wanikaniSummary: (stage, srsStage, level) => `${stage} (stage ${srsStage}) · level ${level}`,
    known: 'I know it',
    addToDeck: 'Add to deck',
    screensTitle: 'Screens where it appears',
  },
}
