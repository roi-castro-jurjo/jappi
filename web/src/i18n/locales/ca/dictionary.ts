import type { Messages } from '../es'

const CATALAN_ORDINALS = ['1r', '2n', '3r', '4t', '5è', '6è']

export const dictionary: Messages['dictionary'] = {
  title: 'Diccionari',
  lookUpWord: (word) => `Cerca «${word}» al diccionari`,
  lookUpKanji: (kanji) => `Mostra el kanji ${kanji} al diccionari`,
  loading: 'Cercant…',
  notFound: 'No apareix al diccionari.',
  unavailable: 'El diccionari no està disponible ara mateix.',
  openInJisho: 'Obre a Jisho.org',
  close: 'Tanca',
  common: 'comú',
  englishFallback: 'Sense traducció a l’espanyol al diccionari; es mostra en anglès.',
  onyomi: 'On',
  kunyomi: 'Kun',
  nanori: 'Noms',
  strokes: (count) => `${count} traços`,
  grade: (grade) =>
    grade <= 6
      ? `${CATALAN_ORDINALS[grade - 1]} de primària`
      : grade === 8
        ? 'Jōyō, secundària'
        : 'Jinmeiyō, per a noms',
  jlpt: (level) => `JLPT ${level}`,
  frequency: (rank) => `núm. ${rank} en freqüència`,
  partsOfSpeech: {
    n: 'substantiu',
    pn: 'pronom',
    v1: 'verb ichidan',
    v5: 'verb godan',
    vs: 'verb amb する',
    vk: 'verb くる',
    vz: 'verb ずる',
    vt: 'transitiu',
    vi: 'intransitiu',
    'adj-i': 'adjectiu い',
    'adj-na': 'adjectiu な',
    'adj-no': 'substantiu amb の',
    'adj-t': 'adjectiu たる',
    adv: 'adverbi',
    'adv-to': 'adverbi amb と',
    prt: 'partícula',
    exp: 'expressió',
    int: 'interjecció',
    conj: 'conjunció',
    ctr: 'comptador',
    suf: 'sufix',
    pref: 'prefix',
    'aux-v': 'verb auxiliar',
    'aux-adj': 'adjectiu auxiliar',
    num: 'nombre',
    cop: 'còpula',
    'n-suf': 'sufix nominal',
    'n-pref': 'prefix nominal',
  },
}
