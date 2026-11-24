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

const LineSchema = z.object({
  text: z.string(),
  translation: z.string(),
  words: z.array(WordSchema),
  grammar: z.array(GrammarPointSchema),
})

export const ScreenAnalysisSchema = z.object({
  lines: z.array(LineSchema),
  context: z.string(),
})

export type ScreenAnalysis = z.infer<typeof ScreenAnalysisSchema>
