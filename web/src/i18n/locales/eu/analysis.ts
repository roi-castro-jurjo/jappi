import type { Messages } from '../es'

export const analysis: Messages['analysis'] = {
  practiceMode: 'Praktika modua (ezkutatu irakurketak eta itzulpena)',
  analyzing: 'Pantaila aztertzen…',
  hint: {
    beforeFirstKey: 'Sakatu',
    betweenKeys: 'pantailan testua dagoenean, jokoa pausatu eta aztertzeko. Sakatu',
    afterSecondKey: 'berriro jokatzen jarraitzeko.',
  },
  origin: {
    captureAlt: 'Aztertutako pantaila-argazkia',
    fromHistory: (savedAt) => `Historiatik · ${savedAt}`,
  },
  usage: {
    cached: 'Cachean gordetako emaitza · doan',
  },
  kanji: {
    heading: 'Pantailako kanjiak',
    knownCount: (known, total) => `${known}/${total} ezagunak`,
    jlptLevel: (level) => `JLPT ${level} maila`,
    notInJlpt: 'Ez dago JLPT zerrendetan',
    reveal: 'Erakutsi',
    known: 'Badakit',
  },
  line: {
    reveal: 'Erakutsi irakurketa eta itzulpena',
  },
}
