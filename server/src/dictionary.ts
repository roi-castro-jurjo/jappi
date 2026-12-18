import { readFile } from 'node:fs/promises'
import { promisify } from 'node:util'
import { gunzip } from 'node:zlib'
import { DICTIONARY_FILE } from './paths.ts'

const unzip = promisify(gunzip)

export type GlossLanguage = 'en' | 'es'

const MAX_WORD_RESULTS = 8

interface CompactSense {
  p: string[]
  g: string[]
}

interface CompactWord {
  k: string[]
  r: string[]
  c: 0 | 1
  s: CompactSense[]
  e?: CompactSense[]
}

interface CompactKanji {
  c: string
  on: string[]
  kun: string[]
  n: string[]
  m: Record<GlossLanguage, string[]>
  g: number | null
  s: number | null
  f: number | null
}

interface DictionaryHeader {
  version: string
  partsOfSpeech: Record<string, string>
  kanjiCount: number
}

interface LoadedDictionary {
  partsOfSpeech: Record<string, string>
  words: string[]
  wordsByForm: Map<string, number[]>
  kanji: Map<string, string>
}

export interface DictionarySense {
  partsOfSpeech: { code: string; description: string }[]
  glosses: string[]
}

export interface DictionaryWord {
  forms: string[]
  readings: string[]
  common: boolean
  glossLanguage: GlossLanguage
  senses: DictionarySense[]
}

export interface DictionaryKanji {
  character: string
  glossLanguage: GlossLanguage
  meanings: string[]
  onyomi: string[]
  kunyomi: string[]
  nanori: string[]
  grade: number | null
  strokes: number | null
  frequency: number | null
}

let loading: Promise<LoadedDictionary> | null = null

function indexWords(words: string[]): Map<string, number[]> {
  const index = new Map<string, number[]>()
  words.forEach((line, position) => {
    const word: CompactWord = JSON.parse(line)
    for (const form of new Set([...word.k, ...word.r])) {
      const positions = index.get(form)
      if (positions) positions.push(position)
      else index.set(form, [position])
    }
  })
  return index
}

async function load(): Promise<LoadedDictionary> {
  const lines = (await unzip(await readFile(DICTIONARY_FILE))).toString('utf8').split('\n')
  const header: DictionaryHeader = JSON.parse(lines[0])
  const kanjiLines = lines.slice(1, 1 + header.kanjiCount)
  const words = lines.slice(1 + header.kanjiCount)
  return {
    partsOfSpeech: header.partsOfSpeech,
    words,
    wordsByForm: indexWords(words),
    kanji: new Map(kanjiLines.map((line) => [(JSON.parse(line) as CompactKanji).c, line])),
  }
}

function dictionary(): Promise<LoadedDictionary> {
  loading ??= load().catch((error: unknown) => {
    loading = null
    throw error
  })
  return loading
}

function describeSenses(senses: CompactSense[], partsOfSpeech: Record<string, string>): DictionarySense[] {
  return senses.map((sense) => ({
    partsOfSpeech: sense.p.map((code) => ({ code, description: partsOfSpeech[code] ?? code })),
    glosses: sense.g,
  }))
}

function describeWord(
  word: CompactWord,
  language: GlossLanguage,
  partsOfSpeech: Record<string, string>,
): DictionaryWord {
  const useSpanish = language === 'es' && word.e !== undefined
  return {
    forms: word.k,
    readings: word.r,
    common: word.c === 1,
    glossLanguage: useSpanish ? 'es' : 'en',
    senses: describeSenses(useSpanish ? word.e! : word.s, partsOfSpeech),
  }
}

export async function lookUpWords(queries: string[], language: GlossLanguage): Promise<DictionaryWord[]> {
  const { words, wordsByForm, partsOfSpeech } = await dictionary()
  for (const query of queries) {
    const positions = wordsByForm.get(query)
    if (!positions) continue
    return positions
      .map((position): CompactWord => JSON.parse(words[position]))
      .sort((a, b) => b.c - a.c)
      .slice(0, MAX_WORD_RESULTS)
      .map((word) => describeWord(word, language, partsOfSpeech))
  }
  return []
}

export async function lookUpKanji(character: string, language: GlossLanguage): Promise<DictionaryKanji | null> {
  const line = (await dictionary()).kanji.get(character)
  if (!line) return null
  const kanji: CompactKanji = JSON.parse(line)
  const useSpanish = language === 'es' && kanji.m.es.length > 0
  return {
    character: kanji.c,
    glossLanguage: useSpanish ? 'es' : 'en',
    meanings: useSpanish ? kanji.m.es : kanji.m.en,
    onyomi: kanji.on,
    kunyomi: kanji.kun,
    nanori: kanji.n,
    grade: kanji.g,
    strokes: kanji.s,
    frequency: kanji.f,
  }
}
