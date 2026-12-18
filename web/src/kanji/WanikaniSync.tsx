import { useState } from 'react'
import { errorText } from '../i18n/errors'
import { formatDateTime } from '../i18n/format'
import { useI18n } from '../i18n/useI18n'
import { loadWanikaniSyncedAt, loadWanikaniToken } from '../settings/localSettings'
import type { KanjiProgressTracker, WanikaniSyncSummary } from './useKanjiProgress'
import { syncWanikaniProgress } from './wanikani'

type SyncState =
  | { kind: 'idle' }
  | { kind: 'syncing' }
  | { kind: 'done'; summary: WanikaniSyncSummary }
  | { kind: 'error'; message: string }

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
      const summary = await syncWanikaniProgress(token, tracker)
      setSyncedAt(loadWanikaniSyncedAt())
      setState({ kind: 'done', summary })
    } catch (error) {
      setState({ kind: 'error', message: errorText(error) })
    }
  }

  return (
    <section className="stats-section">
      <div className="section-heading">
        <h2>WaniKani</h2>
        {token && (
          <button className="button" disabled={!tracker.ready || state.kind === 'syncing'} onClick={() => void sync()}>
            {state.kind === 'syncing' ? text.syncing : text.sync}
          </button>
        )}
      </div>
      {!token && (
        <p className="muted">
          {text.connectBefore}{' '}
          <button className="link-button" onClick={onOpenSettings}>
            {text.settings}
          </button>
          .
        </p>
      )}
      {state.kind === 'done' && <p>{text.synced(state.summary)}</p>}
      {state.kind === 'error' && <p className="error">{state.message}</p>}
      {syncedAt && state.kind !== 'syncing' && <p className="muted">{text.lastSync(formatDateTime(syncedAt))}</p>}
    </section>
  )
}
