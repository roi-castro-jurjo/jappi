import { ca } from './locales/ca'
import { en } from './locales/en'
import { es, type Messages } from './locales/es'
import { eu } from './locales/eu'
import { gl } from './locales/gl'
import { DEFAULT_LANGUAGE, isLanguage, type Language } from './languages'

const CATALOG: Record<Language, Messages> = { es, en, gl, eu, ca }
const STORAGE_KEY = 'jappi.language'

function storedLanguage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function detectLanguage(): Language {
  const stored = storedLanguage()
  if (isLanguage(stored)) return stored
  const preferred = navigator.languages.map((tag) => tag.split('-')[0]).find(isLanguage)
  return preferred ?? DEFAULT_LANGUAGE
}

let language = detectLanguage()
const listeners = new Set<() => void>()

export function getLanguage(): Language {
  return language
}

export function messagesFor(target: Language): Messages {
  return CATALOG[target]
}

export function messages(): Messages {
  return CATALOG[language]
}

export function setLanguage(next: Language) {
  language = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    return
  } finally {
    document.documentElement.lang = next
    listeners.forEach((listener) => listener())
  }
}

export function subscribeToLanguage(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

document.documentElement.lang = language
