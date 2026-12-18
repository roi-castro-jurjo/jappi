import type { AnalyzeResponse, Kanji, Word } from '../analysis/types'
import type { Messages } from '../i18n/locales/es'
import { cardFromKanji, cardFromWord } from '../study/cards'
import type { StudyActions } from '../study/StudyButtons'
import type { StudyCard } from '../study/types'
import type { Deck } from '../study/useDeck'

type SampleCopy = Messages['tutorial']['sample']

const SAMPLE_ADDED_AT = 0

function word(
  surface: string,
  kanji: string | null,
  reading: string,
  romaji: string,
  copy: SampleCopy['words'][keyof SampleCopy['words']],
): Word {
  return {
    surface,
    dictionaryForm: kanji ?? surface,
    kanji,
    reading,
    romaji,
    meaning: copy.meaning,
    partOfSpeech: copy.partOfSpeech,
    note: null,
  }
}

function kanji(
  character: string,
  meaning: string,
  onyomi: string[],
  kunyomi: string[],
  usage: string,
  reading: string,
): Kanji {
  return { character, meaning, onyomi, kunyomi, usages: [{ word: usage, reading }] }
}

export function sampleAnalysis(copy: SampleCopy): AnalyzeResponse {
  const { words, kanjiMeanings } = copy
  return {
    analysis: {
      context: copy.context,
      lines: [
        {
          text: '研究所へ ようこそ！',
          furigana: [
            { text: '研究所', reading: 'けんきゅうじょ' },
            { text: 'へ ようこそ！', reading: null },
          ],
          translation: copy.translations.welcome,
          words: [
            word('研究所', '研究所', 'けんきゅうじょ', 'kenkyūjo', words.laboratory),
            word('ようこそ', null, 'ようこそ', 'yōkoso', words.welcome),
          ],
          grammar: [{ pattern: '〜へようこそ', explanation: copy.grammar.welcome }],
        },
        {
          text: '君の 名前を 教えて ください。',
          furigana: [
            { text: '君', reading: 'きみ' },
            { text: 'の ', reading: null },
            { text: '名前', reading: 'なまえ' },
            { text: 'を ', reading: null },
            { text: '教', reading: 'おし' },
            { text: 'えて ください。', reading: null },
          ],
          translation: copy.translations.name,
          words: [
            word('君', '君', 'きみ', 'kimi', words.you),
            word('名前', '名前', 'なまえ', 'namae', words.name),
            word('教えて', '教える', 'おしえる', 'oshieru', words.tell),
            word('ください', null, 'ください', 'kudasai', words.please),
          ],
          grammar: [{ pattern: '〜てください', explanation: copy.grammar.request }],
        },
      ],
      kanji: [
        kanji('研', kanjiMeanings.polish, ['ケン'], ['と.ぐ'], '研究所', 'けんきゅうじょ'),
        kanji('究', kanjiMeanings.research, ['キュウ'], ['きわ.める'], '研究所', 'けんきゅうじょ'),
        kanji('所', kanjiMeanings.place, ['ショ'], ['ところ'], '研究所', 'けんきゅうじょ'),
        kanji('君', kanjiMeanings.you, ['クン'], ['きみ'], '君', 'きみ'),
        kanji('名', kanjiMeanings.name, ['メイ', 'ミョウ'], ['な'], '名前', 'なまえ'),
        kanji('前', kanjiMeanings.front, ['ゼン'], ['まえ'], '名前', 'なまえ'),
        kanji('教', kanjiMeanings.teach, ['キョウ'], ['おし.える'], '教える', 'おしえる'),
      ],
    },
    model: 'claude-haiku-5-5',
    inputTokens: 0,
    outputTokens: 0,
    costUsd: null,
    durationMs: 0,
    cached: true,
  }
}

function sampleCards(copy: SampleCopy): StudyCard[] {
  const { lines, kanji: kanjiList } = sampleAnalysis(copy).analysis
  const [welcomeLine, nameLine] = lines
  return [
    cardFromWord(welcomeLine.words[0], welcomeLine, SAMPLE_ADDED_AT),
    cardFromWord(nameLine.words[2], nameLine, SAMPLE_ADDED_AT),
    cardFromKanji(kanjiList[4], SAMPLE_ADDED_AT),
  ]
}

export function sampleDeck(copy: SampleCopy): Deck {
  const cards = sampleCards(copy)
  return {
    cards,
    savedIds: new Set(cards.map((card) => card.id)),
    addCard: async () => {},
    deleteCard: async () => {},
    gradeCard: async () => {},
    clear: async () => {},
  }
}

export function sampleStudyActions(canSpeak: boolean): StudyActions {
  return {
    savedIds: new Set(),
    canSpeak,
    saveCard: () => {},
    knownKanji: new Set(),
    learnedKanji: new Set(),
    smartFurigana: false,
    setKanjiKnown: () => {},
  }
}
