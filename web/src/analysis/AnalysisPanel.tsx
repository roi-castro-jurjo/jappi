import { formatSavedAt } from '../history/format'
import { ZoomableCapture } from '../history/ZoomableCapture'
import type { StudyActions } from '../study/StudyButtons'
import { KanjiCards } from './KanjiCards'
import { LineCard } from './LineCard'
import type { AnalyzeResponse } from './types'
import './AnalysisPanel.css'

export type AnalysisState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; id: string; response: AnalyzeResponse; origin: HistoryOrigin | null }

export interface HistoryOrigin {
  savedAt: number
  frameUrl: string
}

interface AnalysisPanelProps {
  state: AnalysisState
  practiceMode: boolean
  onPracticeModeChange: (enabled: boolean) => void
  study: StudyActions
}

export function AnalysisPanel({ state, practiceMode, onPracticeModeChange, study }: AnalysisPanelProps) {
  return (
    <>
      <label className="practice-toggle">
        <input type="checkbox" checked={practiceMode} onChange={(e) => onPracticeModeChange(e.target.checked)} />
        Modo práctica (ocultar lecturas y traducción)
      </label>
      {state.kind === 'idle' && <Hint />}
      {state.kind === 'loading' && <p className="muted">Analizando pantalla…</p>}
      {state.kind === 'error' && <p className="error">{state.message}</p>}
      {state.kind === 'done' && (
        <>
          {state.origin && <HistoryOriginHeader origin={state.origin} />}
          <Result key={state.id} response={state.response} practiceMode={practiceMode} study={study} />
        </>
      )}
    </>
  )
}

function HistoryOriginHeader({ origin }: { origin: HistoryOrigin }) {
  return (
    <div className="history-origin">
      <ZoomableCapture src={origin.frameUrl} alt="Captura analizada" />
      <span>Del historial · {formatSavedAt(origin.savedAt)}</span>
    </div>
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

interface ResultProps {
  response: AnalyzeResponse
  practiceMode: boolean
  study: StudyActions
}

function Result({ response, practiceMode, study }: ResultProps) {
  const { analysis } = response
  return (
    <>
      <p className="context">{analysis.context}</p>
      {analysis.lines.map((line, index) => (
        <LineCard key={index} line={line} practiceMode={practiceMode} study={study} />
      ))}
      <KanjiCards kanji={analysis.kanji} practiceMode={practiceMode} study={study} />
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
