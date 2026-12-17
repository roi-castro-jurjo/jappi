import {
  DS_BUTTONS,
  FAST_FORWARD_HOTKEY,
  disableSpeedControls,
  openGamepadSettings,
  resetKeyBindings,
  type DsEmulator,
} from '../emulator/ds'
import { ANALYZE_KEY } from '../emulator/keyboard'
import { useI18n } from '../i18n/useI18n'
import { ModalDialog } from '../ui/ModalDialog'
import { resetHotkeys } from './jappiHotkeys'
import { KeyChip } from './KeyChip'
import { useKeyCapture } from './useKeyCapture'
import './ControlsDialog.css'

interface ControlsDialogProps {
  emulator: DsEmulator | null
  speedControls: boolean
  onStartTutorial: () => void
  onClose: () => void
}

export function ControlsDialog({ emulator, speedControls, onStartTutorial, onClose }: ControlsDialogProps) {
  const { t } = useI18n()
  const controls = t.app.controls

  function configureGamepad() {
    if (!emulator) return
    onClose()
    openGamepadSettings(emulator)
  }

  return (
    <ModalDialog title={controls.title} className="controls-dialog" onClose={onClose}>
      <section className="controls-section">
        <h3>{controls.shortcuts.title}</h3>
        <dl className="controls-shortcuts">
          <dt>
            <kbd>{ANALYZE_KEY.toUpperCase()}</kbd>
          </dt>
          <dd>{controls.shortcuts.analyze}</dd>
          <dt>{controls.shortcuts.mouse}</dt>
          <dd>{controls.shortcuts.mouseDetail}</dd>
        </dl>
      </section>

      <section className="controls-section">
        <h3>{controls.keyboard.title}</h3>
        {emulator ? <KeyBindings emulator={emulator} speedControls={speedControls} /> : <p className="muted">{controls.needsGame}</p>}
      </section>

      <section className="controls-section">
        <h3>{controls.gamepad.title}</h3>
        <p className="muted">{controls.gamepad.detail}</p>
        <button className="button" disabled={!emulator} onClick={configureGamepad}>
          {controls.gamepad.configure}
        </button>
      </section>

      <footer className="controls-footer">
        <span className="muted">{controls.tutorialHint}</span>
        <button className="button" onClick={onStartTutorial}>
          {t.tutorial.replay}
        </button>
      </footer>
    </ModalDialog>
  )
}

function KeyBindings({ emulator, speedControls }: { emulator: DsEmulator; speedControls: boolean }) {
  const { t } = useI18n()
  const keyboard = t.app.controls.keyboard
  const capture = useKeyCapture(emulator)

  function reset() {
    resetKeyBindings(emulator)
    resetHotkeys()
    if (!speedControls) disableSpeedControls(emulator)
    capture.refresh()
  }

  return (
    <>
      <p className="muted">{keyboard.hint}</p>
      <div className="key-bindings">
        {DS_BUTTONS.map(({ button, id }) => (
          <div key={id} className="key-binding">
            <span className={`ds-button ds-button-${button}`}>{keyboard.buttons[button]}</span>
            <KeyChip capture={capture} target={id} />
          </div>
        ))}
      </div>
      <h4 className="key-bindings-title">{keyboard.hotkeysTitle}</h4>
      <div className="key-bindings">
        <div className="key-binding">
          <span className="hotkey-name">{t.app.emulatorToolbar.fullscreen}</span>
          <KeyChip capture={capture} target="fullscreen" />
        </div>
        <div className="key-binding">
          <span className="hotkey-name">{keyboard.pause}</span>
          <KeyChip capture={capture} target="pause" />
        </div>
        <div className="key-binding">
          <span className="hotkey-name">{t.app.menu.saveStates}</span>
          <KeyChip capture={capture} target="saveStates" />
        </div>
        {speedControls && (
          <div className="key-binding">
            <span className="hotkey-name">{keyboard.fastForward}</span>
            <KeyChip capture={capture} target={FAST_FORWARD_HOTKEY} />
          </div>
        )}
      </div>
      <small className="muted">{speedControls ? keyboard.hotkeysHint : keyboard.hotkeysDisabled}</small>
      {capture.warning && <p className="error">{capture.warning}</p>}
      <button className="button" onClick={reset}>
        {keyboard.reset}
      </button>
    </>
  )
}
