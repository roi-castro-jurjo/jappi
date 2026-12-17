import { useState, type ReactNode } from 'react'
import { useI18n } from '../i18n/useI18n'
import {
  enterEmulatorFullscreen,
  openGamepadSettings,
  setEmulatorMuted,
  setEmulatorVolume,
  toggleEmulatorSettings,
  type DsEmulator,
} from './ds'
import './EmulatorToolbar.css'

interface EmulatorToolbarProps {
  emulator: DsEmulator | null
}

export function EmulatorToolbar({ emulator }: EmulatorToolbarProps) {
  const { t } = useI18n()
  const labels = t.app.emulatorToolbar
  const [muted, setMuted] = useState(false)
  const [volume, setVolume] = useState(0.5)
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
  }

  function changeVolume(value: number) {
    if (!emulator) return
    setEmulatorVolume(emulator, value)
    setVolume(value)
    setMuted(value === 0)
  }

  return (
    <nav className="emulator-toolbar box" aria-label={labels.title}>
      <button
        title={muted ? labels.unmute : labels.mute}
        aria-label={muted ? labels.unmute : labels.mute}
        aria-pressed={muted}
        onClick={toggleMuted}
        disabled={!emulator}
      >
        {muted ? <MutedIcon /> : <SpeakerIcon />}
      </button>
      <input
        className="volume-slider"
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={muted ? 0 : volume}
        title={labels.volume}
        aria-label={labels.volume}
        onChange={(e) => changeVolume(Number(e.target.value))}
        disabled={!emulator}
      />
      <span className="toolbar-divider" aria-hidden="true" />
      <button
        title={labels.gamepad}
        aria-label={labels.gamepad}
        onClick={() => emulator && openGamepadSettings(emulator)}
        disabled={!emulator}
      >
        <GamepadIcon />
      </button>
      <button
        title={labels.settings}
        aria-label={labels.settings}
        onClick={() => emulator && toggleEmulatorSettings(emulator)}
        disabled={!emulator}
      >
        <GearIcon />
      </button>
      <button
        title={labels.fullscreen}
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

function GamepadIcon() {
  return (
    <Icon>
      <rect x="2" y="7" width="20" height="11" rx="5" />
      <path d="M7 10.5v4M5 12.5h4" />
      <circle cx="16" cy="11" r="0.6" fill="currentColor" />
      <circle cx="18" cy="13.5" r="0.6" fill="currentColor" />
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
