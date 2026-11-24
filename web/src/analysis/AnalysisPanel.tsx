import type { AnalyzeResponse, Line, Word } from './types'
import './AnalysisPanel.css'

export type AnalysisState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'done'; response: AnalyzeResponse }

export function AnalysisPanel({ state }: { state: AnalysisState }) {
  return (
    <aside className="analysis-panel" lang="es">
      {state.kind === 'idle' && <Hint />}
      {state.kind === 'loading' && <p className="muted">Analizando pantalla…</p>}
      {state.kind === 'error' && <p className="error">{state.message}</p>}
      {state.kind === 'done' && <Result response={state.response} />}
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

function Result({ response }: { response: AnalyzeResponse }) {
  const { analysis } = response
  return (
    <>
      <p className="context">{analysis.context}</p>
      {analysis.lines.map((line, index) => (
        <LineCard key={index} line={line} />
      ))}
      <UsageFooter response={response} />
    </>
  )
}

function LineCard({ line }: { line: Line }) {
  return (
    <article className="line">
      <p className="japanese" lang="ja">
        {line.text}
      </p>
      <p className="translation">{line.translation}</p>
      <ul className="words">
        {line.words.map((word, index) => (
          <WordItem key={index} word={word} />
        ))}
      </ul>
      {line.grammar.length > 0 && (
        <ul className="grammar">
          {line.grammar.map((point) => (
            <li key={point.pattern}>
              <strong lang="ja">{point.pattern}</strong> {point.explanation}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

function WordItem({ word }: { word: Word }) {
  const showDictionaryForm = word.dictionaryForm !== word.surface
  return (
    <li>
      <span className="word-surface" lang="ja">
        {word.surface}
      </span>
      {word.kanji && (
        <span className="word-kanji" lang="ja">
          {word.kanji}
        </span>
      )}
      <span className="word-romaji">{word.romaji}</span>
      <span className="word-meaning">{word.meaning}</span>
      <span className="word-pos">
        {word.partOfSpeech}
        {showDictionaryForm && (
          <>
            {' · '}
            <span lang="ja">{word.dictionaryForm}</span>
          </>
        )}
      </span>
      {word.note && <span className="word-note">{word.note}</span>}
    </li>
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
