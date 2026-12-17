import { useState } from 'react'
import type { HistoryEntry } from '../history/types'
import type { AnalysisHistory } from '../history/useHistory'
import { useI18n } from '../i18n/useI18n'
import type { Deck } from '../study/useDeck'
import { JLPT_LEVELS, kanjiCountInLevel, type JlptLevel } from './jlpt'
import { KanjiBrowser } from './KanjiBrowser'
import { KanjiDetail } from './KanjiDetail'
import { percentage } from './percentage'
import { Coverage } from './Coverage'
import { isLearned, KanjiRowFactory, type KanjiRow } from './kanjiRows'
import { StageDistribution } from './StageDistribution'
import { screenFromHistory } from './screens'
import type { KanjiProgressTracker } from './useKanjiProgress'
import { WanikaniSync } from './WanikaniSync'
import './StatsPanel.css'

interface StatsPanelProps {
  tracker: KanjiProgressTracker
  deck: Deck
  history: AnalysisHistory
  onOpenScreen: (entry: HistoryEntry) => void
  onOpenSettings: () => void
}

export function StatsPanel({ tracker, deck, history, onOpenScreen, onOpenSettings }: StatsPanelProps) {
  const [now] = useState(Date.now)
  const [selected, setSelected] = useState<string | null>(null)
  const rowFactory = new KanjiRowFactory(tracker.progress, deck.cards, now)
  const rows = rowFactory.trackedRows()
  const selectedRow = selected ? rowFactory.rowFor(selected) : null

  function screensOf(row: KanjiRow): HistoryEntry[] {
    const ids = new Set(row.progress.screens)
    return history.entries.filter((entry) => ids.has(entry.id))
  }

  return (
    <>
      <Overview rows={rows} />
      {rows.length > 0 && <Coverage rows={rows} />}
      {rows.length > 0 && <StageDistribution rows={rows} />}
      {rows.length > 0 && <JlptTable rows={rows} />}
      <HistoryImport tracker={tracker} history={history} />
      <WanikaniSync tracker={tracker} onOpenSettings={onOpenSettings} />
      {rows.length > 0 && <KanjiBrowser rows={rows} untrackedRows={() => rowFactory.untrackedJlptRows()} onSelect={setSelected} />}
      {selectedRow && (
        <KanjiDetail
          key={selectedRow.progress.character}
          row={selectedRow}
          screens={screensOf(selectedRow)}
          onClose={() => setSelected(null)}
          onSetKnown={(known) => void tracker.setKnown(selectedRow.progress.character, known)}
          onAddCard={(card) => void deck.addCard(card)}
          onOpenScreen={(entry) => {
            setSelected(null)
            onOpenScreen(entry)
          }}
        />
      )}
    </>
  )
}

function Overview({ rows }: { rows: KanjiRow[] }) {
  const { t } = useI18n()
  const labels = t.kanji.overview
  const tiles = [
    { label: labels.seenInGame, value: rows.filter((row) => row.progress.timesSeen > 0).length },
    { label: labels.inDeck, value: rows.filter((row) => row.card).length },
    { label: labels.guruOrAbove, value: rows.filter(isLearned).length },
    { label: labels.burned, value: rows.filter((row) => row.mastery.stage === 'burned').length },
  ]
  return (
    <ul className="stat-tiles">
      {tiles.map((tile) => (
        <li key={tile.label}>
          <strong>{tile.value}</strong>
          <span>{tile.label}</span>
        </li>
      ))}
    </ul>
  )
}

function JlptTable({ rows }: { rows: KanjiRow[] }) {
  const { t } = useI18n()
  const text = t.kanji.jlptTable
  const summaries = [
    ...JLPT_LEVELS.map((level: JlptLevel) => ({ label: level, rows: rows.filter((row) => row.jlpt === level), total: kanjiCountInLevel(level) })),
    { label: t.kanji.outsideJlpt, rows: rows.filter((row) => row.jlpt === null), total: null },
  ]
  return (
    <section className="stats-section">
      <h2>{text.title}</h2>
      <table className="progress-table">
        <thead>
          <tr>
            <th>{text.level}</th>
            <th>{text.seen}</th>
            <th>{text.guruOrAbove}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {summaries.map(({ label, rows: levelRows, total }) => {
            const learned = levelRows.filter(isLearned).length
            const of = total === null ? '' : ` / ${total}`
            return (
              <tr key={label}>
                <td>{label}</td>
                <td>
                  {levelRows.length}
                  {of}
                </td>
                <td>
                  {learned}
                  {of}
                </td>
                <td className="progress-bar-cell">
                  {total !== null && (
                    <span className="progress-bar" title={text.learnedShare(Math.round(percentage(learned, total)))}>
                      <span className="progress-seen" style={{ width: `${percentage(levelRows.length, total)}%` }} />
                      <span className="progress-known" style={{ width: `${percentage(learned, total)}%` }} />
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}

function HistoryImport({ tracker, history }: { tracker: KanjiProgressTracker; history: AnalysisHistory }) {
  const { t } = useI18n()
  const text = t.kanji.historyImport
  const [result, setResult] = useState<number | null>(null)
  if (history.entries.length === 0) return null

  async function importHistory() {
    setResult(await tracker.recordScreens(history.entries.map(screenFromHistory)))
  }

  return (
    <section className="stats-section">
      <p className="muted">{text.description}</p>
      <div>
        <button className="button" onClick={() => void importHistory()}>
          {text.action}
        </button>{' '}
        {result !== null && <span className="muted">{text.result(result)}</span>}
      </div>
    </section>
  )
}
