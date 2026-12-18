import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from 'react'
import { AnalysisPanel, type AnalysisState } from './analysis/AnalysisPanel'
import { AppearanceDialog } from './appearance/AppearanceDialog'
import { useAppearance } from './appearance/useAppearance'
import { requestScreenAnalysis } from './analysis/api'
import { ControlsDialog } from './controls/ControlsDialog'
import { hotkeyCode, hotkeyName } from './controls/jappiHotkeys'
import { readPixels, showsSameScreen } from './analysis/frameComparison'
import type { AnalyzeResponse } from './analysis/types'
import {
  DS_SCREEN_HEIGHT,
  DS_SCREEN_WIDTH,
  captureFrameAsPng,
  closeEmulatorSettings,
  disableSpeedControls,
  setFastForwardMode,
  measureFramesPerSecond,
  startDsEmulator,
  type DsCore,
  type DsEmulator,
} from './emulator/ds'
import { EmulatorToolbar } from './emulator/EmulatorToolbar'
import { SpeedToolbar } from './emulator/SpeedToolbar'
import { FastForwardBadge } from './emulator/FastForwardBadge'
import { FpsCounter } from './emulator/FpsCounter'
import { FullscreenHints } from './emulator/FullscreenHints'
import { ANALYZE_KEY, isPlainKeyCodePress, isPlainKeyPress } from './emulator/keyboard'
import { useFastForward } from './emulator/useFastForward'
import { useFullscreen } from './emulator/useFullscreen'
import { HistoryPanel } from './history/HistoryPanel'
import { ConfirmDialog } from './library/ConfirmDialog'
import { LibraryDialog } from './library/LibraryDialog'
import { RomLibrary } from './library/RomLibrary'
import { SaveStatesDialog } from './library/SaveStatesDialog'
import { romDisplayName } from './library/romNames'
import { useGameLibrary } from './library/useGameLibrary'
import { usePlaytimeTracker } from './library/usePlaytimeTracker'
import { useInGameSaveBackup } from './library/useInGameSaveBackup'
import type { HistoryEntry } from './history/types'
import { useHistory } from './history/useHistory'
import { seenScreen } from './kanji/screens'
import { StatsPanel } from './kanji/StatsPanel'
import { useKanjiProgress } from './kanji/useKanjiProgress'
import { useLearnedKanji } from './kanji/useLearnedKanji'
import { useWanikaniAutoSync } from './kanji/useWanikaniAutoSync'
import { WanikaniSyncToast } from './kanji/WanikaniSyncToast'
import {
  forgetWanikaniSyncedAt,
  loadEmulatorSound,
  loadFastForwardMode,
  loadLastRom,
  loadPracticeMode,
  loadPreferredCore,
  loadFpsDisplay,
  loadSmartFurigana,
  loadSpeedControls,
  loadTutorialSeen,
  storePracticeMode,
  storePreferredCore,
  storeFpsDisplay,
  storeSmartFurigana,
  storeSpeedControls,
  storeTutorialSeen,
  type FpsDisplay,
} from './settings/localSettings'
import { ApiKeyNotice } from './settings/ApiKeyNotice'
import { fetchServerSettings } from './settings/serverSettings'
import type { ProgressReset } from './settings/DangerZone'
import { SettingsDialog } from './settings/SettingsDialog'
import { recordSpending } from './spending/spendingStore'
import { loadRom } from './storage/romLibrary'
import { loadSaveSlots } from './storage/saveStates'
import { syncInGameSave } from './storage/saveSync'
import { ReviewPanel } from './study/ReviewPanel'
import type { StudyActions } from './study/StudyButtons'
import { useVoiceAvailability } from './study/useVoiceAvailability'
import { errorText } from './i18n/errors'
import { useI18n } from './i18n/useI18n'
import { VoiceNotice } from './study/VoiceNotice'
import { useDeck } from './study/useDeck'
import { sampleAnalysis, sampleDeck, sampleStudyActions } from './tutorial/sample'
import { TUTORIAL_STEPS, type TutorialStep } from './tutorial/steps'
import { TutorialTour } from './tutorial/TutorialTour'
import { TutorialWelcome } from './tutorial/TutorialWelcome'
import { FloatingWindow } from './ui/FloatingWindow'
import { ModalDialog } from './ui/ModalDialog'
import logo from './assets/logo.png'
import './App.css'

const PLAYER_ID = 'ds-player'
const ANALYSIS_UPSCALE = 3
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

type TutorialPhase = 'welcome' | 'tour' | null

const WORKSPACE_STYLE = { '--ds-ratio': DS_SCREEN_WIDTH / (DS_SCREEN_HEIGHT * 2) } as CSSProperties

function tone(variable: string): CSSProperties {
  return { '--tone': `var(${variable})` } as CSSProperties
}

const SIDE_PANEL_TABS: Exclude<SidePanelTab, 'history'>[] = ['analysis', 'review']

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

export default function App() {
  const { t, language } = useI18n()
  const [core, setCore] = useState<DsCore>(loadPreferredCore)
  const [emulator, setEmulator] = useState<DsEmulator | null>(null)
  const [currentRom, setCurrentRom] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [paused, setPaused] = useState(false)
  const [floatingAnalysis, setFloatingAnalysis] = useState(false)
  const fullscreen = useFullscreen<HTMLDivElement>()
  const fastForward = useFastForward()
  const [fps, setFps] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const [analysis, setAnalysis] = useState<AnalysisState>({ kind: 'idle' })
  const [practiceMode, setPracticeMode] = useState(loadPracticeMode)
  const [speedControls, setSpeedControls] = useState(loadSpeedControls)
  const [smartFurigana, setSmartFurigana] = useState(loadSmartFurigana)
  const [fpsDisplay, setFpsDisplay] = useState(loadFpsDisplay)
  const lastAnalyzedScreen = useRef<AnalyzedScreen | null>(null)
  const [sidePanelTab, setSidePanelTab] = useState<SidePanelTab>('analysis')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [focusApiKey, setFocusApiKey] = useState(false)
  const [apiKeyNotice, setApiKeyNotice] = useState(false)
  const [statsOpen, setStatsOpen] = useState(false)
  const [controlsOpen, setControlsOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [pendingRestart, setPendingRestart] = useState<PendingRestart | null>(null)
  const [saveStates, setSaveStates] = useState<SaveStatesSession | null>(null)
  const [tutorial, setTutorial] = useState<TutorialPhase>(() => (loadTutorialSeen() ? null : 'welcome'))
  const [tourStep, setTourStep] = useState<TutorialStep>(TUTORIAL_STEPS[0])
  const library = useGameLibrary()
  usePlaytimeTracker(currentRom, emulator !== null && !paused, library.addPlaytime)
  useInGameSaveBackup(emulator ? currentRom : null, core)
  const appearance = useAppearance()
  const deck = useDeck()
  const analysisHistory = useHistory()
  const kanjiProgress = useKanjiProgress()
  const wanikaniAutoSync = useWanikaniAutoSync(kanjiProgress)
  const learnedKanji = useLearnedKanji(kanjiProgress.progress, deck.cards, smartFurigana)
  const voice = useVoiceAvailability()
  const canSpeak = voice === 'available'
  const study: StudyActions = {
    savedIds: deck.savedIds,
    canSpeak,
    saveCard: (card) => void deck.addCard(card),
    knownKanji: kanjiProgress.knownKanji,
    learnedKanji,
    smartFurigana,
    setKanjiKnown: (character, known) => void kanjiProgress.setKnown(character, known),
  }
  const tourSample = tutorial === 'tour' && (tourStep === 'analysis' || tourStep === 'review') ? tourStep : null
  const shownTab: SidePanelTab = tourSample ?? sidePanelTab
  const shownAnalysis: AnalysisState =
    tourSample === 'analysis'
      ? { kind: 'done', id: 'tutorial-sample', response: sampleAnalysis(t.tutorial.sample), origin: null }
      : analysis
  const shownDeck = tourSample === 'review' ? sampleDeck(t.tutorial.sample) : deck
  const shownStudy = tourSample ? sampleStudyActions(canSpeak) : study

  const loadLibrary = useEffectEvent(() => library.load())

  const startInitialRom = useEffectEvent((available: string[]) => {
    const requested = romFromUrl()
    const rom = requested ?? loadLastRom()
    if (rom && available.includes(rom)) void start(rom, requested ? slotFromUrl() : undefined)
    else if (requested) setStatus(t.app.status.romMissing(requested))
  })

  useEffect(() => {
    void loadLibrary().then((folder) => startInitialRom(folder.roms.map((rom) => rom.name)))
  }, [])

  useEffect(() => {
    let retry: ReturnType<typeof setTimeout> | undefined
    function checkApiKey() {
      fetchServerSettings()
        .then((settings) => setApiKeyNotice(!settings.apiKey))
        .catch(() => {
          retry = setTimeout(checkApiKey, SERVER_RETRY_MS)
        })
    }
    checkApiKey()
    return () => clearTimeout(retry)
  }, [])

  useEffect(() => {
    if (!emulator) return
    return measureFramesPerSecond(emulator, setFps)
  }, [emulator])

  async function loadSlot(started: DsEmulator, name: string, slot: number) {
    const saved = (await loadSaveSlots(name))[slot - 1]
    if (!saved) return setStatus(t.app.status.emptySlot(slot, name))
    loadState(started, saved.state, saved.name)
  }

  async function start(name: string, slot?: number) {
    setStarting(true)
    try {
      const rom = await loadRom(name)
      if (!rom) return setStatus(t.app.status.romNotFound(name))
      await syncInGameSave(name, core).catch(() => undefined)
      const started = await startDsEmulator(`#${PLAYER_ID}`, rom, core, loadEmulatorSound())
      setFastForwardMode(loadFastForwardMode())
      if (!speedControls) disableSpeedControls(started)
      setEmulator(started)
      setCurrentRom(name)
      library.markPlayed(name)
      setStatus(t.app.status.playing(name))
      history.replaceState(null, '', urlForRom(name))
      if (slot) await loadSlot(started, name, slot)
    } catch (e) {
      setStatus(t.app.status.emulatorFailed(errorText(e)))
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
    setFloatingAnalysis(false)
  }

  function togglePause() {
    if (paused) resume()
    else pause()
  }

  function toggleFullscreen() {
    if (!emulator) return
    closeEmulatorSettings(emulator)
    fullscreen.toggle()
  }

  function changePracticeMode(enabled: boolean) {
    storePracticeMode(enabled)
    setPracticeMode(enabled)
  }

  function changeSmartFurigana(enabled: boolean) {
    storeSmartFurigana(enabled)
    setSmartFurigana(enabled)
  }

  function changeFpsDisplay(display: FpsDisplay) {
    storeFpsDisplay(display)
    setFpsDisplay(display)
  }

  function changeSpeedControls(enabled: boolean) {
    storeSpeedControls(enabled)
    setSpeedControls(enabled)
    if (!enabled && emulator) disableSpeedControls(emulator)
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
    setFloatingAnalysis(true)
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
      void recordSpending(id, response, currentRom)
      lastAnalyzedScreen.current = { id, pixels, response }
      void kanjiProgress.recordScreens([seenScreen(id, response)])
      showAnalyzedScreen(lastAnalyzedScreen.current)
    } catch (e) {
      setAnalysis({ kind: 'error', message: errorText(e) })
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
    setStatus(t.app.status.loadedState(name))
  }

  function startTutorial() {
    setControlsOpen(false)
    setTourStep(TUTORIAL_STEPS[0])
    setTutorial('tour')
  }

  function closeTutorial() {
    storeTutorialSeen()
    setTutorial(null)
  }

  const showFullscreenFps = fullscreen.active && fpsDisplay.show && !fpsDisplay.hideInFullscreen
  const pauseKey = hotkeyName(emulator, 'pause')
  const saveStatesKey = hotkeyName(emulator, 'saveStates')

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (saveStates && emulator && isPlainKeyCodePress(event, hotkeyCode(emulator, 'saveStates'))) {
      closeSaveStates()
      return
    }
    if (isDialogOpen() || tutorial) return
    if (emulator && isPlainKeyCodePress(event, hotkeyCode(emulator, 'fullscreen'))) {
      toggleFullscreen()
      return
    }
    if (emulator && isPlainKeyCodePress(event, hotkeyCode(emulator, 'pause'))) {
      togglePause()
      return
    }
    if (emulator && isPlainKeyCodePress(event, hotkeyCode(emulator, 'saveStates'))) {
      void openSaveStates()
      return
    }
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
      <header className="topbar box">
        <h1 className="brand">
          <img className="brand-logo" src={logo} alt="Jappi" />
          <span className="brand-kana" lang="ja">
            ジャッピ
          </span>
        </h1>
        <div className="now-playing">
          <strong>{currentRom ? romDisplayName(currentRom, library.nicknames) : t.app.noGameRunning}</strong>
          <span className="status">{status}</span>
        </div>
        {emulator && fpsDisplay.show && <FpsCounter fps={fps} />}
        <button
          className="button mode-toggle"
          title={appearance.appearance.mode === 'dark' ? t.app.switchToLight : t.app.switchToDark}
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
          title={pendingRestart.kind === 'rom' ? t.app.restart.romTitle : t.app.restart.coreTitle}
          confirmLabel={pendingRestart.kind === 'rom' ? t.app.restart.romConfirm : t.app.restart.coreConfirm}
          onConfirm={() => restart(pendingRestart)}
          onCancel={() => setPendingRestart(null)}
        >
          <p>
            {pendingRestart.kind === 'rom'
              ? t.app.restart.romBody(
                  currentRom ? romDisplayName(currentRom, library.nicknames) : '',
                  romDisplayName(pendingRestart.name, library.nicknames),
                )
              : t.app.restart.coreBody(pendingRestart.core)}
          </p>
          <p>{t.app.restart.unsavedWarning}</p>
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
        <ModalDialog title={t.app.menu.stats} className="stats-dialog" onClose={() => setStatsOpen(false)}>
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
        <ControlsDialog
          emulator={emulator}
          speedControls={speedControls}
          onStartTutorial={startTutorial}
          onClose={() => setControlsOpen(false)}
        />
      )}
      {tutorial === 'welcome' && <TutorialWelcome onStart={startTutorial} onSkip={closeTutorial} />}
      {tutorial === 'tour' && <TutorialTour step={tourStep} onStepChange={setTourStep} onExit={closeTutorial} />}
      {appearanceOpen && <AppearanceDialog controls={appearance} onClose={() => setAppearanceOpen(false)} />}
      {wanikaniAutoSync.result && (
        <WanikaniSyncToast result={wanikaniAutoSync.result} onClose={wanikaniAutoSync.dismiss} />
      )}
      {apiKeyNotice && tutorial === null && !settingsOpen && (
        <ApiKeyNotice
          onOpenSettings={() => {
            setApiKeyNotice(false)
            setFocusApiKey(true)
            setSettingsOpen(true)
          }}
          onDismiss={() => setApiKeyNotice(false)}
        />
      )}
      {settingsOpen && (
        <SettingsDialog
          core={core}
          emulator={emulator}
          focusApiKey={focusApiKey}
          speedControls={speedControls}
          onSpeedControlsChange={changeSpeedControls}
          smartFurigana={smartFurigana}
          onSmartFuriganaChange={changeSmartFurigana}
          fpsDisplay={fpsDisplay}
          onFpsDisplayChange={changeFpsDisplay}
          voiceAvailable={canSpeak}
          onCoreChange={changeCore}
          onResetProgress={resetProgress}
          onClose={() => {
            setSettingsOpen(false)
            setFocusApiKey(false)
          }}
        />
      )}

      <div className="workspace" style={WORKSPACE_STYLE}>
        <div className="side-column">
          <nav className="game-menu box" aria-label={t.app.menu.gameMenu}>
            <button
              className="battle-button big"
              data-tutorial="analyze"
              style={tone('--tone-red')}
              onClick={() => void analyzeScreen()}
              disabled={!emulator || analysis.kind === 'loading'}
            >
              {t.app.menu.analyze}
              <kbd>T</kbd>
            </button>
            <div className="battle-row">
              <button
                className="battle-button"
                style={tone('--tone-blue')}
                onClick={togglePause}
                disabled={!emulator}
              >
                <span className="stable-label">
                  <span aria-hidden={paused}>{t.app.menu.pause}</span>
                  <span aria-hidden={!paused}>{t.app.menu.resume}</span>
                </span>
                {pauseKey && <kbd>{pauseKey}</kbd>}
              </button>
              <button
                className="battle-button"
                data-tutorial="saveStates"
                style={tone('--tone-green')}
                onClick={() => void openSaveStates()}
                disabled={!emulator}
              >
                {t.app.menu.saveStates}
                {saveStatesKey && <kbd>{saveStatesKey}</kbd>}
              </button>
            </div>
          </nav>
          <nav className="secondary-menu" aria-label={t.app.menu.moreOptions}>
            <button data-tutorial="library" onClick={() => setLibraryOpen(true)} disabled={starting}>
              <span aria-hidden="true" style={tone('--tone-yellow')}>
                ▤
              </span>
              {t.app.menu.library}
            </button>
            <button data-tutorial="stats" onClick={() => setStatsOpen(true)}>
              <span aria-hidden="true" style={tone('--tone-green')}>
                ▥
              </span>
              {t.app.menu.stats}
            </button>
            <button data-tutorial="controls" onClick={() => setControlsOpen(true)}>
              <span aria-hidden="true" style={tone('--tone-blue')}>
                ✥
              </span>
              {t.app.menu.controls}
            </button>
            <button onClick={() => setAppearanceOpen(true)}>
              <span aria-hidden="true" style={tone('--tone-red')}>
                ◐
              </span>
              {t.app.menu.appearance}
            </button>
            <button data-tutorial="settings" onClick={() => setSettingsOpen(true)}>
              <span aria-hidden="true">⚙</span>
              {t.app.menu.settings}
            </button>
          </nav>
        </div>

        <section className="stage">
          <div className="console-frame">
            <EmulatorToolbar
              emulator={emulator}
              fullscreenKey={emulator && hotkeyName(emulator, 'fullscreen')}
              onToggleFullscreen={toggleFullscreen}
            />
            {speedControls && <SpeedToolbar emulator={emulator} />}
            <div className="ds-console">
              <div className="emulator" ref={fullscreen.ref}>
                <div id={PLAYER_ID} />
                {!emulator &&
                  (starting ? (
                    <div className="overlay">{t.app.starting}</div>
                  ) : (
                    <div className="overlay library-overlay">
                      <RomLibrary library={library} currentRom={currentRom} onPlay={selectRom} />
                    </div>
                  ))}
                {emulator && (fastForward || showFullscreenFps) && (
                  <div className="screen-status">
                    {fastForward && <FastForwardBadge fadeOut={!fullscreen.active} />}
                    {showFullscreenFps && <FpsCounter fps={fps} />}
                  </div>
                )}
                {emulator && paused && <div className="paused-badge box">{t.app.paused}</div>}
                {emulator && fullscreen.active && (
                  <FullscreenHints
                    paused={paused}
                    pauseKey={pauseKey}
                    saveStatesKey={saveStatesKey}
                    exitKey={hotkeyName(emulator, 'fullscreen')}
                  />
                )}
                {fullscreen.active && floatingAnalysis && analysis.kind !== 'idle' && (
                  <FloatingWindow title={t.app.tabs.analysis} closeLabel={t.app.fullscreen.closeAnalysis} onClose={resume}>
                    <div lang={language}>
                      <AnalysisPanel
                        state={analysis}
                        practiceMode={practiceMode}
                        onPracticeModeChange={changePracticeMode}
                        study={study}
                      />
                    </div>
                  </FloatingWindow>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside className="analysis-panel box" lang={language} data-tutorial="side-panel">
          <nav className="panel-tabs">
            {SIDE_PANEL_TABS.map((tab) => (
              <button
                key={tab}
                className={shownTab === tab ? 'active' : undefined}
                onClick={() => setSidePanelTab(tab)}
              >
                {t.app.tabs[tab]}
                {tab === 'review' && <span className="tab-count">{shownDeck.cards.length}</span>}
              </button>
            ))}
          </nav>
          <div className="panel-body">
            {shownTab === 'analysis' && (
              <AnalysisPanel
                state={shownAnalysis}
                practiceMode={practiceMode}
                onPracticeModeChange={changePracticeMode}
                study={shownStudy}
              />
            )}
            {shownTab === 'history' && <HistoryPanel history={analysisHistory} onOpen={openHistoryEntry} />}
            {shownTab === 'review' && <ReviewPanel key={tourSample ?? 'deck'} deck={shownDeck} canSpeak={canSpeak} />}
          </div>
          <footer className="panel-footer">
            <button
              data-tutorial="history"
              className={shownTab === 'history' ? 'button active' : 'button'}
              onClick={() => setSidePanelTab(sidePanelTab === 'history' ? 'analysis' : 'history')}
            >
              <span aria-hidden="true">↺</span> {t.app.tabs.history(analysisHistory.entries.length)}
            </button>
          </footer>
        </aside>
      </div>
    </main>
  )
}
