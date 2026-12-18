import { useEffect, useRef, useState } from 'react'
import { openEmulatorSettings, setSettingsCloseLabel, type DsCore, type DsEmulator } from '../emulator/ds'
import { errorText } from '../i18n/errors'
import { LanguageFlag } from '../i18n/LanguageFlag'
import { LANGUAGES } from '../i18n/languages'
import type { Messages } from '../i18n/locales/es'
import { useI18n } from '../i18n/useI18n'
import { forgetSpokenAudio, speakJapanese } from '../study/speech'
import { runsOnWindows } from '../platform'
import { VoicevoxInstall } from '../study/VoicevoxInstall'
import { DangerZone, type ProgressReset } from './DangerZone'
import { EmulatorSettings } from './EmulatorSettings'
import { StudySettings } from './StudySettings'
import { loadWanikaniToken, storeWanikaniToken, type FpsDisplay } from './localSettings'
import { modelName } from './modelName'
import { SpendingDialog } from '../spending/SpendingDialog'
import {
  checkApiKey,
  fetchServerSettings,
  fetchVoices,
  saveServerSettings,
  type ApiKeyCheck,
  type ModelOption,
  type ServerSettings,
  type ServerSettingsChanges,
  type Voice,
} from './serverSettings'
import './SettingsDialog.css'

const TYPICAL_INPUT_TOKENS = 3_400
const TYPICAL_OUTPUT_TOKENS = 2_500
const VOICE_SAMPLE = 'こんにちは。いっしょに漢字を勉強しましょう。'

type ClaudeMessages = Messages['settings']['claude']

function labelFor(labels: Record<string, string>, key: string): string | undefined {
  return Object.hasOwn(labels, key) ? labels[key] : undefined
}

function costPerAnalysis({ price }: ModelOption, claude: ClaudeMessages): string {
  const cost = (TYPICAL_INPUT_TOKENS * price.input + TYPICAL_OUTPUT_TOKENS * price.output) / 1_000_000
  return claude.costPerScreen(cost < 0.01 ? cost.toFixed(4) : cost.toFixed(3))
}

interface SettingsDialogProps {
  core: DsCore
  emulator: DsEmulator | null
  focusApiKey?: boolean
  speedControls: boolean
  smartFurigana: boolean
  fpsDisplay: FpsDisplay
  voiceAvailable: boolean
  onCoreChange: (core: DsCore) => void
  onSpeedControlsChange: (enabled: boolean) => void
  onSmartFuriganaChange: (enabled: boolean) => void
  onFpsDisplayChange: (display: FpsDisplay) => void
  onResetProgress: (reset: ProgressReset) => Promise<void>
  onClose: () => void
}

export function SettingsDialog({
  core,
  emulator,
  focusApiKey = false,
  speedControls,
  smartFurigana,
  fpsDisplay,
  voiceAvailable,
  onCoreChange,
  onSpeedControlsChange,
  onSmartFuriganaChange,
  onFpsDisplayChange,
  onResetProgress,
  onClose,
}: SettingsDialogProps) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const [settings, setSettings] = useState<ServerSettings | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    dialog.current?.showModal()
    fetchServerSettings()
      .then(setSettings)
      .catch(() => setLoadFailed(true))
  }, [])

  async function save(changes: ServerSettingsChanges) {
    setSettings(await saveServerSettings(changes))
  }

  return (
    <dialog ref={dialog} className="settings-dialog" onClose={onClose}>
      <header>
        <h2>{t.settings.title}</h2>
        <button className="icon-button" aria-label={t.app.dialog.close} onClick={() => dialog.current?.close()}>
          ✕
        </button>
      </header>
      <div className="dialog-body">
        <LanguageSettings />
        {loadFailed && <p className="error">{t.settings.loadError}</p>}
        {settings && (
          <>
            <ClaudeSettings settings={settings} autoFocus={focusApiKey} onSave={save} />
            <VoiceSettings settings={settings} available={voiceAvailable} onSave={save} />
          </>
        )}
        <StudySettings smartFurigana={smartFurigana} onSmartFuriganaChange={onSmartFuriganaChange} />
        <WanikaniSettings />
        <EmulatorSettings
          core={core}
          emulator={emulator}
          speedControls={speedControls}
          fpsDisplay={fpsDisplay}
          onCoreChange={onCoreChange}
          onSpeedControlsChange={onSpeedControlsChange}
          onFpsDisplayChange={onFpsDisplayChange}
          onOpenAdvanced={(running) => {
            dialog.current?.close()
            setSettingsCloseLabel(running, t.app.dialog.close)
            openEmulatorSettings(running)
          }}
        />
        <DangerZone onReset={onResetProgress} />
      </div>
    </dialog>
  )
}

function LanguageSettings() {
  const { t, language, setLanguage } = useI18n()

  return (
    <section className="settings-section">
      <h3>{t.settings.language.title}</h3>
      <fieldset className="settings-field">
        <legend>{t.settings.language.label}</legend>
        <div className="language-options">
          {LANGUAGES.map(({ code, name }) => (
            <button
              key={code}
              type="button"
              className="language-option"
              lang={code}
              aria-pressed={code === language}
              onClick={() => void setLanguage(code)}
            >
              <LanguageFlag language={code} />
              {name}
            </button>
          ))}
        </div>
        <small className="muted">{t.settings.language.hint}</small>
      </fieldset>
    </section>
  )
}

interface SectionProps {
  settings: ServerSettings
  onSave: (changes: ServerSettingsChanges) => Promise<void>
}

function ClaudeSettings({ settings, autoFocus, onSave }: SectionProps & { autoFocus: boolean }) {
  const { t } = useI18n()
  const { claude } = t.settings
  const [apiKey, setApiKey] = useState('')
  const [check, setCheck] = useState<ApiKeyCheck | null>(null)
  const [checking, setChecking] = useState(false)
  const [spendingOpen, setSpendingOpen] = useState(false)

  async function verify(candidate: string) {
    setChecking(true)
    try {
      setCheck(await checkApiKey(candidate))
    } catch (error) {
      setCheck({ ok: false, error })
    } finally {
      setChecking(false)
    }
  }

  async function saveApiKey() {
    await onSave({ anthropicApiKey: apiKey.trim() })
    setApiKey('')
    await verify('')
  }

  return (
    <section className="settings-section">
      <h3>{claude.title}</h3>
      <label className="settings-field">
        <span>{claude.apiKey}</span>
        <div className="settings-row">
          <input
            type="password"
            autoComplete="off"
            autoFocus={autoFocus}
            placeholder={settings.apiKey ?? 'sk-ant-…'}
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value)
              setCheck(null)
            }}
          />
          <button className="button" disabled={checking} onClick={() => void verify(apiKey)}>
            {checking ? claude.testing : claude.test}
          </button>
          <button className="button success" disabled={!apiKey.trim()} onClick={() => void saveApiKey()}>
            {t.settings.save}
          </button>
        </div>
        <small className="muted">
          {settings.apiKey ? claude.savedKey(settings.apiKey) : claude.noSavedKey}
          {claude.apiKeyHintBefore}
          <code>{settings.settingsFile}</code>
          {claude.apiKeyHintAfter}
        </small>
        {check && (
          <p className={check.ok ? 'success' : 'error'}>
            {check.ok ? claude.apiKeyWorks(check.model) : errorText(check.error)}
          </p>
        )}
      </label>
      <div className="settings-field">
        <button className="button spending-open" onClick={() => setSpendingOpen(true)}>
          {t.settings.spending.open}
        </button>
      </div>
      {spendingOpen && <SpendingDialog onClose={() => setSpendingOpen(false)} />}

      <fieldset className="settings-field">
        <legend>{claude.model}</legend>
        <div className="model-options">
          {settings.models.map((model) => (
            <label key={model.id} className={model.id === settings.model ? 'model-option selected' : 'model-option'}>
              <input
                type="radio"
                name="model"
                checked={model.id === settings.model}
                onChange={() => void onSave({ model: model.id })}
              />
              <strong>{modelName(model.id)}</strong>
              <span className="muted">{labelFor(claude.modelDescriptions, model.id)}</span>
              <span className="model-cost">{costPerAnalysis(model, claude)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="settings-field">
        <span>{claude.effort}</span>
        <select value={settings.effort} onChange={(e) => void onSave({ effort: e.target.value })}>
          {settings.efforts.map((effort) => (
            <option key={effort} value={effort}>
              {labelFor(claude.efforts, effort) ?? effort}
            </option>
          ))}
        </select>
      </label>
    </section>
  )
}

function VoiceSettings({ settings, available, onSave }: SectionProps & { available: boolean }) {
  const { t } = useI18n()
  const { voice: voiceMessages } = t.settings
  const [voices, setVoices] = useState<Voice[]>([])

  useEffect(() => {
    if (available) void fetchVoices().then(setVoices)
  }, [available])

  async function changeVoice(voicevoxSpeaker: string) {
    await onSave({ voicevoxSpeaker })
    forgetSpokenAudio()
    void speakJapanese(VOICE_SAMPLE).catch(console.error)
  }

  return (
    <section className="settings-section">
      <h3>{voiceMessages.title}</h3>
      {available ? (
        <label className="settings-field">
          <span>{voiceMessages.speaker}</span>
          <div className="settings-row">
            <select value={settings.voicevoxSpeaker} onChange={(e) => void changeVoice(e.target.value)}>
              {voices.map((voice) => (
                <option key={voice.id} value={voice.id} lang="ja">
                  {voice.name}
                </option>
              ))}
            </select>
            <button className="button" onClick={() => void speakJapanese(VOICE_SAMPLE).catch(console.error)}>
              {voiceMessages.test}
            </button>
          </div>
        </label>
      ) : (
        <p className="muted">
          {runsOnWindows() ? voiceMessages.missingBefore : voiceMessages.missingDownloadBefore}
          <VoicevoxInstall />
          {voiceMessages.missingAfter}
        </p>
      )}
    </section>
  )
}

function WanikaniSettings() {
  const { t } = useI18n()
  const { wanikani } = t.settings
  const [token, setToken] = useState(loadWanikaniToken)
  const [saved, setSaved] = useState(false)

  function save() {
    storeWanikaniToken(token.trim())
    setSaved(true)
  }

  return (
    <section className="settings-section">
      <h3>WaniKani</h3>
      <label className="settings-field">
        <span>{wanikani.token}</span>
        <div className="settings-row">
          <input
            type="password"
            autoComplete="off"
            placeholder={wanikani.optional}
            value={token}
            onChange={(e) => {
              setToken(e.target.value)
              setSaved(false)
            }}
          />
          <button className="button success" onClick={save}>
            {t.settings.save}
          </button>
        </div>
        <small className="muted">{wanikani.hint}</small>
        {saved && <p className="success">{wanikani.saved}</p>}
      </label>
    </section>
  )
}
