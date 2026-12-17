export const LANGUAGES = [
  { code: 'es', name: 'Español' },
  { code: 'en', name: 'English' },
] as const

export type Language = (typeof LANGUAGES)[number]['code']

export const DEFAULT_LANGUAGE: Language = 'es'

export function isLanguage(value: string | null | undefined): value is Language {
  return LANGUAGES.some(({ code }) => code === value)
}
