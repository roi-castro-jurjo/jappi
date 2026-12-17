import { useState } from 'react'
import { formatSavedAt } from './format'
import { filterHistory } from './search'
import type { HistoryEntry } from './types'
import type { AnalysisHistory } from './useHistory'
import './HistoryPanel.css'

interface HistoryPanelProps {
  history: AnalysisHistory
  onOpen: (entry: HistoryEntry) => void
}

export function HistoryPanel({ history, onOpen }: HistoryPanelProps) {
  const [query, setQuery] = useState('')
  const results = filterHistory(history.entries, query)

  if (history.entries.length === 0) {
    return <p className="muted">Todavía no hay análisis guardados. Cada pantalla que analices aparecerá aquí.</p>
  }

  return (
    <>
      <input
        className="history-search"
        type="search"
        placeholder="Buscar palabra, kanji, lectura o traducción…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {results.length === 0 && <p className="muted">Nada coincide con «{query}».</p>}
      <ul className="history-list">
        {results.map((entry) => (
          <HistoryItem
            key={entry.id}
            entry={entry}
            onOpen={() => onOpen(entry)}
            onDelete={() => void history.deleteEntry(entry.id)}
          />
        ))}
      </ul>
    </>
  )
}

interface HistoryItemProps {
  entry: HistoryEntry
  onOpen: () => void
  onDelete: () => void
}

function HistoryItem({ entry, onOpen, onDelete }: HistoryItemProps) {
  const { analysis } = entry.response
  const preview = analysis.lines[0]?.text ?? analysis.context
  return (
    <li className="history-item">
      <button className="history-open" onClick={onOpen}>
        <img src={entry.frameUrl} alt="" className="history-thumbnail" />
        <span className="history-text">
          <span className="history-preview" lang="ja">
            {preview}
          </span>
          <span className="muted">
            {formatSavedAt(entry.savedAt)} · {analysis.lines.length} líneas · {analysis.kanji.length} kanji
          </span>
        </span>
      </button>
      <button className="icon-button" title="Eliminar" aria-label="Eliminar" onClick={onDelete}>
        ✕
      </button>
    </li>
  )
}
