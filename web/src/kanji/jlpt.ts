import kanjiByLevel from './jlptLevels.json'

export const JLPT_LEVELS = ['N5', 'N4', 'N3', 'N2', 'N1'] as const

export type JlptLevel = (typeof JLPT_LEVELS)[number]

const levelByKanji = new Map<string, JlptLevel>(
  JLPT_LEVELS.flatMap((level) => [...kanjiByLevel[level]].map((character) => [character, level] as const)),
)

export function jlptLevelOf(character: string): JlptLevel | null {
  return levelByKanji.get(character) ?? null
}

export function kanjiCountInLevel(level: JlptLevel): number {
  return [...kanjiByLevel[level]].length
}

const joyoKanji = new Set(kanjiByLevel.joyo)

export const JOYO_KANJI_COUNT = joyoKanji.size

export const JLPT_KANJI_COUNT = levelByKanji.size

export function allJlptKanji(): string[] {
  return [...levelByKanji.keys()]
}

export function isJoyo(character: string): boolean {
  return joyoKanji.has(character)
}

const KANJI_PATTERN = /\p{Script=Han}/gu

export function extractKanji(text: string): string[] {
  return [...new Set(text.match(KANJI_PATTERN) ?? [])]
}
