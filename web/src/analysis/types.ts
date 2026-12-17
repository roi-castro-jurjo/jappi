export interface Word {
  surface: string
  dictionaryForm: string
  kanji: string | null
  reading: string
  romaji: string
  meaning: string
  partOfSpeech: string
  note: string | null
}

export interface GrammarPoint {
  pattern: string
  explanation: string
}

export interface FuriganaSegment {
  text: string
  reading: string | null
}

export interface Line {
  text: string
  furigana: FuriganaSegment[]
  translation: string
  words: Word[]
  grammar: GrammarPoint[]
}

export interface KanjiUsage {
  word: string
  reading: string
}

export interface Kanji {
  character: string
  meaning: string
  onyomi: string[]
  kunyomi: string[]
  usages: KanjiUsage[]
}

export interface ScreenAnalysis {
  lines: Line[]
  kanji: Kanji[]
  context: string
}

export interface AnalyzeResponse {
  analysis: ScreenAnalysis
  model: string
  inputTokens: number
  outputTokens: number
  costUsd: number | null
  durationMs: number
  cached: boolean
}
