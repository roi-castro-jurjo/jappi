import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { AnalysisPanel, type AnalysisState } from './analysis/AnalysisPanel'
import { requestScreenAnalysis } from './analysis/api'
import {
  CONTROLS_HELP,
  GBA_HEIGHT,
  GBA_WIDTH,
  captureFrameAsPng,
  getEmulator,
  listRomNames,
  romPath,
  uploadRom,
  type Emulator,
} from './emulator/mgba'
import './App.css'

const SCALE = 3
const ANALYSIS_UPSCALE = 4
const STATE_SLOT = 1
const ANALYZE_KEY = 't'

function isAnalyzeShortcut(event: KeyboardEvent): boolean {
  const typingInForm = event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement
  const hasModifier = event.ctrlKey || event.altKey || event.metaKey
  return event.key.toLowerCase() === ANALYZE_KEY && !event.repeat && !hasModifier && !typingInForm
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [emu, setEmu] = useState<Emulator | null>(null)
  const [error, setError] = useState<string | null>(() =>
    crossOriginIsolated ? null : 'La página no está aislada (COOP/COEP); el emulador no puede arrancar.',
  )
  const [roms, setRoms] = useState<string[]>([])
  const [currentRom, setCurrentRom] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState('')
  const [analysis, setAnalysis] = useState<AnalysisState>({ kind: 'idle' })

  useEffect(() => {
    if (!crossOriginIsolated) return
    getEmulator(canvasRef.current!)
      .then((e) => {
        setEmu(e)
        setRoms(listRomNames(e))
      })
      .catch((e: unknown) => setError(`No se pudo iniciar mGBA: ${errorMessage(e)}`))
  }, [])

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!isAnalyzeShortcut(event)) return
    event.preventDefault()
    if (paused) resume()
    else void analyzeScreen()
  })

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function start(name: string) {
    if (!emu) return
    if (!emu.loadGame(romPath(emu, name))) {
      setStatus(`No se pudo cargar ${name}`)
      return
    }
    setCurrentRom(name)
    setPaused(false)
    setStatus(`Jugando: ${name}`)
  }

  async function onRomSelected(file: File | undefined) {
    if (!emu || !file) return
    await uploadRom(emu, file)
    await emu.FSSync()
    setRoms(listRomNames(emu))
    start(file.name)
  }

  function pause() {
    emu?.pauseGame()
    setPaused(true)
  }

  function resume() {
    emu?.resumeGame()
    setPaused(false)
  }

  async function analyzeScreen() {
    if (!emu || !currentRom || analysis.kind === 'loading') return
    pause()
    const frame = captureFrameAsPng(emu)
    if (!frame) return setAnalysis({ kind: 'error', message: 'No se pudo capturar la pantalla' })
    setAnalysis({ kind: 'loading' })
    try {
      setAnalysis({ kind: 'done', response: await requestScreenAnalysis(frame, ANALYSIS_UPSCALE) })
    } catch (e) {
      setAnalysis({ kind: 'error', message: errorMessage(e) })
    }
  }

  async function saveState() {
    if (!emu?.saveState(STATE_SLOT)) return setStatus('No se pudo guardar el estado')
    await emu.FSSync()
    setStatus('Estado guardado')
  }

  function loadState() {
    setStatus(emu?.loadState(STATE_SLOT) ? 'Estado cargado' : 'No hay estado guardado')
  }

  return (
    <main className="app">
      <header>
        <h1>Jappi</h1>
        <span className="status">{error ?? status}</span>
      </header>

      <div className="workspace">
        <section className="emulator">
          <canvas
            ref={canvasRef}
            id="canvas"
            width={GBA_WIDTH}
            height={GBA_HEIGHT}
            style={{ width: GBA_WIDTH * SCALE, height: GBA_HEIGHT * SCALE }}
            onContextMenu={(e) => e.preventDefault()}
          />
          {!currentRom && <div className="overlay">Carga una ROM para empezar</div>}
          {currentRom && paused && <div className="overlay paused-badge">Pausa</div>}
        </section>

        <AnalysisPanel state={analysis} />
      </div>

      <section className="toolbar">
        <label className="button">
          Cargar ROM
          <input
            type="file"
            accept=".gba,.gb,.gbc,.zip,.7z"
            hidden
            disabled={!emu}
            onChange={(e) => void onRomSelected(e.target.files?.[0])}
          />
        </label>
        {roms.length > 0 && (
          <select value={currentRom ?? ''} onChange={(e) => start(e.target.value)} disabled={!emu}>
            <option value="" disabled>
              ROMs guardadas…
            </option>
            {roms.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        )}
        <button onClick={() => void analyzeScreen()} disabled={!currentRom || analysis.kind === 'loading'}>
          Analizar (T)
        </button>
        <button onClick={paused ? resume : pause} disabled={!currentRom}>
          {paused ? 'Reanudar' : 'Pausa'}
        </button>
        <button onClick={() => void saveState()} disabled={!currentRom}>
          Guardar estado
        </button>
        <button onClick={loadState} disabled={!currentRom}>
          Cargar estado
        </button>
      </section>

      <section className="controls">
        {CONTROLS_HELP.map(([key, action]) => (
          <span key={key}>
            <kbd>{key}</kbd> {action}
          </span>
        ))}
        <span>
          <kbd>T</kbd> Analizar / seguir
        </span>
      </section>
    </main>
  )
}
