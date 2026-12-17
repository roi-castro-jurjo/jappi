import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import { setFastForward, type DsEmulator } from './ds'
import './EmulatorToolbar.css'

interface SpeedToolbarProps {
  emulator: DsEmulator | null
}

export function SpeedToolbar({ emulator }: SpeedToolbarProps) {
  const { t } = useI18n()
  const labels = t.app.emulatorToolbar
  const [, setRevision] = useState(0)
  const fastForward = emulator?.isFastForward ?? false
  const label = fastForward ? labels.stopFastForward : labels.fastForward

  function toggleFastForward() {
    if (!emulator) return
    setFastForward(emulator, !fastForward)
    setRevision((revision) => revision + 1)
  }

  return (
    <nav className="emulator-toolbar speed-toolbar box" aria-label={labels.speedTitle}>
      <button
        data-tooltip={label}
        aria-label={label}
        aria-pressed={fastForward}
        onClick={toggleFastForward}
        disabled={!emulator}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          aria-hidden="true"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M3 6l8 6-8 6zM12 6l8 6-8 6z" />
        </svg>
      </button>
    </nav>
  )
}
