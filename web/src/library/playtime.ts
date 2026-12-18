const SECONDS_PER_MINUTE = 60
const MINUTES_PER_HOUR = 60

export function formatPlaytime(seconds: number): string {
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE)
  if (minutes < 1) return '< 1 min'
  const hours = Math.floor(minutes / MINUTES_PER_HOUR)
  const rest = minutes % MINUTES_PER_HOUR
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

export function mergePlaytime(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const merged = { ...a }
  for (const [rom, seconds] of Object.entries(b)) merged[rom] = Math.max(merged[rom] ?? 0, seconds)
  return merged
}
