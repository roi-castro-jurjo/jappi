import { formatDateTime } from '../i18n/format'

export function formatSavedAt(savedAt: number): string {
  return formatDateTime(savedAt)
}
