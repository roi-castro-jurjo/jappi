import { serverError } from '../i18n/errors'
import { getLanguage } from '../i18n/store'

export type GlossLanguage = 'en' | 'es'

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

const JISHO_SEARCH_URL = 'https://jisho.org/search/'

const cache = new Map<string, Promise<unknown>>()

export function preferredGlossLanguage(): GlossLanguage {
  return getLanguage() === 'en' ? 'en' : 'es'
}

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  let entry = cache.get(key) as Promise<T> | undefined
  if (!entry) {
    entry = load()
    entry.catch(() => cache.delete(key))
    cache.set(key, entry)
  }
  return entry
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw await serverError(response)
  return response.json()
}

export function lookUpWords(queries: string[]): Promise<DictionaryWord[]> {
  const lang = preferredGlossLanguage()
  const params = new URLSearchParams([...queries.map((query) => ['q', query]), ['lang', lang]])
  return cached(
    `words:${params}`,
    async () => (await getJson<{ words: DictionaryWord[] }>(`/api/dictionary/words?${params}`)).words,
  )
}

export function lookUpKanji(character: string): Promise<DictionaryKanji | null> {
  const lang = preferredGlossLanguage()
  const url = `/api/dictionary/kanji/${encodeURIComponent(character)}?lang=${lang}`
  return cached(`kanji:${character}:${lang}`, async () => (await getJson<{ kanji: DictionaryKanji | null }>(url)).kanji)
}

export function jishoWordUrl(word: string): string {
  return `${JISHO_SEARCH_URL}${encodeURIComponent(word)}`
}

export function jishoKanjiUrl(character: string): string {
  return `${JISHO_SEARCH_URL}${encodeURIComponent(`${character} #kanji`)}`
}
