import { useEffect, useEffectEvent, useState } from 'react'
import { AnalysisPanel, type AnalysisState } from '../analysis/AnalysisPanel'
import { requestScreenAnalysis } from '../analysis/api'
import {
  DS_CORES,
  DS_SCREEN_HEIGHT,
  DS_SCREEN_WIDTH,
  captureFrameAsPng,
  measureFramesPerSecond,
  startDsEmulator,
  type DsCore,
  type DsEmulator,
} from '../emulator/ds'
import './SpikeApp.css'

const PLAYER_ID = 'ds-player'
const DISPLAY_SCALE = 2
const ANALYSIS_UPSCALE = 3
const ANALYZE_KEY = 't'

function coreFromUrl(): DsCore {
  const requested = new URLSearchParams(location.search).get('core')
  return DS_CORES.find((core) => core === requested) ?? 'melonds'
}

function switchCore(core: DsCore) {
  location.search = `?core=${core}`
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

interface CaptureInfo {
  url: string
  width: number
  height: number
}

export default function SpikeApp() {
  const core = coreFromUrl()
  const [emulator, setEmulator] = useState<DsEmulator | null>(null)
  const [loading, setLoading] = useState(false)
  const [fps, setFps] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [capture, setCapture] = useState<CaptureInfo | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisState>({ kind: 'idle' })

  useEffect(() => {
    if (!emulator) return
    return measureFramesPerSecond(emulator, setFps)
  }, [emulator])

  async function onRomSelected(rom: File | undefined) {
    if (!rom || loading || emulator) return
    setLoading(true)
    try {
      setEmulator(await startDsEmulator(`#${PLAYER_ID}`, rom, core))
    } catch (e) {
      setAnalysis({ kind: 'error', message: errorMessage(e) })
    } finally {
      setLoading(false)
    }
  }

  function resume() {
    emulator?.play()
    setPaused(false)
  }

  async function showCapture(frame: Blob) {
    const bitmap = await createImageBitmap(frame)
    if (capture) URL.revokeObjectURL(capture.url)
    setCapture({ url: URL.createObjectURL(frame), width: bitmap.width, height: bitmap.height })
    bitmap.close()
  }

  async function analyzeScreen() {
    if (!emulator || analysis.kind === 'loading') return
    setAnalysis({ kind: 'loading' })
    try {
      const frame = await captureFrameAsPng(emulator)
      emulator.pause()
      setPaused(true)
      await showCapture(frame)
      setAnalysis({ kind: 'done', response: await requestScreenAnalysis(frame, ANALYSIS_UPSCALE) })
    } catch (e) {
      setAnalysis({ kind: 'error', message: errorMessage(e) })
    }
  }

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key.toLowerCase() !== ANALYZE_KEY || event.repeat || event.ctrlKey || event.altKey) return
    if (paused) resume()
    else void analyzeScreen()
  })

  useEffect(() => {
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <main className="spike">
      <header>
        <h1>Prueba de viabilidad DS</h1>
        <label>
          Núcleo{' '}
          <select value={core} onChange={(e) => switchCore(e.target.value as DsCore)}>
            {DS_CORES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="button">
          {loading ? 'Cargando…' : 'Cargar ROM'}
          <input
            type="file"
            accept=".nds,.zip,.7z"
            hidden
            disabled={loading || emulator !== null}
            onChange={(e) => void onRomSelected(e.target.files?.[0])}
          />
        </label>
        <span className={fps !== null && fps < 58 ? 'fps slow' : 'fps'}>
          {fps === null ? 'FPS: –' : `FPS: ${fps}`}
        </span>
        <span className="muted">Aislado: {crossOriginIsolated ? 'sí (hilos activos)' : 'no'}</span>
      </header>

      <div className="spike-workspace">
        <div
          className="ds-frame"
          style={{ width: DS_SCREEN_WIDTH * DISPLAY_SCALE, height: DS_SCREEN_HEIGHT * 2 * DISPLAY_SCALE }}
        >
          <div id={PLAYER_ID} />
        </div>
        <div className="spike-side">
          <p className="muted">
            Pulsa <kbd>T</kbd> para capturar y analizar; otra vez <kbd>T</kbd> para seguir.
            {paused && ' (en pausa)'}
          </p>
          <AnalysisPanel state={analysis} />
          {capture && (
            <figure>
              <img src={capture.url} alt="Última captura" />
              <figcaption className="muted">
                Captura: {capture.width}×{capture.height}
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </main>
  )
}
