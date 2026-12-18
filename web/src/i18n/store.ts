import { en } from './locales/en'
import { es, type Messages } from './locales/es'
import { DEFAULT_LANGUAGE, isLanguage, type Language } from './languages'

const LAZY_LOCALES: Record<Exclude<Language, 'es' | 'en'>, () => Promise<Messages>> = {
  gl: () => import('./locales/gl').then((locale) => locale.gl),
  eu: () => import('./locales/eu').then((locale) => locale.eu),
  ca: () => import('./locales/ca').then((locale) => locale.ca),
}

const catalog = new Map<Language, Messages>([
  ['es', es],
  ['en', en],
])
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

export async function loadLanguage(target: Language) {
  if (catalog.has(target) || target === 'es' || target === 'en') return
  catalog.set(target, await LAZY_LOCALES[target]())
}

export function messagesFor(target: Language): Messages {
  return catalog.get(target) ?? es
}

export function messages(): Messages {
  return messagesFor(language)
}

export async function setLanguage(next: Language) {
  await loadLanguage(next)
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
