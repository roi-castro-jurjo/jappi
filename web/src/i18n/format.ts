import { getLanguage } from './store'

export function formatDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat(getLanguage(), { dateStyle: 'short', timeStyle: 'short' }).format(timestamp)
}

export function normalizeForSearch(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase(getLanguage())
}
