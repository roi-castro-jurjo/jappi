import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { loadWanikaniSyncedAt, loadWanikaniToken } from '../settings/localSettings'
import type { KanjiProgressTracker } from './useKanjiProgress'
import { syncWanikaniProgress } from './wanikani'

export type WanikaniAutoSyncResult = { kind: 'done'; count: number } | { kind: 'error'; error: unknown }

export function useWanikaniAutoSync(tracker: KanjiProgressTracker) {
  const attempted = useRef(false)
  const [result, setResult] = useState<WanikaniAutoSyncResult | null>(null)

  const sync = useEffectEvent(() => {
    const token = loadWanikaniToken()
    if (!token || loadWanikaniSyncedAt() === null) return
    syncWanikaniProgress(token, tracker)
      .then((count) => setResult({ kind: 'done', count }))
      .catch((error: unknown) => {
        console.warn('WaniKani auto-sync failed', error)
        setResult({ kind: 'error', error })
      })
  })

  useEffect(() => {
    if (!tracker.ready || attempted.current) return
    attempted.current = true
    sync()
  }, [tracker.ready])

  const dismiss = useCallback(() => setResult(null), [])

  return { result, dismiss }
}
