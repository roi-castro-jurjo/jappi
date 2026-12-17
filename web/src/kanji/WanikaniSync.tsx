import { useState } from 'react'
import { formatSavedAt } from '../history/format'
import { loadWanikaniSyncedAt, loadWanikaniToken, storeWanikaniSyncedAt } from '../settings/localSettings'
import type { KanjiProgressTracker } from './useKanjiProgress'
import { fetchWanikaniProgress } from './wanikani'

type SyncState = { kind: 'idle' } | { kind: 'syncing' } | { kind: 'done'; count: number } | { kind: 'error'; message: string }

interface WanikaniSyncProps {
  tracker: KanjiProgressTracker
  onOpenSettings: () => void
}

export function WanikaniSync({ tracker, onOpenSettings }: WanikaniSyncProps) {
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
      setState({ kind: 'error', message: error instanceof Error ? error.message : String(error) })
    }
  }

  return (
    <section className="stats-section">
      <h2>WaniKani</h2>
      {token ? (
        <div>
          <button className="button" disabled={state.kind === 'syncing'} onClick={() => void sync()}>
            {state.kind === 'syncing' ? 'Sincronizando…' : 'Sincronizar con WaniKani'}
          </button>
        </div>
      ) : (
        <p className="muted">
          Trae aquí tu progreso de WaniKani añadiendo tu token en{' '}
          <button className="link-button" onClick={onOpenSettings}>
            Ajustes
          </button>
          .
        </p>
      )}
      {state.kind === 'done' && <p>{state.count} kanji sincronizados.</p>}
      {state.kind === 'error' && <p className="error">{state.message}</p>}
      {syncedAt && state.kind !== 'syncing' && <p className="muted">Última sincronización: {formatSavedAt(syncedAt)}</p>}
    </section>
  )
}
