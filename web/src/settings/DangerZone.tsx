import { useState } from 'react'
import { errorText } from '../i18n/errors'
import { useI18n } from '../i18n/useI18n'
import { ConfirmDialog } from '../library/ConfirmDialog'

export interface ProgressReset {
  kanji: boolean
  deck: boolean
  history: boolean
}

const RESET_OPTIONS: (keyof ProgressReset)[] = ['kanji', 'deck', 'history']

type ResetStatus = { kind: 'idle' } | { kind: 'running' } | { kind: 'done' } | { kind: 'error'; message: string }

export function DangerZone({ onReset }: { onReset: (reset: ProgressReset) => Promise<void> }) {
  const { t } = useI18n()
  const { danger } = t.settings
  const [selection, setSelection] = useState<ProgressReset>({ kanji: true, deck: true, history: false })
  const [confirming, setConfirming] = useState(false)
  const [status, setStatus] = useState<ResetStatus>({ kind: 'idle' })
  const selected = RESET_OPTIONS.filter((key) => selection[key])

  async function reset() {
    setConfirming(false)
    setStatus({ kind: 'running' })
    try {
      await onReset(selection)
      setStatus({ kind: 'done' })
    } catch (e) {
      setStatus({ kind: 'error', message: errorText(e) })
    }
  }

  return (
    <section className="settings-section danger-zone">
      <h3>{danger.title}</h3>
      <p>
        {danger.introBefore}
        <strong>{danger.introEmphasis}</strong>
        {danger.introAfter}
      </p>
      <fieldset className="danger-options">
        <legend>{danger.whatToDelete}</legend>
        {RESET_OPTIONS.map((key) => (
          <label key={key}>
            <input
              type="checkbox"
              checked={selection[key]}
              onChange={(e) => setSelection({ ...selection, [key]: e.target.checked })}
            />
            <span>
              <strong>{danger.options[key].label}</strong>
              <small className="muted">{danger.options[key].detail}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <p className="muted">{danger.kept}</p>
      <div className="danger-actions">
        <button
          className="button danger"
          disabled={selected.length === 0 || status.kind === 'running'}
          onClick={() => setConfirming(true)}
        >
          {status.kind === 'running' ? danger.resetting : danger.reset}
        </button>
        {status.kind === 'done' && <span className="danger-done">{danger.done}</span>}
        {status.kind === 'error' && <span className="error">{status.message}</span>}
      </div>
      {confirming && (
        <ConfirmDialog
          title={danger.confirmTitle}
          confirmLabel={danger.confirmLabel}
          onConfirm={() => void reset()}
          onCancel={() => setConfirming(false)}
        >
          <p>{danger.confirmIntro}</p>
          <ul>
            {selected.map((key) => (
              <li key={key}>{danger.options[key].label}</li>
            ))}
          </ul>
          <p>
            <strong>{danger.cannotUndo}</strong>
            {danger.wanikaniUntouched}
          </p>
        </ConfirmDialog>
      )}
    </section>
  )
}
