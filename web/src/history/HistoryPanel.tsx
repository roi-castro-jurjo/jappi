import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import { PixelIcon } from '../ui/PixelIcon'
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
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const results = filterHistory(history.entries, query)

  if (history.entries.length === 0) {
    return <p className="muted">{t.history.empty}</p>
  }

  return (
    <>
      <input
        className="history-search"
        type="search"
        placeholder={t.history.searchPlaceholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {results.length === 0 && <p className="muted">{t.history.noMatches(query)}</p>}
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
  const { t } = useI18n()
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
          <span className="history-meta">
            {t.history.entrySummary(formatSavedAt(entry.savedAt), analysis.lines.length, analysis.kanji.length)}
          </span>
        </span>
      </button>
      <button
        className="mini-button history-delete"
        title={t.history.deleteEntry}
        aria-label={t.history.deleteEntry}
        onClick={onDelete}
      >
        <PixelIcon name="close" />
      </button>
    </li>
  )
}
