import { useEffect, useState } from 'react'
import { isVoiceAvailable } from './speech'

export type VoiceAvailability = 'checking' | 'available' | 'unavailable'

export function useVoiceAvailability(): VoiceAvailability {
  const [availability, setAvailability] = useState<VoiceAvailability>('checking')

  useEffect(() => {
    void isVoiceAvailable().then((available) => setAvailability(available ? 'available' : 'unavailable'))
  }, [])

  return availability
}
