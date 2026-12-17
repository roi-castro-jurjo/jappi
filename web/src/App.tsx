import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react'
import { AnalysisPanel, type AnalysisState } from './analysis/AnalysisPanel'
import { AppearanceDialog } from './appearance/AppearanceDialog'
import { useAppearance } from './appearance/useAppearance'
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
import { romTitle } from './library/romNames'
import { useGameLibrary } from './library/useGameLibrary'
import type { HistoryEntry } from './history/types'
import { useHistory } from './history/useHistory'
import { seenScreen } from './kanji/screens'
import { StatsPanel } from './kanji/StatsPanel'
import { useKanjiProgress } from './kanji/useKanjiProgress'
import {
  forgetWanikaniSyncedAt,
  loadLastRom,
  loadPracticeMode,
  loadPreferredCore,
  storePracticeMode,
  storePreferredCore,
} from './settings/localSettings'
import { fetchServerSettings } from './settings/serverSettings'
import type { ProgressReset } from './settings/DangerZone'
import { SettingsDialog } from './settings/SettingsDialog'
import { loadRom } from './storage/romLibrary'
import { loadSaveSlots } from './storage/saveStates'
import { ReviewPanel } from './study/ReviewPanel'
import type { StudyActions } from './study/StudyButtons'
import { useVoiceAvailability } from './study/useVoiceAvailability'
import { VoiceNotice } from './study/VoiceNotice'
import { useDeck } from './study/useDeck'
import { ModalDialog } from './ui/ModalDialog'
import './App.css'

const PLAYER_ID = 'ds-player'
const ANALYSIS_UPSCALE = 3
const ANALYZE_KEY = 't'
const ROM_PARAM = 'rom'
const SLOT_PARAM = 'slot'
const SERVER_RETRY_MS = 2_000

function romFromUrl(): string | null {
  return new URLSearchParams(location.search).get(ROM_PARAM)
}

function slotFromUrl(): number | undefined {
  const slot = Number(new URLSearchParams(location.search).get(SLOT_PARAM))
  return slot > 0 ? slot : undefined
}

function urlForRom(name: string, slot?: number): string {
  const params = new URLSearchParams({ [ROM_PARAM]: name })
  if (slot) params.set(SLOT_PARAM, String(slot))
  return `?${params}`
}

type SidePanelTab = 'analysis' | 'history' | 'review'

const WORKSPACE_STYLE = { '--ds-ratio': DS_SCREEN_WIDTH / (DS_SCREEN_HEIGHT * 2) } as CSSProperties

function tone(variable: string): CSSProperties {
  return { '--tone': `var(${variable})` } as CSSProperties
}

const SIDE_PANEL_TABS: { tab: SidePanelTab; label: string }[] = [
  { tab: 'analysis', label: 'Análisis' },
  { tab: 'review', label: 'Repaso' },
]

type PendingRestart = { kind: 'rom'; name: string; slot?: number } | { kind: 'core'; core: DsCore }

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
  const [statsOpen, setStatsOpen] = useState(false)
  const [controlsOpen, setControlsOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [pendingRestart, setPendingRestart] = useState<PendingRestart | null>(null)
  const [saveStates, setSaveStates] = useState<SaveStatesSession | null>(null)
  const library = useGameLibrary()
  const appearance = useAppearance()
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
    if (rom && available.includes(rom)) void start(rom, requested ? slotFromUrl() : undefined)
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

  async function loadSlot(started: DsEmulator, name: string, slot: number) {
    const saved = (await loadSaveSlots(name))[slot - 1]
    if (!saved) return setStatus(`La ranura ${slot} de ${name} está vacía`)
    loadState(started, saved.state, saved.name)
  }

  async function start(name: string, slot?: number) {
    setStarting(true)
    try {
      const rom = await loadRom(name)
      if (!rom) return setStatus(`No se encontró ${name} en la carpeta de ROMs`)
      const started = await startDsEmulator(`#${PLAYER_ID}`, rom, core)
      setEmulator(started)
      setCurrentRom(name)
      library.markPlayed(name)
      setStatus(`Jugando: ${name}`)
      history.replaceState(null, '', urlForRom(name))
      if (slot) await loadSlot(started, name, slot)
    } catch (e) {
      setStatus(`No se pudo arrancar el emulador: ${errorMessage(e)}`)
    } finally {
      setStarting(false)
    }
  }

  function selectRom(name: string, slot?: number) {
    setLibraryOpen(false)
    if (emulator && name === currentRom) {
      if (slot) void loadSlot(emulator, name, slot)
      return
    }
    if (emulator) setPendingRestart({ kind: 'rom', name, slot })
    else void start(name, slot)
  }

  async function resetProgress({ kanji, deck: cards, history }: ProgressReset) {
    if (kanji) {
      await kanjiProgress.reset()
      forgetWanikaniSyncedAt()
    }
    if (cards) await deck.clear()
    if (history) {
      await analysisHistory.clear()
      lastAnalyzedScreen.current = null
      setAnalysis({ kind: 'idle' })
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
      location.search = urlForRom(pending.name, pending.slot)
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
    setStatsOpen(false)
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

  function loadState(target: DsEmulator, state: Uint8Array, name: string) {
    target.gameManager.loadState(state)
    target.play()
    setPaused(false)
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
      <header className="topbar box">
        <h1 className="brand">
          Jappi <span lang="ja">ジャッピ</span>
        </h1>
        <div className="now-playing">
          <strong>{currentRom ? romTitle(currentRom) : 'Ningún juego en marcha'}</strong>
          <span className="status">{status}</span>
        </div>
        {emulator && (
          <span className={fps !== null && fps < 58 ? 'lcd slow' : 'lcd'} title="Fotogramas por segundo">
            {fps ?? '--'}
            <small>FPS</small>
          </span>
        )}
        <button
          className="button mode-toggle"
          title={appearance.appearance.mode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          onClick={appearance.toggleMode}
        >
          {appearance.appearance.mode === 'dark' ? '☀' : '☾'}
        </button>
      </header>
      {libraryOpen && (
        <LibraryDialog
          library={library}
          currentRom={currentRom}
          onPlay={selectRom}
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
          onLoadState={(state, name) => loadState(emulator, state, name)}
          onSlotsChanged={() => void library.refreshSlotCounts()}
          onClose={closeSaveStates}
        />
      )}
      {statsOpen && (
        <ModalDialog title="Estadísticas" className="stats-dialog" onClose={() => setStatsOpen(false)}>
          <div className="stats-layout">
            <StatsPanel
              tracker={kanjiProgress}
              deck={deck}
              history={analysisHistory}
              onOpenScreen={openHistoryEntry}
              onOpenSettings={() => {
                setStatsOpen(false)
                setSettingsOpen(true)
              }}
            />
          </div>
        </ModalDialog>
      )}
      {controlsOpen && (
        <ModalDialog title="Controles" className="controls-dialog" onClose={() => setControlsOpen(false)}>
          <dl className="controls-list">
            <dt>
              <kbd>T</kbd>
            </dt>
            <dd>Analiza la pantalla; púlsala otra vez para seguir jugando</dd>
            <dt>Ratón</dt>
            <dd>Sobre la pantalla inferior actúa como el lápiz táctil</dd>
            <dt>Mando y teclado</dt>
            <dd>Se configuran desde el icono de mando de la barra del emulador</dd>
          </dl>
        </ModalDialog>
      )}
      {appearanceOpen && <AppearanceDialog controls={appearance} onClose={() => setAppearanceOpen(false)} />}
      {settingsOpen && (
        <SettingsDialog
          core={core}
          voiceAvailable={canSpeak}
          onCoreChange={changeCore}
          onResetProgress={resetProgress}
          onClose={() => setSettingsOpen(false)}
        />
      )}

      <div className="workspace" style={WORKSPACE_STYLE}>
        <div className="side-column">
          <nav className="game-menu box" aria-label="Menú del juego">
            <button
              className="battle-button big"
              style={tone('--tone-red')}
              onClick={() => void analyzeScreen()}
              disabled={!emulator || analysis.kind === 'loading'}
            >
              Analizar <kbd>T</kbd>
            </button>
            <div className="battle-row">
              <button
                className="battle-button"
                style={tone('--tone-blue')}
                onClick={paused ? resume : pause}
                disabled={!emulator}
              >
                {paused ? 'Seguir' : 'Pausa'}
              </button>
              <button
                className="battle-button"
                style={tone('--tone-green')}
                onClick={() => void openSaveStates()}
                disabled={!emulator}
              >
                Estados
              </button>
            </div>
          </nav>
          <nav className="secondary-menu" aria-label="Más opciones">
            <button onClick={() => setLibraryOpen(true)} disabled={starting}>
              <span aria-hidden="true" style={tone('--tone-yellow')}>
                ▤
              </span>
              Biblioteca
            </button>
            <button onClick={() => setStatsOpen(true)}>
              <span aria-hidden="true" style={tone('--tone-green')}>
                ▥
              </span>
              Estadísticas
            </button>
            <button onClick={() => setControlsOpen(true)}>
              <span aria-hidden="true" style={tone('--tone-blue')}>
                ✥
              </span>
              Controles
            </button>
            <button onClick={() => setAppearanceOpen(true)}>
              <span aria-hidden="true" style={tone('--tone-red')}>
                ◐
              </span>
              Personalizar
            </button>
            <button onClick={() => setSettingsOpen(true)}>
              <span aria-hidden="true">⚙</span>
              Ajustes
            </button>
          </nav>
        </div>

        <section className="stage">
          <div className="ds-console">
            <div className="emulator">
              <div id={PLAYER_ID} />
              {!emulator &&
                (starting ? (
                  <div className="overlay">Arrancando…</div>
                ) : (
                  <div className="overlay library-overlay">
                    <RomLibrary library={library} currentRom={currentRom} onPlay={selectRom} />
                  </div>
                ))}
              {emulator && paused && <div className="paused-badge box">Pausa</div>}
            </div>
          </div>
        </section>

        <aside className="analysis-panel box" lang="es">
          <nav className="panel-tabs">
            {SIDE_PANEL_TABS.map(({ tab, label }) => (
              <button
                key={tab}
                className={sidePanelTab === tab ? 'active' : undefined}
                onClick={() => setSidePanelTab(tab)}
              >
                {label}
                {tab === 'review' && <span className="tab-count">{deck.cards.length}</span>}
              </button>
            ))}
          </nav>
          <div className="panel-body">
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
          </div>
          <footer className="panel-footer">
            <button
              className={sidePanelTab === 'history' ? 'active' : undefined}
              onClick={() => setSidePanelTab(sidePanelTab === 'history' ? 'analysis' : 'history')}
            >
              <span aria-hidden="true">↺</span> Historial ({analysisHistory.entries.length})
            </button>
          </footer>
        </aside>
      </div>
    </main>
  )
}
