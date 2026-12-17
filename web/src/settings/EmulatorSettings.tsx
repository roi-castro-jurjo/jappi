import { useState } from 'react'
import {
  DS_CORES,
  FAST_FORWARD_RATIOS,
  SLOW_MOTION_RATIOS,
  availableShaders,
  emulatorOption,
  setEmulatorOption,
  shaderName,
  type DsCore,
  type DsEmulator,
  type EmulatorOption,
} from '../emulator/ds'
import { useI18n } from '../i18n/useI18n'

const ENABLED = 'enabled'
const DISABLED = 'disabled'
const UNLIMITED = 'unlimited'

interface EmulatorSettingsProps {
  core: DsCore
  emulator: DsEmulator | null
  onCoreChange: (core: DsCore) => void
  onOpenAdvanced: (emulator: DsEmulator) => void
}

export function EmulatorSettings({ core, emulator, onCoreChange, onOpenAdvanced }: EmulatorSettingsProps) {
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
      {emulator ? (
        <EmulatorOptions emulator={emulator} />
      ) : (
        <p className="muted">{labels.needsGame}</p>
      )}
      <div className="advanced-emulator-options">
        <p>{labels.advancedWarning}</p>
        <button className="button" disabled={!emulator} onClick={() => emulator && onOpenAdvanced(emulator)}>
          {labels.advanced}
        </button>
      </div>
    </section>
  )
}

function EmulatorOptions({ emulator }: { emulator: DsEmulator }) {
  const { t } = useI18n()
  const labels = t.settings.emulator
  const [, setRevision] = useState(0)

  function change(option: EmulatorOption, value: string) {
    setEmulatorOption(emulator, option, value)
    setRevision((revision) => revision + 1)
  }

  function ratioLabel(ratio: string): string {
    return ratio === UNLIMITED ? labels.unlimited : `×${Number(ratio)}`
  }

  return (
    <>
      <label className="settings-field">
        <span>{labels.shader}</span>
        <select value={emulatorOption(emulator, 'shader')} onChange={(e) => change('shader', e.target.value)}>
          {availableShaders(emulator).map((shader) => (
            <option key={shader} value={shader}>
              {shader === DISABLED ? labels.noShader : shaderName(shader)}
            </option>
          ))}
        </select>
        <small className="muted">{labels.shaderHint}</small>
      </label>
      <label className="settings-field">
        <span>{labels.fastForward}</span>
        <select value={emulatorOption(emulator, 'ff-ratio')} onChange={(e) => change('ff-ratio', e.target.value)}>
          {FAST_FORWARD_RATIOS.map((ratio) => (
            <option key={ratio} value={ratio}>
              {ratioLabel(ratio)}
            </option>
          ))}
        </select>
      </label>
      <label className="settings-field">
        <span>{labels.slowMotion}</span>
        <select value={emulatorOption(emulator, 'sm-ratio')} onChange={(e) => change('sm-ratio', e.target.value)}>
          {SLOW_MOTION_RATIOS.map((ratio) => (
            <option key={ratio} value={ratio}>
              {ratioLabel(ratio)}
            </option>
          ))}
        </select>
      </label>
      <label className="settings-field">
        <span>{labels.rewind}</span>
        <select
          value={emulatorOption(emulator, 'rewindEnabled')}
          onChange={(e) => change('rewindEnabled', e.target.value)}
        >
          <option value={ENABLED}>{labels.enabled}</option>
          <option value={DISABLED}>{labels.disabled}</option>
        </select>
        <small className="muted">{labels.rewindHint}</small>
      </label>
      <small className="muted">{labels.speedKeysHint}</small>
    </>
  )
}
