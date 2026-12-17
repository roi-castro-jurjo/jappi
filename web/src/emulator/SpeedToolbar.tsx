import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import {
  DS_FRAMES_PER_SECOND,
  QUICK_FAST_FORWARD_RATIOS,
  emulatorOption,
  setEmulatorOption,
  setFastForward,
  type DsEmulator,
} from './ds'
import './EmulatorToolbar.css'

interface SpeedToolbarProps {
  emulator: DsEmulator | null
  fps: number | null
}

export function SpeedToolbar({ emulator, fps }: SpeedToolbarProps) {
  const { t } = useI18n()
  const labels = t.app.emulatorToolbar
  const ratioLabel = t.settings.emulator.ratio
  const [ratio, setRatio] = useState(QUICK_FAST_FORWARD_RATIOS[0])
  const [syncedEmulator, setSyncedEmulator] = useState<DsEmulator | null>(null)
  const [, setRevision] = useState(0)
  const fastForward = emulator?.isFastForward ?? false
  const measuredSpeed = fastForward && fps ? fps / DS_FRAMES_PER_SECOND : null

  if (emulator !== syncedEmulator) {
    setSyncedEmulator(emulator)
    if (emulator) setRatio(emulatorOption(emulator, 'ff-ratio'))
  }

  function toggleFastForward() {
    if (!emulator) return
    setFastForward(emulator, !fastForward)
    setRevision((revision) => revision + 1)
  }

  function nextRatio() {
    if (!emulator) return
    const index = QUICK_FAST_FORWARD_RATIOS.indexOf(ratio)
    const next = QUICK_FAST_FORWARD_RATIOS[(index + 1) % QUICK_FAST_FORWARD_RATIOS.length]
    setEmulatorOption(emulator, 'ff-ratio', next)
    setRatio(next)
  }

  const fastForwardLabel = fastForward ? labels.stopFastForward : labels.fastForward
  const speedLabel = labels.fastForwardSpeed(ratioLabel(ratio))

  return (
    <nav className="emulator-toolbar speed-toolbar box" aria-label={labels.speedTitle}>
      <button
        data-tooltip={fastForwardLabel}
        aria-label={fastForwardLabel}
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
      <button
        className="speed-ratio"
        data-tooltip={speedLabel}
        aria-label={speedLabel}
        onClick={nextRatio}
        disabled={!emulator}
      >
        {ratioLabel(ratio)}
      </button>
      {measuredSpeed !== null && (
        <span className="speed-actual" title={labels.measuredSpeedHint}>
          {labels.measuredSpeed(measuredSpeed.toFixed(1))}
        </span>
      )}
    </nav>
  )
}
