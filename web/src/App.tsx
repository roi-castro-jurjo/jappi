import { useEffect, useRef, useState } from 'react'
import {
  CONTROLS_HELP,
  GBA_HEIGHT,
  GBA_WIDTH,
  captureFrame,
  getEmulator,
  romPath,
  uploadRom,
  type Emulator,
} from './emulator/mgba'
import './App.css'

const SCALE = 3
const STATE_SLOT = 1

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
  const [capture, setCapture] = useState<string | null>(null)

  useEffect(() => {
    if (!crossOriginIsolated) return
    getEmulator(canvasRef.current!)
      .then((e) => {
        setEmu(e)
        setRoms(e.listRoms().filter((n: string) => n !== '.' && n !== '..'))
      })
      .catch((e: unknown) => setError(`No se pudo iniciar mGBA: ${String(e)}`))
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
    setRoms(emu.listRoms().filter((n: string) => n !== '.' && n !== '..'))
    start(file.name)
  }

  function togglePause() {
    if (!emu || !currentRom) return
    if (paused) emu.resumeGame()
    else emu.pauseGame()
    setPaused(!paused)
  }

  async function saveState() {
    if (!emu?.saveState(STATE_SLOT)) return setStatus('No se pudo guardar el estado')
    await emu.FSSync()
    setStatus('Estado guardado')
  }

  function loadState() {
    setStatus(emu?.loadState(STATE_SLOT) ? 'Estado cargado' : 'No hay estado guardado')
  }

  function testCapture() {
    if (!emu || !currentRom) return
    const blob = captureFrame(emu)
    if (!blob) return setStatus('No se pudo capturar la pantalla')
    if (capture) URL.revokeObjectURL(capture)
    setCapture(URL.createObjectURL(blob))
  }

  return (
    <main className="app">
      <header>
        <h1>Jappi</h1>
        <span className="status">{error ?? status}</span>
      </header>

      <section className="emulator">
        <canvas
          ref={canvasRef}
          id="canvas"
          width={GBA_WIDTH}
          height={GBA_HEIGHT}
          style={{ width: GBA_WIDTH * SCALE, height: GBA_HEIGHT * SCALE }}
          onContextMenu={(e) => e.preventDefault()}
        />
        {!currentRom && <div className="placeholder">Carga una ROM para empezar</div>}
      </section>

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
        <button onClick={togglePause} disabled={!currentRom}>
          {paused ? 'Reanudar' : 'Pausa'}
        </button>
        <button onClick={() => void saveState()} disabled={!currentRom}>
          Guardar estado
        </button>
        <button onClick={loadState} disabled={!currentRom}>
          Cargar estado
        </button>
        <button onClick={testCapture} disabled={!currentRom}>
          Probar captura
        </button>
      </section>

      <section className="controls">
        {CONTROLS_HELP.map(([key, action]) => (
          <span key={key}>
            <kbd>{key}</kbd> {action}
          </span>
        ))}
      </section>

      {capture && (
        <section className="capture">
          <h2>Última captura (240×160)</h2>
          <img src={capture} alt="Captura del juego" />
        </section>
      )}
    </main>
  )
}
