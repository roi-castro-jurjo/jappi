import { useState } from 'react'
import { KeyChip } from '../controls/KeyChip'
import { useKeyCapture } from '../controls/useKeyCapture'
import {
  DS_CORES,
  FAST_FORWARD_HOTKEY,
  availableShaders,
  currentShader,
  isNoShader,
  setFastForwardMode,
  setShader,
  shaderName,
  type DsCore,
  type DsEmulator,
  type FastForwardMode,
} from '../emulator/ds'
import { useI18n } from '../i18n/useI18n'
import { loadFastForwardMode, storeFastForwardMode, type FpsDisplay } from './localSettings'

interface EmulatorSettingsProps {
  core: DsCore
  emulator: DsEmulator | null
  speedControls: boolean
  onCoreChange: (core: DsCore) => void
  onSpeedControlsChange: (enabled: boolean) => void
  fpsDisplay: FpsDisplay
  onFpsDisplayChange: (display: FpsDisplay) => void
  onOpenAdvanced: (emulator: DsEmulator) => void
}

export function EmulatorSettings({
  core,
  emulator,
  speedControls,
  onCoreChange,
  onSpeedControlsChange,
  fpsDisplay,
  onFpsDisplayChange,
  onOpenAdvanced,
}: EmulatorSettingsProps) {
  const { t } = useI18n()
  const labels = t.settings.emulator

  return (
    <section className="settings-section">
      <h3>{labels.title}</h3>
      <label className="settings-field">
        <span>{labels.core}</span>
        <select value={core} onChange={(e) => onCoreChange(e.target.value as DsCore)}>
          {DS_CORES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <small className="muted">{labels.coreHint}</small>
      </label>
      {emulator ? <ShaderOption emulator={emulator} /> : <p className="muted">{labels.needsGame}</p>}
      <fieldset className="settings-field">
        <legend>{labels.fpsTitle}</legend>
        <label className="settings-check switch">
          <input
            type="checkbox"
            checked={fpsDisplay.show}
            onChange={(e) => onFpsDisplayChange({ ...fpsDisplay, show: e.target.checked })}
          />
          {labels.showFps}
        </label>
        <label className={fpsDisplay.show ? 'settings-check switch nested' : 'settings-check switch nested disabled'}>
          <input
            type="checkbox"
            checked={fpsDisplay.hideInFullscreen}
            disabled={!fpsDisplay.show}
            onChange={(e) => onFpsDisplayChange({ ...fpsDisplay, hideInFullscreen: e.target.checked })}
          />
          {labels.hideFpsInFullscreen}
        </label>
      </fieldset>
      <fieldset className="settings-field speed-settings">
        <legend>{labels.speedTitle}</legend>
        <label className="settings-check switch">
          <input
            type="checkbox"
            checked={speedControls}
            onChange={(e) => onSpeedControlsChange(e.target.checked)}
          />
          {labels.speedControls}
        </label>
        <small className="muted">{labels.speedDiscouraged}</small>
        {speedControls && emulator && <SpeedOptions emulator={emulator} />}
      </fieldset>
      <div className="advanced-emulator-options">
        <p>{labels.advancedWarning}</p>
        <button className="button" disabled={!emulator} onClick={() => emulator && onOpenAdvanced(emulator)}>
          {labels.advanced}
        </button>
      </div>
    </section>
  )
}

function ShaderOption({ emulator }: { emulator: DsEmulator }) {
  const { t } = useI18n()
  const labels = t.settings.emulator
  const [shader, setShown] = useState(() => currentShader(emulator))

  function change(next: string) {
    setShader(emulator, next)
    setShown(next)
  }

  return (
    <label className="settings-field">
      <span>{labels.shader}</span>
      <select value={shader} onChange={(e) => change(e.target.value)}>
        {availableShaders(emulator).map((value) => (
          <option key={value} value={value}>
            {isNoShader(value) ? labels.noShader : shaderName(value)}
          </option>
        ))}
      </select>
      <small className="muted">{labels.shaderHint}</small>
    </label>
  )
}

function SpeedOptions({ emulator }: { emulator: DsEmulator }) {
  const { t } = useI18n()
  const labels = t.settings.emulator
  const capture = useKeyCapture(emulator)
  const [mode, setMode] = useState(loadFastForwardMode)

  function changeMode(next: FastForwardMode) {
    storeFastForwardMode(next)
    setFastForwardMode(next)
    setMode(next)
  }

  return (
    <div className="speed-options">
      <div className="settings-field">
        <span>{labels.fastForwardKey}</span>
        <div className="speed-key">
          <KeyChip capture={capture} target={FAST_FORWARD_HOTKEY} />
          <select value={mode} onChange={(e) => changeMode(e.target.value as FastForwardMode)}>
            <option value="hold">{labels.fastForwardHold}</option>
            <option value="toggle">{labels.fastForwardToggle}</option>
          </select>
        </div>
        {capture.warning && <p className="error">{capture.warning}</p>}
      </div>
    </div>
  )
}
