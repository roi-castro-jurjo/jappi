import { createContext, useContext } from 'react'

export type DictionaryTarget = { kind: 'word'; label: string; queries: string[] } | { kind: 'kanji'; character: string }

export type OpenDictionary = (target: DictionaryTarget, anchor: HTMLElement) => void

export const DictionaryContext = createContext<OpenDictionary>(() => undefined)

export function useDictionary(): OpenDictionary {
  return useContext(DictionaryContext)
}
