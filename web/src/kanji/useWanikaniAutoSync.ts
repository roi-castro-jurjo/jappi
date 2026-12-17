import { useEffect, useEffectEvent, useRef } from 'react'
import { loadWanikaniSyncedAt, loadWanikaniToken } from '../settings/localSettings'
import type { KanjiProgressTracker } from './useKanjiProgress'
import { syncWanikaniProgress } from './wanikani'

export function useWanikaniAutoSync(tracker: KanjiProgressTracker) {
  const attempted = useRef(false)

  const sync = useEffectEvent(() => {
    const token = loadWanikaniToken()
    if (!token || loadWanikaniSyncedAt() === null) return
    syncWanikaniProgress(token, tracker).catch((error: unknown) => {
      console.warn('WaniKani auto-sync failed', error)
    })
  })

  useEffect(() => {
    if (!tracker.ready || attempted.current) return
    attempted.current = true
    sync()
  }, [tracker.ready])
}
