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

export interface Line {
  text: string
  translation: string
  words: Word[]
  grammar: GrammarPoint[]
}

export interface ScreenAnalysis {
  lines: Line[]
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
