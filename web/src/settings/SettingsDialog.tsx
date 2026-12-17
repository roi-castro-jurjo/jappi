import { useEffect, useRef, useState } from 'react'
import { DS_CORES, type DsCore } from '../emulator/ds'
import { forgetSpokenAudio, speakJapanese } from '../study/speech'
import { DangerZone, type ProgressReset } from './DangerZone'
import { loadWanikaniToken, storeWanikaniToken } from './localSettings'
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

const MODEL_DESCRIPTIONS: Record<string, string> = {
  'claude-haiku-5-5': 'Rápido y muy barato. Recomendado para empezar.',
  'claude-sonnet-5-5': 'Más preciso con kanji pequeños o ambiguos.',
  'claude-opus-5-5': 'El más capaz y el más caro.',
}

const EFFORT_LABELS: Record<string, string> = {
  low: 'Bajo · más rápido y barato',
  medium: 'Medio',
  high: 'Alto · más cuidadoso y lento',
}

function costPerAnalysis({ price }: ModelOption): string {
  const cost = (TYPICAL_INPUT_TOKENS * price.input + TYPICAL_OUTPUT_TOKENS * price.output) / 1_000_000
  return `≈ $${cost < 0.01 ? cost.toFixed(4) : cost.toFixed(3)} por pantalla`
}

function modelName(id: string): string {
  return id
    .replace('claude-', 'Claude ')
    .replace(/-(\d+)-(\d+)$/, ' $1.$2')
    .replace(/ (\w)/, (match) => match.toUpperCase())
}

interface SettingsDialogProps {
  core: DsCore
  voiceAvailable: boolean
  onCoreChange: (core: DsCore) => void
  onResetProgress: (reset: ProgressReset) => Promise<void>
  onClose: () => void
}

export function SettingsDialog({ core, voiceAvailable, onCoreChange, onResetProgress, onClose }: SettingsDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [settings, setSettings] = useState<ServerSettings | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    dialog.current?.showModal()
    fetchServerSettings()
      .then(setSettings)
      .catch(() => setLoadError('No se pudo conectar con el servidor de Jappi. ¿Está arrancado `npm run dev`?'))
  }, [])

  async function save(changes: ServerSettingsChanges) {
    setSettings(await saveServerSettings(changes))
  }

  return (
    <dialog ref={dialog} className="settings-dialog" onClose={onClose}>
      <header>
        <h2>Ajustes</h2>
        <button className="icon-button" aria-label="Cerrar" onClick={() => dialog.current?.close()}>
          ✕
        </button>
      </header>
      <div className="dialog-body">
        {loadError && <p className="error">{loadError}</p>}
        {settings && (
          <>
            <ClaudeSettings settings={settings} onSave={save} />
            <VoiceSettings settings={settings} available={voiceAvailable} onSave={save} />
          </>
        )}
        <WanikaniSettings />
        <section className="settings-section">
          <h3>Emulador</h3>
          <label className="settings-field">
            <span>Núcleo de Nintendo DS</span>
            <select value={core} onChange={(e) => onCoreChange(e.target.value as DsCore)}>
              {DS_CORES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
            <small className="muted">Cambiarlo con una partida abierta recarga la página.</small>
          </label>
        </section>
        <DangerZone onReset={onResetProgress} />
      </div>
    </dialog>
  )
}

interface SectionProps {
  settings: ServerSettings
  onSave: (changes: ServerSettingsChanges) => Promise<void>
}

function ClaudeSettings({ settings, onSave }: SectionProps) {
  const [apiKey, setApiKey] = useState('')
  const [check, setCheck] = useState<ApiKeyCheck | null>(null)
  const [checking, setChecking] = useState(false)

  async function verify(candidate: string) {
    setChecking(true)
    try {
      setCheck(await checkApiKey(candidate))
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
      <h3>Análisis con Claude</h3>
      <label className="settings-field">
        <span>API key de Anthropic</span>
        <div className="settings-row">
          <input
            type="password"
            autoComplete="off"
            placeholder={settings.apiKey ?? 'sk-ant-…'}
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value)
              setCheck(null)
            }}
          />
          <button className="button" disabled={checking} onClick={() => void verify(apiKey)}>
            {checking ? 'Probando…' : 'Probar'}
          </button>
          <button className="button primary" disabled={!apiKey.trim()} onClick={() => void saveApiKey()}>
            Guardar
          </button>
        </div>
        <small className="muted">
          {settings.apiKey ? `Guardada: ${settings.apiKey}. ` : 'Aún no hay ninguna guardada. '}
          Créala en console.anthropic.com › API Keys. Se guarda en <code>server/.env</code>, solo en este ordenador.
        </small>
        {check && <p className={check.ok ? 'success' : 'error'}>{check.message}</p>}
      </label>

      <fieldset className="settings-field">
        <legend>Modelo</legend>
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
              <span className="muted">{MODEL_DESCRIPTIONS[model.id]}</span>
              <span className="model-cost">{costPerAnalysis(model)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="settings-field">
        <span>Esfuerzo de razonamiento</span>
        <select value={settings.effort} onChange={(e) => void onSave({ effort: e.target.value })}>
          {settings.efforts.map((effort) => (
            <option key={effort} value={effort}>
              {EFFORT_LABELS[effort] ?? effort}
            </option>
          ))}
        </select>
      </label>
    </section>
  )
}

function VoiceSettings({ settings, available, onSave }: SectionProps & { available: boolean }) {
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
      <h3>Voz</h3>
      {available ? (
        <label className="settings-field">
          <span>Voz de VOICEVOX</span>
          <div className="settings-row">
            <select value={settings.voicevoxSpeaker} onChange={(e) => void changeVoice(e.target.value)}>
              {voices.map((voice) => (
                <option key={voice.id} value={voice.id} lang="ja">
                  {voice.name}
                </option>
              ))}
            </select>
            <button className="button" onClick={() => void speakJapanese(VOICE_SAMPLE).catch(console.error)}>
              🔊 Probar
            </button>
          </div>
        </label>
      ) : (
        <p className="muted">
          VOICEVOX no está instalado. Instálalo con <code>winget install HiroshibaKazuyuki.VOICEVOX.CPU</code> para
          escuchar la pronunciación.
        </p>
      )}
    </section>
  )
}

function WanikaniSettings() {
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
        <span>Token personal de la API</span>
        <div className="settings-row">
          <input
            type="password"
            autoComplete="off"
            placeholder="Opcional"
            value={token}
            onChange={(e) => {
              setToken(e.target.value)
              setSaved(false)
            }}
          />
          <button className="button primary" onClick={save}>
            Guardar
          </button>
        </div>
        <small className="muted">
          WaniKani › Settings › API Tokens (basta con solo lectura). Se guarda en este navegador y solo se envía a
          WaniKani. Sincroniza desde la pestaña Estadísticas.
        </small>
        {saved && <p className="success">Token guardado.</p>}
      </label>
    </section>
  )
}
