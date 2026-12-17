import { useSyncExternalStore } from 'react'
import { isFastForwardActive, onFastForwardChange } from './ds'

export function useFastForward(): boolean {
  return useSyncExternalStore(onFastForwardChange, isFastForwardActive)
}
