import { useState } from 'react'
import { ConfirmDialog } from '../library/ConfirmDialog'

export interface ProgressReset {
  kanji: boolean
  deck: boolean
  history: boolean
}

const RESET_OPTIONS: { key: keyof ProgressReset; label: string; detail: string }[] = [
  {
    key: 'kanji',
    label: 'Progreso de kanji',
    detail: 'Kanji vistos, marcados como sabidos y niveles importados de WaniKani.',
  },
  {
    key: 'deck',
    label: 'Mazo de repaso',
    detail: 'Todas las tarjetas guardadas y su programación de repasos.',
  },
  {
    key: 'history',
    label: 'Historial de análisis',
    detail: 'Las capturas analizadas y sus resultados.',
  },
]

type ResetStatus = { kind: 'idle' } | { kind: 'running' } | { kind: 'done' } | { kind: 'error'; message: string }

export function DangerZone({ onReset }: { onReset: (reset: ProgressReset) => Promise<void> }) {
  const [selection, setSelection] = useState<ProgressReset>({ kanji: true, deck: true, history: false })
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState<ResetStatus>({ kind: 'idle' })
  const selected = RESET_OPTIONS.filter(({ key }) => selection[key])

  async function reset() {
    setConfirming(false)
    setStatus({ kind: 'running' })
    try {
      await onReset(selection)
      setStatus({ kind: 'done' })
    } catch (e) {
      setStatus({ kind: 'error', message: e instanceof Error ? e.message : String(e) })
    }
  }

  return (
    <section className="settings-section danger-zone">
      <h3>⚠ ¡Zona de peligro! ⚠</h3>
      <p>
        Reinicia tu progreso <strong>solo en este navegador</strong>. Tu cuenta de WaniKani no se toca: no se envía
        nada y podrás volver a sincronizarla desde Estadísticas cuando quieras.
      </p>
      <fieldset className="danger-options">
        <legend>Qué borrar</legend>
        {RESET_OPTIONS.map(({ key, label, detail }) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={selection[key]}
              onChange={(e) => setSelection({ ...selection, [key]: e.target.checked })}
            />
            <span>
              <strong>{label}</strong>
              <small className="muted">{detail}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <p className="muted">
        No se borran tus ROMs, tus estados guardados, tus ajustes ni tu token de WaniKani.
      </p>
      <div className="danger-actions">
        <button
          className="button danger"
          disabled={selected.length === 0 || status.kind === 'running'}
          onClick={() => setConfirming(true)}
        >
          {status.kind === 'running' ? 'Reiniciando…' : '¡Reiniciar progreso!'}
        </button>
        {status.kind === 'done' && <span className="danger-done">Progreso reiniciado.</span>}
        {status.kind === 'error' && <span className="error">{status.message}</span>}
      </div>
      {confirming && (
        <ConfirmDialog
          title="¿Seguro que quieres reiniciar tu progreso?"
          confirmLabel="Sí, borrarlo todo"
          onConfirm={() => void reset()}
          onCancel={() => setConfirming(false)}
        >
          <p>Se borrará para siempre de este navegador:</p>
          <ul>
            {selected.map(({ key, label }) => (
              <li key={key}>{label}</li>
            ))}
          </ul>
          <p>
            <strong>No se puede deshacer.</strong> WaniKani no se toca.
          </p>
        </ConfirmDialog>
      )}
    </section>
  )
}
