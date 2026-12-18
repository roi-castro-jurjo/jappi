import { useSyncExternalStore } from 'react'
import type { Language } from './languages'
import type { Messages } from './locales/es'
import { getLanguage, messagesFor, setLanguage, subscribeToLanguage } from './store'

export interface I18n {
  t: Messages
  language: Language
  setLanguage: (language: Language) => Promise<void>
}

export function useI18n(): I18n {
  const language = useSyncExternalStore(subscribeToLanguage, getLanguage)
  return { t: messagesFor(language), language, setLanguage }
}
