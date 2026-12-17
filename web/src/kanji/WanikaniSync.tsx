import { useState } from 'react'
import { errorText } from '../i18n/errors'
import { formatDateTime } from '../i18n/format'
import { useI18n } from '../i18n/useI18n'
import { loadWanikaniSyncedAt, loadWanikaniToken, storeWanikaniSyncedAt } from '../settings/localSettings'
import type { KanjiProgressTracker } from './useKanjiProgress'
import { fetchWanikaniProgress } from './wanikani'

type SyncState = { kind: 'idle' } | { kind: 'syncing' } | { kind: 'done'; count: number } | { kind: 'error'; message: string }

interface WanikaniSyncProps {
  tracker: KanjiProgressTracker
  onOpenSettings: () => void
}

export function WanikaniSync({ tracker, onOpenSettings }: WanikaniSyncProps) {
  const { t } = useI18n()
  const text = t.kanji.wanikani
  const [syncedAt, setSyncedAt] = useState(loadWanikaniSyncedAt)
  const [state, setState] = useState<SyncState>({ kind: 'idle' })
  const token = loadWanikaniToken()

  async function sync() {
    setState({ kind: 'syncing' })
    try {
      const progress = await fetchWanikaniProgress(token)
      await tracker.applyWanikani(progress)
      const now = Date.now()
      storeWanikaniSyncedAt(now)
      setSyncedAt(now)
      setState({ kind: 'done', count: progress.size })
    } catch (error) {
      setState({ kind: 'error', message: errorText(error) })
    }
  }

  return (
    <section className="stats-section">
      <h2>WaniKani</h2>
      {token ? (
        <div>
          <button className="button" disabled={state.kind === 'syncing'} onClick={() => void sync()}>
            {state.kind === 'syncing' ? text.syncing : text.sync}
          </button>
        </div>
      ) : (
        <p className="muted">
          {text.connectBefore}{' '}
          <button className="link-button" onClick={onOpenSettings}>
            {text.settings}
          </button>
          .
        </p>
      )}
      {state.kind === 'done' && <p>{text.synced(state.count)}</p>}
      {state.kind === 'error' && <p className="error">{state.message}</p>}
      {syncedAt && state.kind !== 'syncing' && <p className="muted">{text.lastSync(formatDateTime(syncedAt))}</p>}
    </section>
  )
}
