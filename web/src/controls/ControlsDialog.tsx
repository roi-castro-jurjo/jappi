import { useEffect, useState } from 'react'
import {
  DS_BUTTONS,
  EMULATOR_HOTKEYS,
  bindKey,
  boundKey,
  isKnownKey,
  keyName,
  openGamepadSettings,
  resetKeyBindings,
  type DsEmulator,
} from '../emulator/ds'
import { ANALYZE_KEY } from '../emulator/keyboard'
import { useI18n } from '../i18n/useI18n'
import { ModalDialog } from '../ui/ModalDialog'
import './ControlsDialog.css'

interface ControlsDialogProps {
  emulator: DsEmulator | null
  onStartTutorial: () => void
  onClose: () => void
}

export function ControlsDialog({ emulator, onStartTutorial, onClose }: ControlsDialogProps) {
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
        {emulator ? <KeyBindings emulator={emulator} /> : <p className="muted">{controls.needsGame}</p>}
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

function KeyBindings({ emulator }: { emulator: DsEmulator }) {
  const { t } = useI18n()
  const keyboard = t.app.controls.keyboard
  const [listening, setListening] = useState<number | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [, setRevision] = useState(0)

  useEffect(() => {
    if (listening === null) return
    const buttonId = listening

    function captureKey(event: KeyboardEvent) {
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.repeat) return
      if (event.key === 'Escape') {
        setListening(null)
        setWarning(null)
        return
      }
      if (event.key.toLowerCase() === ANALYZE_KEY) {
        setWarning(keyboard.reserved(ANALYZE_KEY.toUpperCase()))
        return
      }
      if (!isKnownKey(emulator, event.keyCode)) {
        setWarning(keyboard.unsupported)
        return
      }
      bindKey(emulator, buttonId, event.keyCode)
      setListening(null)
      setWarning(null)
      setRevision((revision) => revision + 1)
    }

    window.addEventListener('keydown', captureKey, { capture: true })
    return () => window.removeEventListener('keydown', captureKey, { capture: true })
  }, [emulator, listening, keyboard])

  function toggleListening(buttonId: number) {
    setWarning(null)
    setListening(listening === buttonId ? null : buttonId)
  }

  function reset() {
    resetKeyBindings(emulator)
    setListening(null)
    setWarning(null)
    setRevision((revision) => revision + 1)
  }

  function keyChip(buttonId: number) {
    const key = boundKey(emulator, buttonId)
    const active = listening === buttonId
    return (
      <button
        className={active ? 'key-chip listening' : 'key-chip'}
        aria-pressed={active}
        onClick={() => toggleListening(buttonId)}
      >
        {active ? keyboard.pressKey : key ? keyName(emulator, key) : keyboard.unbound}
      </button>
    )
  }

  return (
    <>
      <p className="muted">{keyboard.hint}</p>
      <div className="key-bindings">
        {DS_BUTTONS.map(({ button, id }) => (
          <div key={id} className="key-binding">
            <span className={`ds-button ds-button-${button}`}>{keyboard.buttons[button]}</span>
            {keyChip(id)}
          </div>
        ))}
      </div>
      <h4 className="key-bindings-title">{keyboard.hotkeysTitle}</h4>
      <div className="key-bindings">
        {EMULATOR_HOTKEYS.map(({ hotkey, id }) => (
          <div key={id} className="key-binding">
            <span className="hotkey-name">{keyboard.hotkeys[hotkey]}</span>
            {keyChip(id)}
          </div>
        ))}
      </div>
      <small className="muted">{keyboard.hotkeysHint}</small>
      {warning && <p className="error">{warning}</p>}
      <button className="button" onClick={reset}>
        {keyboard.reset}
      </button>
    </>
  )
}
