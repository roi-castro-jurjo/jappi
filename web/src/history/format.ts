const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'short', timeStyle: 'short' })

export function formatSavedAt(savedAt: number): string {
  return dateFormat.format(savedAt)
}
