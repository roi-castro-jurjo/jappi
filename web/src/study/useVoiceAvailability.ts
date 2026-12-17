import { useEffect, useState } from 'react'
import { checkVoiceAvailability } from './speech'

export type VoiceAvailability = 'checking' | 'available' | 'unavailable'

const SERVER_RETRY_MS = 2_000
const UNAVAILABLE_RETRY_MS = 15_000

export function useVoiceAvailability(): VoiceAvailability {
  const [availability, setAvailability] = useState<VoiceAvailability>('checking')

  useEffect(() => {
    let cancelled = false
    let retry: ReturnType<typeof setTimeout> | undefined

    async function check() {
      const available = await checkVoiceAvailability()
      if (cancelled) return
      if (available === true) return setAvailability('available')
      if (available === false) setAvailability('unavailable')
      retry = setTimeout(() => void check(), available === null ? SERVER_RETRY_MS : UNAVAILABLE_RETRY_MS)
    }

    void check()
    return () => {
      cancelled = true
      clearTimeout(retry)
    }
  }, [])

  return availability
}
