import { messages } from '../i18n/store'

export function percentage(part: number, whole: number): number {
  return whole === 0 ? 0 : (part / whole) * 100
}

export function formatPercentage(part: number, whole: number): string {
  const value = percentage(part, whole)
  const rounded = value > 0 && value < 1 ? value.toFixed(1) : String(Math.round(value))
  return messages().kanji.percent(rounded)
}
