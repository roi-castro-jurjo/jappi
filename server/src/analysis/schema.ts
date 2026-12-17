import { z } from 'zod'

const WordSchema = z.object({
  surface: z.string(),
  dictionaryForm: z.string(),
  kanji: z.string().nullable(),
  reading: z.string(),
  romaji: z.string(),
  meaning: z.string(),
  partOfSpeech: z.string(),
  note: z.string().nullable(),
})

const GrammarPointSchema = z.object({
  pattern: z.string(),
  explanation: z.string(),
})

const FuriganaSegmentSchema = z.object({
  text: z.string(),
  reading: z.string().nullable(),
})

const LineSchema = z.object({
  text: z.string(),
  furigana: z.array(FuriganaSegmentSchema),
  translation: z.string(),
  words: z.array(WordSchema),
  grammar: z.array(GrammarPointSchema),
})

const KanjiUsageSchema = z.object({
  word: z.string(),
  reading: z.string(),
})

const KanjiSchema = z.object({
  character: z.string(),
  meaning: z.string(),
  onyomi: z.array(z.string()),
  kunyomi: z.array(z.string()),
  usages: z.array(KanjiUsageSchema),
})

export const ScreenAnalysisSchema = z.object({
  lines: z.array(LineSchema),
  kanji: z.array(KanjiSchema),
  context: z.string(),
})

export type ScreenAnalysis = z.infer<typeof ScreenAnalysisSchema>
