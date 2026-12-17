import { useState, type ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'
import {
  enterEmulatorFullscreen,
  setEmulatorMuted,
  setEmulatorVolume,
  toggleEmulatorSettings,
  type DsEmulator,
} from './ds'
import { loadEmulatorSound, storeEmulatorMuted, storeEmulatorVolume } from '../settings/localSettings'
import './EmulatorToolbar.css'
import './emulatorJsTheme.css'

interface EmulatorToolbarProps {
  emulator: DsEmulator | null
}

export function EmulatorToolbar({ emulator }: EmulatorToolbarProps) {
  const { t } = useI18n()
  const labels = t.app.emulatorToolbar
  const [muted, setMuted] = useState(() => loadEmulatorSound().muted)
  const [volume, setVolume] = useState(() => loadEmulatorSound().volume)
  const [syncedEmulator, setSyncedEmulator] = useState<DsEmulator | null>(null)

  if (emulator !== syncedEmulator) {
    setSyncedEmulator(emulator)
    if (emulator) {
      setMuted(emulator.muted)
      setVolume(emulator.volume)
    }
  }

  function toggleMuted() {
    if (!emulator) return
    setEmulatorMuted(emulator, !muted)
    setMuted(!muted)
    setVolume(emulator.volume)
    storeEmulatorMuted(!muted)
  }

  function changeVolume(value: number) {
    if (!emulator) return
    setEmulatorVolume(emulator, value)
    setVolume(value)
    setMuted(value === 0)
    storeEmulatorMuted(value === 0)
    if (value > 0) storeEmulatorVolume(value)
  }

  const shownVolume = muted ? 0 : volume
  const muteLabel = muted ? labels.unmute : labels.mute

  return (
    <nav className="emulator-toolbar box" aria-label={labels.title}>
      <button
        data-tooltip={muteLabel}
        aria-label={muteLabel}
        aria-pressed={muted}
        onClick={toggleMuted}
        disabled={!emulator}
      >
        {muted ? <MutedIcon /> : <SpeakerIcon />}
      </button>
      <span className="volume-control" data-tooltip={labels.volumeLevel(Math.round(shownVolume * 100))}>
        <input
          className="volume-slider"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={shownVolume}
          aria-label={labels.volume}
          onChange={(e) => changeVolume(Number(e.target.value))}
          disabled={!emulator}
        />
      </span>
      <span className="toolbar-divider" aria-hidden="true" />
      <button
        data-tooltip={labels.settings}
        aria-label={labels.settings}
        onClick={() => emulator && toggleEmulatorSettings(emulator)}
        disabled={!emulator}
      >
        <GearIcon />
      </button>
      <button
        data-tooltip={labels.fullscreen}
        aria-label={labels.fullscreen}
        onClick={() => emulator && enterEmulatorFullscreen(emulator)}
        disabled={!emulator}
      >
        <FullscreenIcon />
      </button>
    </nav>
  )
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

function SpeakerIcon() {
  return (
    <Icon>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </Icon>
  )
}

function MutedIcon() {
  return (
    <Icon>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </Icon>
  )
}

function GearIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
    </Icon>
  )
}

function FullscreenIcon() {
  return (
    <Icon>
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </Icon>
  )
}
