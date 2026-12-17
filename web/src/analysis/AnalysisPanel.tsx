import { KanjiCards } from './KanjiCards'
import { LineCard } from './LineCard'
import type { AnalyzeResponse } from './types'
import './AnalysisPanel.css'

export type AnalysisState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; id: number; response: AnalyzeResponse }

interface AnalysisPanelProps {
  state: AnalysisState
  practiceMode: boolean
  onPracticeModeChange: (enabled: boolean) => void
}

export function AnalysisPanel({ state, practiceMode, onPracticeModeChange }: AnalysisPanelProps) {
  return (
    <aside className="analysis-panel" lang="es">
      <label className="practice-toggle">
        <input type="checkbox" checked={practiceMode} onChange={(e) => onPracticeModeChange(e.target.checked)} />
        Modo práctica (ocultar lecturas y traducción)
      </label>
      {state.kind === 'idle' && <Hint />}
      {state.kind === 'loading' && <p className="muted">Analizando pantalla…</p>}
      {state.kind === 'error' && <p className="error">{state.message}</p>}
      {state.kind === 'done' && <Result key={state.id} response={state.response} practiceMode={practiceMode} />}
    </aside>
  )
}

function Hint() {
  return (
    <p className="muted">
      Pulsa <kbd>T</kbd> cuando haya texto en pantalla para pausar y analizarlo. Pulsa <kbd>T</kbd> otra vez para
      seguir jugando.
    </p>
  )
}

function Result({ response, practiceMode }: { response: AnalyzeResponse; practiceMode: boolean }) {
  const { analysis } = response
  return (
    <>
      <p className="context">{analysis.context}</p>
      {analysis.lines.map((line, index) => (
        <LineCard key={index} line={line} practiceMode={practiceMode} />
      ))}
      <KanjiCards kanji={analysis.kanji} practiceMode={practiceMode} />
      <UsageFooter response={response} />
    </>
  )
}

function UsageFooter({ response }: { response: AnalyzeResponse }) {
  if (response.cached) return <footer className="muted">Resultado en caché · sin coste</footer>
  const cost = response.costUsd === null ? '' : ` · $${response.costUsd.toFixed(4)}`
  const seconds = (response.durationMs / 1000).toFixed(1)
  return (
    <footer className="muted">
      {response.model} · {seconds} s{cost}
    </footer>
  )
}
