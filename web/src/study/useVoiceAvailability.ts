import { useEffect, useState } from 'react'
import { canSpeakJapanese } from './speech'

export function useCanSpeakJapanese(): boolean {
  const [available, setAvailable] = useState(canSpeakJapanese)

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const update = () => setAvailable(canSpeakJapanese())
    speechSynthesis.addEventListener('voiceschanged', update)
    return () => speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])

  return available
}
