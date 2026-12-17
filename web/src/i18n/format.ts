import { getLanguage } from './store'

export function formatDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat(getLanguage(), { dateStyle: 'short', timeStyle: 'short' }).format(timestamp)
}

export function normalizeForSearch(text: string): string {
  return text.normalize('NFKC').toLocaleLowerCase(getLanguage())
}

export function formatUsd(amount: number): string {
  const digits = amount > 0 && amount < 1 ? 4 : 2
  return new Intl.NumberFormat(getLanguage(), {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount)
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(getLanguage(), { maximumFractionDigits: 1 }).format(value)
}

export function formatDay(timestamp: number): string {
  return new Intl.DateTimeFormat(getLanguage(), { day: 'numeric', month: 'short' }).format(timestamp)
}

export function formatMonth(timestamp: number): string {
  return new Intl.DateTimeFormat(getLanguage(), { month: 'short', year: 'numeric' }).format(timestamp)
}
