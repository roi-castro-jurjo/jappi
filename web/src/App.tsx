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
import { ConfirmDialog } from './library/ConfirmDialog'
import { LibraryDialog } from './library/LibraryDialog'
import { RomLibrary } from './library/RomLibrary'
import { SaveStatesDialog } from './library/SaveStatesDialog'
import { useGameLibrary } from './library/useGameLibrary'
import type { HistoryEntry } from './history/types'
import { useHistory } from './history/useHistory'
import { seenScreen } from './kanji/screens'
import { StatsPanel } from './kanji/StatsPanel'
import { useKanjiProgress } from './kanji/useKanjiProgress'
import {
  loadLastRom,
  loadPracticeMode,
  loadPreferredCore,
  storePracticeMode,
  storePreferredCore,
} from './settings/localSettings'
import { fetchServerSettings } from './settings/serverSettings'
import { SettingsDialog } from './settings/SettingsDialog'
import { loadRom } from './storage/romLibrary'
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
const ROM_PARAM = 'rom'
const SERVER_RETRY_MS = 2_000

function romFromUrl(): string | null {
  return new URLSearchParams(location.search).get(ROM_PARAM)
}

function urlForRom(name: string): string {
  return `?${new URLSearchParams({ [ROM_PARAM]: name })}`
}

type SidePanelTab = 'analysis' | 'history' | 'review' | 'stats'

type PendingRestart = { kind: 'rom'; name: string } | { kind: 'core'; core: DsCore }

interface SaveStatesSession {
  thumbnail: Blob | null
  wasRunning: boolean
}

function isDialogOpen(): boolean {
  return document.querySelector('dialog[open]') !== null
}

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
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [pendingRestart, setPendingRestart] = useState<PendingRestart | null>(null)
  const [saveStates, setSaveStates] = useState<SaveStatesSession | null>(null)
  const library = useGameLibrary()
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

  const loadLibrary = useEffectEvent(() => library.load())

  const startInitialRom = useEffectEvent((available: string[]) => {
    const requested = romFromUrl()
    const rom = requested ?? loadLastRom()
    if (rom && available.includes(rom)) void start(rom)
    else if (requested) setStatus(`${requested} ya no está en la carpeta de ROMs`)
  })

  useEffect(() => {
    void loadLibrary().then((folder) => startInitialRom(folder.roms.map((rom) => rom.name)))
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
      if (!rom) return setStatus(`No se encontró ${name} en la carpeta de ROMs`)
      setEmulator(await startDsEmulator(`#${PLAYER_ID}`, rom, core))
      setCurrentRom(name)
      library.markPlayed(name)
      setStatus(`Jugando: ${name}`)
      history.replaceState(null, '', urlForRom(name))
    } catch (e) {
      setStatus(`No se pudo arrancar el emulador: ${errorMessage(e)}`)
    } finally {
      setStarting(false)
    }
  }

  function selectRom(name: string) {
    setLibraryOpen(false)
    if (name === currentRom) return
    if (emulator) setPendingRestart({ kind: 'rom', name })
    else void start(name)
  }

  async function addRom(rom: File) {
    try {
      await library.upload(rom)
      selectRom(rom.name)
    } catch (e) {
      setStatus(errorMessage(e))
    }
  }

  function changeCore(newCore: DsCore) {
    if (newCore === core) return
    if (emulator) {
      setSettingsOpen(false)
      setPendingRestart({ kind: 'core', core: newCore })
    } else {
      storePreferredCore(newCore)
      setCore(newCore)
    }
  }

  function restart(pending: PendingRestart) {
    emulator?.gameManager.saveSaveFiles()
    if (pending.kind === 'core') {
      storePreferredCore(pending.core)
      location.reload()
    } else {
      library.markPlayed(pending.name)
      location.search = urlForRom(pending.name)
    }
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

  async function openSaveStates() {
    if (!emulator) return
    const wasRunning = !paused
    if (!wasRunning) emulator.play()
    const thumbnail = await captureFrameAsPng(emulator).catch(() => null)
    pause()
    setSaveStates({ thumbnail, wasRunning })
  }

  function closeSaveStates() {
    if (saveStates?.wasRunning) resume()
    setSaveStates(null)
  }

  function loadState(state: Uint8Array, name: string) {
    emulator?.gameManager.loadState(state)
    resume()
    setStatus(`Cargado: ${name}`)
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isPlainKeyPress(event, ANALYZE_KEY) || isDialogOpen()) return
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
      {libraryOpen && (
        <LibraryDialog
          folder={library.folder}
          error={library.error}
          currentRom={currentRom}
          playedAt={library.playedAt}
          slotCounts={library.slotCounts}
          onSelect={selectRom}
          onUpload={(rom) => void addRom(rom)}
          onClose={() => setLibraryOpen(false)}
        />
      )}
      {pendingRestart && (
        <ConfirmDialog
          title={pendingRestart.kind === 'rom' ? '¿Cambiar de juego?' : '¿Cambiar de núcleo?'}
          confirmLabel={pendingRestart.kind === 'rom' ? 'Cambiar de juego' : 'Cambiar y reiniciar'}
          onConfirm={() => restart(pendingRestart)}
          onCancel={() => setPendingRestart(null)}
        >
          <p>
            {pendingRestart.kind === 'rom'
              ? `Vas a salir de ${currentRom} para abrir ${pendingRestart.name}.`
              : `El emulador se reiniciará con ${pendingRestart.core}.`}
          </p>
          <p>
            Lo que hayas avanzado desde tu último guardado se perderá. Las partidas guardadas dentro del juego se
            conservan; si quieres poder volver a este momento exacto, cancela y crea antes un estado.
          </p>
        </ConfirmDialog>
      )}
      {saveStates && currentRom && emulator && (
        <SaveStatesDialog
          rom={currentRom}
          thumbnail={saveStates.thumbnail}
          captureState={() => emulator.gameManager.getState()}
          onLoadState={loadState}
          onSlotsChanged={() => void library.refreshSlotCounts()}
          onClose={closeSaveStates}
        />
      )}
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
          {!emulator &&
            (starting ? (
              <div className="overlay">Arrancando…</div>
            ) : (
              <div className="overlay library-overlay">
                <RomLibrary
                  folder={library.folder}
                  error={library.error}
                  currentRom={currentRom}
                  playedAt={library.playedAt}
                  slotCounts={library.slotCounts}
                  onSelect={selectRom}
                  onUpload={(rom) => void addRom(rom)}
                />
              </div>
            ))}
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
        <button onClick={() => setLibraryOpen(true)} disabled={starting}>
          Cambiar juego
        </button>
        <button onClick={() => void analyzeScreen()} disabled={!emulator || analysis.kind === 'loading'}>
          Analizar (T)
        </button>
        <button onClick={paused ? resume : pause} disabled={!emulator}>
          {paused ? 'Reanudar' : 'Pausa'}
        </button>
        <button onClick={() => void openSaveStates()} disabled={!emulator}>
          Estados guardados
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
