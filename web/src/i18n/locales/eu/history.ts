import type { Messages } from '../es'

export const history: Messages['history'] = {
  empty: 'Oraindik ez dago gordetako azterketarik. Aztertzen duzun pantaila bakoitza hemen agertuko da.',
  searchPlaceholder: 'Bilatu hitza, kanjia, irakurketa edo itzulpena…',
  noMatches: (query) => `Ezer ez dator bat honekin: «${query}».`,
  entrySummary: (savedAt, lines, kanji) => `${savedAt} · ${lines} lerro · ${kanji} kanji`,
  deleteEntry: 'Ezabatu',
  zoom: 'Handitu',
}
