import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { AnalysisPanel, type AnalysisState } from './analysis/AnalysisPanel'
import { requestScreenAnalysis } from './analysis/api'
import { readPixels, showsSameScreen } from './analysis/frameComparison'
import type { AnalyzeResponse } from './analysis/types'
import {
  DS_SCREEN_HEIGHT,
  DS_SCREEN_WIDTH,
  captureFrameAsPng,
  measureFramesPerSecond,
  startDsEmulator,
  type DsCore,
  type DsEmulator,
} from './emulator/ds'
import { isPlainKeyPress } from './emulator/keyboard'
import { HistoryPanel } from './history/HistoryPanel'
import type { HistoryEntry } from './history/types'
import { useHistory } from './history/useHistory'
import { seenScreen } from './kanji/screens'
import { StatsPanel } from './kanji/StatsPanel'
import { useKanjiProgress } from './kanji/useKanjiProgress'
import { loadPracticeMode, loadPreferredCore, storePracticeMode, storePreferredCore } from './settings/localSettings'
import { fetchServerSettings } from './settings/serverSettings'
import { SettingsDialog } from './settings/SettingsDialog'
import { listRomNames, loadRom, storeRom } from './storage/romLibrary'
import { loadSaveState, storeSaveState } from './storage/saveStates'
import { ReviewPanel } from './study/ReviewPanel'
import type { StudyActions } from './study/StudyButtons'
import { useVoiceAvailability } from './study/useVoiceAvailability'
import { VoiceNotice } from './study/VoiceNotice'
import { useDeck } from './study/useDeck'
import './App.css'

const PLAYER_ID = 'ds-player'
const DISPLAY_SCALE = 2
const ANALYSIS_UPSCALE = 3
const ANALYZE_KEY = 't'
const STATE_SLOT = 1
const ROM_PARAM = 'rom'
const SERVER_RETRY_MS = 2_000

function romFromUrl(): string | null {
  return new URLSearchParams(location.search).get(ROM_PARAM)
}

function urlForRom(name: string): string {
  return `?${new URLSearchParams({ [ROM_PARAM]: name })}`
}

type SidePanelTab = 'analysis' | 'history' | 'review' | 'stats'

interface AnalyzedScreen {
  id: string
  pixels: ImageData
  response: AnalyzeResponse
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export default function App() {
  const [core, setCore] = useState<DsCore>(loadPreferredCore)
  const [roms, setRoms] = useState<string[]>([])
  const [emulator, setEmulator] = useState<DsEmulator | null>(null)
  const [currentRom, setCurrentRom] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [paused, setPaused] = useState(false)
  const [fps, setFps] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const [analysis, setAnalysis] = useState<AnalysisState>({ kind: 'idle' })
  const [practiceMode, setPracticeMode] = useState(loadPracticeMode)
  const lastAnalyzedScreen = useRef<AnalyzedScreen | null>(null)
  const [sidePanelTab, setSidePanelTab] = useState<SidePanelTab>('analysis')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const deck = useDeck()
  const analysisHistory = useHistory()
  const kanjiProgress = useKanjiProgress()
  const voice = useVoiceAvailability()
  const canSpeak = voice === 'available'
  const study: StudyActions = {
    savedIds: deck.savedIds,
    canSpeak,
    saveCard: (card) => void deck.addCard(card),
    knownKanji: kanjiProgress.knownKanji,
    setKanjiKnown: (character, known) => void kanjiProgress.setKnown(character, known),
  }

  const startFromUrl = useEffectEvent(() => {
    const rom = romFromUrl()
    if (rom) void start(rom)
  })

  useEffect(() => {
    void listRomNames().then(setRoms)
    startFromUrl()
  }, [])

  useEffect(() => {
    let retry: ReturnType<typeof setTimeout> | undefined
    function openSettingsWithoutApiKey() {
      fetchServerSettings()
        .then((settings) => {
          if (!settings.apiKey) setSettingsOpen(true)
        })
        .catch(() => {
          retry = setTimeout(openSettingsWithoutApiKey, SERVER_RETRY_MS)
        })
    }
    openSettingsWithoutApiKey()
    return () => clearTimeout(retry)
  }, [])

  useEffect(() => {
    if (!emulator) return
    return measureFramesPerSecond(emulator, setFps)
  }, [emulator])

  async function start(name: string) {
    setStarting(true)
    try {
      const rom = await loadRom(name)
      if (!rom) return setStatus(`No se encontró ${name} en la biblioteca`)
      setEmulator(await startDsEmulator(`#${PLAYER_ID}`, rom, core))
      setCurrentRom(name)
      setStatus(`Jugando: ${name}`)
      history.replaceState(null, '', urlForRom(name))
    } catch (e) {
      setStatus(`No se pudo arrancar el emulador: ${errorMessage(e)}`)
    } finally {
      setStarting(false)
    }
  }

  function selectRom(name: string) {
    if (emulator) location.search = urlForRom(name)
    else void start(name)
  }

  async function onRomUploaded(rom: File | undefined) {
    if (!rom) return
    await storeRom(rom)
    setRoms(await listRomNames())
    selectRom(rom.name)
  }

  function changeCore(newCore: DsCore) {
    storePreferredCore(newCore)
    if (emulator) location.reload()
    else setCore(newCore)
  }

  function pause() {
    emulator?.pause()
    setPaused(true)
  }

  function resume() {
    emulator?.play()
    setPaused(false)
  }

  function changePracticeMode(enabled: boolean) {
    storePracticeMode(enabled)
    setPracticeMode(enabled)
  }

  function showAnalyzedScreen({ id, response }: AnalyzedScreen) {
    setAnalysis({ kind: 'done', id, response, origin: null })
  }

  function openHistoryEntry(entry: HistoryEntry) {
    setAnalysis({ kind: 'done', id: entry.id, response: entry.response, origin: entry })
    setSidePanelTab('analysis')
  }

  async function saveToHistory(frame: Blob, response: AnalyzeResponse): Promise<string> {
    const fallbackId = `live-${Date.now()}`
    if (response.cached) return fallbackId
    const entry = await analysisHistory.addEntry(frame, response, currentRom).catch(() => null)
    return entry?.id ?? fallbackId
  }

  async function analyzeScreen() {
    if (!emulator || analysis.kind === 'loading') return
    setSidePanelTab('analysis')
    setAnalysis({ kind: 'loading' })
    try {
      const frame = await captureFrameAsPng(emulator)
      pause()
      const pixels = await readPixels(frame)
      const previous = lastAnalyzedScreen.current
      if (previous && showsSameScreen(previous.pixels, pixels)) {
        return showAnalyzedScreen({ ...previous, response: { ...previous.response, cached: true } })
      }
      const response = await requestScreenAnalysis(frame, ANALYSIS_UPSCALE)
      const id = await saveToHistory(frame, response)
      lastAnalyzedScreen.current = { id, pixels, response }
      void kanjiProgress.recordScreens([seenScreen(id, response)])
      showAnalyzedScreen(lastAnalyzedScreen.current)
    } catch (e) {
      setAnalysis({ kind: 'error', message: errorMessage(e) })
    }
  }

  async function saveState() {
    if (!emulator || !currentRom) return
    await storeSaveState(currentRom, STATE_SLOT, emulator.gameManager.getState())
    setStatus('Estado guardado')
  }

  async function loadState() {
    if (!emulator || !currentRom) return
    const state = await loadSaveState(currentRom, STATE_SLOT)
    if (!state) return setStatus('No hay estado guardado')
    emulator.gameManager.loadState(state)
    setStatus('Estado cargado')
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isPlainKeyPress(event, ANALYZE_KEY)) return
    if (paused) resume()
    else void analyzeScreen()
  })

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <main className="app">
      {voice === 'unavailable' && <VoiceNotice />}
      <header>
        <h1>Jappi</h1>
        <span className="status">{status}</span>
        {emulator && <span className={fps !== null && fps < 58 ? 'fps slow' : 'fps'}>{fps ?? '–'} FPS</span>}
        <button className="settings-button" onClick={() => setSettingsOpen(true)}>
          ⚙ Ajustes
        </button>
      </header>
      {settingsOpen && (
        <SettingsDialog
          core={core}
          voiceAvailable={canSpeak}
          onCoreChange={changeCore}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <div className="workspace">
        <section
          className="emulator"
          style={{ width: DS_SCREEN_WIDTH * DISPLAY_SCALE, height: DS_SCREEN_HEIGHT * 2 * DISPLAY_SCALE }}
        >
          <div id={PLAYER_ID} />
          {!emulator && (
            <div className="overlay">{starting ? 'Arrancando…' : 'Elige o carga una ROM para empezar'}</div>
          )}
          {emulator && paused && <div className="overlay paused-badge">Pausa</div>}
        </section>

        <aside className="analysis-panel" lang="es">
          <nav className="panel-tabs">
            <button
              className={sidePanelTab === 'analysis' ? 'active' : undefined}
              onClick={() => setSidePanelTab('analysis')}
            >
              Análisis
            </button>
            <button
              className={sidePanelTab === 'history' ? 'active' : undefined}
              onClick={() => setSidePanelTab('history')}
            >
              Historial ({analysisHistory.entries.length})
            </button>
            <button
              className={sidePanelTab === 'review' ? 'active' : undefined}
              onClick={() => setSidePanelTab('review')}
            >
              Repaso ({deck.cards.length})
            </button>
            <button
              className={sidePanelTab === 'stats' ? 'active' : undefined}
              onClick={() => setSidePanelTab('stats')}
            >
              Estadísticas
            </button>
          </nav>
          {sidePanelTab === 'analysis' && (
            <AnalysisPanel
              state={analysis}
              practiceMode={practiceMode}
              onPracticeModeChange={changePracticeMode}
              study={study}
            />
          )}
          {sidePanelTab === 'history' && <HistoryPanel history={analysisHistory} onOpen={openHistoryEntry} />}
          {sidePanelTab === 'review' && <ReviewPanel deck={deck} canSpeak={canSpeak} />}
          {sidePanelTab === 'stats' && (
            <StatsPanel
              tracker={kanjiProgress}
              deck={deck}
              history={analysisHistory}
              onOpenScreen={openHistoryEntry}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}
        </aside>
      </div>

      <section className="toolbar">
        <label className="button">
          Cargar ROM
          <input type="file" accept=".nds" hidden onChange={(e) => void onRomUploaded(e.target.files?.[0])} />
        </label>
        {roms.length > 0 && (
          <select value={currentRom ?? ''} onChange={(e) => selectRom(e.target.value)} disabled={starting}>
            <option value="" disabled>
              ROMs guardadas…
            </option>
            {roms.map((rom) => (
              <option key={rom} value={rom}>
                {rom}
              </option>
            ))}
          </select>
        )}
        <button onClick={() => void analyzeScreen()} disabled={!emulator || analysis.kind === 'loading'}>
          Analizar (T)
        </button>
        <button onClick={paused ? resume : pause} disabled={!emulator}>
          {paused ? 'Reanudar' : 'Pausa'}
        </button>
        <button onClick={() => void saveState()} disabled={!emulator}>
          Guardar estado
        </button>
        <button onClick={() => void loadState()} disabled={!emulator}>
          Cargar estado
        </button>
      </section>

      <p className="controls">
        <span>
          <kbd>T</kbd> Analizar / seguir
        </span>
        <span>Ratón sobre la pantalla inferior: táctil</span>
        <span>Controles del juego: icono de mando en la barra del emulador</span>
      </p>
    </main>
  )
}
