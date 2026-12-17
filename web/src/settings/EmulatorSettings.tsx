import { useState } from 'react'
import { KeyChip } from '../controls/KeyChip'
import { useKeyCapture } from '../controls/useKeyCapture'
import {
  DS_CORES,
  FAST_FORWARD_HOTKEY,
  FAST_FORWARD_RATIOS,
  SLOW_MOTION_RATIOS,
  availableShaders,
  emulatorOption,
  setEmulatorOption,
  shaderName,
  type DsCore,
  type DsEmulator,
  setFastForwardMode,
  type EmulatorOption,
  type FastForwardMode,
} from '../emulator/ds'
import { useI18n } from '../i18n/useI18n'
import { loadFastForwardMode, storeFastForwardMode } from './localSettings'

const ENABLED = 'enabled'
const DISABLED = 'disabled'

interface EmulatorSettingsProps {
  core: DsCore
  emulator: DsEmulator | null
  speedControls: boolean
  onCoreChange: (core: DsCore) => void
  onSpeedControlsChange: (enabled: boolean) => void
  onOpenAdvanced: (emulator: DsEmulator) => void
}

export function EmulatorSettings({
  core,
  emulator,
  speedControls,
  onCoreChange,
  onSpeedControlsChange,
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
      <fieldset className="settings-field speed-settings">
        <legend>{labels.speedTitle}</legend>
        <label className="settings-check">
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

function useEmulatorOption(emulator: DsEmulator, option: EmulatorOption): [string, (value: string) => void] {
  const [value, setValue] = useState(() => emulatorOption(emulator, option))
  return [
    value,
    (next) => {
      setEmulatorOption(emulator, option, next)
      setValue(next)
    },
  ]
}

function ShaderOption({ emulator }: { emulator: DsEmulator }) {
  const { t } = useI18n()
  const labels = t.settings.emulator
  const [shader, setShader] = useEmulatorOption(emulator, 'shader')

  return (
    <label className="settings-field">
      <span>{labels.shader}</span>
      <select value={shader} onChange={(e) => setShader(e.target.value)}>
        {availableShaders(emulator).map((value) => (
          <option key={value} value={value}>
            {value === DISABLED ? labels.noShader : shaderName(value)}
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
  const [fastForwardRatio, setFastForwardRatio] = useEmulatorOption(emulator, 'ff-ratio')
  const [slowMotionRatio, setSlowMotionRatio] = useEmulatorOption(emulator, 'sm-ratio')
  const [rewind, setRewind] = useEmulatorOption(emulator, 'rewindEnabled')
  const [mode, setMode] = useState(loadFastForwardMode)

  function changeMode(next: FastForwardMode) {
    storeFastForwardMode(next)
    setFastForwardMode(next)
    setMode(next)
  }

  return (
    <div className="speed-options">
      <label className="settings-field">
        <span>{labels.fastForward}</span>
        <select value={fastForwardRatio} onChange={(e) => setFastForwardRatio(e.target.value)}>
          {FAST_FORWARD_RATIOS.map((ratio) => (
            <option key={ratio} value={ratio}>
              {labels.ratio(ratio)}
            </option>
          ))}
        </select>
      </label>
      <div className="settings-field">
        <span>{labels.fastForwardKey}</span>
        <div className="speed-key">
          <KeyChip capture={capture} buttonId={FAST_FORWARD_HOTKEY} />
          <select value={mode} onChange={(e) => changeMode(e.target.value as FastForwardMode)}>
            <option value="hold">{labels.fastForwardHold}</option>
            <option value="toggle">{labels.fastForwardToggle}</option>
          </select>
        </div>
        {capture.warning && <p className="error">{capture.warning}</p>}
      </div>
      <label className="settings-field">
        <span>{labels.slowMotion}</span>
        <select value={slowMotionRatio} onChange={(e) => setSlowMotionRatio(e.target.value)}>
          {SLOW_MOTION_RATIOS.map((ratio) => (
            <option key={ratio} value={ratio}>
              {labels.ratio(ratio)}
            </option>
          ))}
        </select>
      </label>
      <label className="settings-field">
        <span>{labels.rewind}</span>
        <select value={rewind} onChange={(e) => setRewind(e.target.value)}>
          <option value={ENABLED}>{labels.enabled}</option>
          <option value={DISABLED}>{labels.disabled}</option>
        </select>
        <small className="muted">{labels.rewindHint}</small>
      </label>
      <small className="muted">{labels.speedKeysHint}</small>
    </div>
  )
}
