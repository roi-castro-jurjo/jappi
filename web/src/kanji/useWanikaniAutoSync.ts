import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { loadWanikaniSyncedAt, loadWanikaniToken } from '../settings/localSettings'
import type { KanjiProgressTracker, WanikaniSyncSummary } from './useKanjiProgress'
import { syncWanikaniProgress } from './wanikani'

export type WanikaniAutoSyncResult = { kind: 'done'; summary: WanikaniSyncSummary } | { kind: 'error'; error: unknown }

export function useWanikaniAutoSync(tracker: KanjiProgressTracker) {
  const attempted = useRef(false)
  const [result, setResult] = useState<WanikaniAutoSyncResult | null>(null)

  const sync = useEffectEvent(() => {
    const token = loadWanikaniToken()
    if (!token || loadWanikaniSyncedAt() === null) return
    syncWanikaniProgress(token, tracker)
      .then((summary) => setResult({ kind: 'done', summary }))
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
