import { useState } from 'react'
import { formatSavedAt } from '../history/format'
import { loadWanikaniSyncedAt, loadWanikaniToken, storeWanikaniSyncedAt, storeWanikaniToken } from '../settings'
import type { KanjiProgressTracker } from './useKanjiProgress'
import { fetchWanikaniProgress } from './wanikani'

type SyncState = { kind: 'idle' } | { kind: 'syncing' } | { kind: 'done'; count: number } | { kind: 'error'; message: string }

export function WanikaniSync({ tracker }: { tracker: KanjiProgressTracker }) {
  const [token, setToken] = useState(loadWanikaniToken)
  const [syncedAt, setSyncedAt] = useState(loadWanikaniSyncedAt)
  const [state, setState] = useState<SyncState>({ kind: 'idle' })

  async function sync() {
    const trimmed = token.trim()
    storeWanikaniToken(trimmed)
    setState({ kind: 'syncing' })
    try {
      const progress = await fetchWanikaniProgress(trimmed)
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
      <p className="muted">
        Pega tu token personal de la API (WaniKani › Settings › API Tokens, solo lectura). Se guarda solo en este
        navegador y únicamente se envía a WaniKani.
      </p>
      <div className="wanikani-form">
        <input
          type="password"
          placeholder="Token de la API v2"
          value={token}
          autoComplete="off"
          onChange={(e) => setToken(e.target.value)}
        />
        <button className="button" disabled={!token.trim() || state.kind === 'syncing'} onClick={() => void sync()}>
          {state.kind === 'syncing' ? 'Sincronizando…' : 'Sincronizar'}
        </button>
      </div>
      {state.kind === 'done' && <p>{state.count} kanji sincronizados.</p>}
      {state.kind === 'error' && <p className="error">{state.message}</p>}
      {syncedAt && state.kind !== 'syncing' && <p className="muted">Última sincronización: {formatSavedAt(syncedAt)}</p>}
    </section>
  )
}
