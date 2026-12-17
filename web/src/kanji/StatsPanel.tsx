import { useState } from 'react'
import type { HistoryEntry } from '../history/types'
import type { AnalysisHistory } from '../history/useHistory'
import type { Deck } from '../study/useDeck'
import { JLPT_LEVELS, kanjiCountInLevel, type JlptLevel } from './jlpt'
import { KanjiBrowser } from './KanjiBrowser'
import { KanjiDetail } from './KanjiDetail'
import { buildKanjiRows, type KanjiRow } from './kanjiRows'
import { STAGE_LABELS, STAGES, stageRank } from './mastery'
import { screenFromHistory } from './screens'
import type { KanjiProgressTracker } from './useKanjiProgress'
import { WanikaniSync } from './WanikaniSync'
import './StatsPanel.css'

interface StatsPanelProps {
  tracker: KanjiProgressTracker
  deck: Deck
  history: AnalysisHistory
  onOpenScreen: (entry: HistoryEntry) => void
}

function isLearned(row: KanjiRow): boolean {
  return stageRank(row.mastery.stage) >= stageRank('guru')
}

function percentage(part: number, whole: number): number {
  return whole === 0 ? 0 : (part / whole) * 100
}

export function StatsPanel({ tracker, deck, history, onOpenScreen }: StatsPanelProps) {
  const [now] = useState(Date.now)
  const [selected, setSelected] = useState<string | null>(null)
  const rows = buildKanjiRows(tracker.progress, deck.cards, now)
  const selectedRow = rows.find((row) => row.progress.character === selected)

  function screensOf(row: KanjiRow): HistoryEntry[] {
    const ids = new Set(row.progress.screens)
    return history.entries.filter((entry) => ids.has(entry.id))
  }

  return (
    <>
      <Overview rows={rows} />
      {rows.length > 0 && <StageDistribution rows={rows} />}
      {rows.length > 0 && <JlptTable rows={rows} />}
      <HistoryImport tracker={tracker} history={history} />
      <WanikaniSync tracker={tracker} />
      {rows.length > 0 && <KanjiBrowser rows={rows} onSelect={setSelected} />}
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
  const tiles = [
    { label: 'Vistos en el juego', value: rows.filter((row) => row.progress.timesSeen > 0).length },
    { label: 'En tu mazo', value: rows.filter((row) => row.card).length },
    { label: 'Gurú o más', value: rows.filter(isLearned).length },
    { label: 'Quemados', value: rows.filter((row) => row.mastery.stage === 'burned').length },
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

function StageDistribution({ rows }: { rows: KanjiRow[] }) {
  const counts = STAGES.map((stage) => ({ stage, count: rows.filter((row) => row.mastery.stage === stage).length }))
  return (
    <section className="stats-section">
      <h2>Etapas</h2>
      <div className="stage-bar">
        {counts
          .filter(({ count }) => count > 0)
          .map(({ stage, count }) => (
            <span
              key={stage}
              className={`stage-${stage}`}
              style={{ width: `${percentage(count, rows.length)}%` }}
              title={`${STAGE_LABELS[stage]}: ${count}`}
            />
          ))}
      </div>
      <ul className="stage-legend">
        {counts.map(({ stage, count }) => (
          <li key={stage}>
            <span className={`stage-dot stage-${stage}`} />
            {STAGE_LABELS[stage]} <strong>{count}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}

function JlptTable({ rows }: { rows: KanjiRow[] }) {
  const summaries = [
    ...JLPT_LEVELS.map((level: JlptLevel) => ({ label: level, rows: rows.filter((row) => row.jlpt === level), total: kanjiCountInLevel(level) })),
    { label: 'Fuera del JLPT', rows: rows.filter((row) => row.jlpt === null), total: null },
  ]
  return (
    <section className="stats-section">
      <h2>Por nivel JLPT</h2>
      <table className="progress-table">
        <thead>
          <tr>
            <th>Nivel</th>
            <th>Vistos</th>
            <th>Gurú o más</th>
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
                    <span className="progress-bar" title={`${Math.round(percentage(learned, total))} % en Gurú o más`}>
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
  const [result, setResult] = useState<number | null>(null)
  if (history.entries.length === 0) return null

  async function importHistory() {
    setResult(await tracker.recordScreens(history.entries.map(screenFromHistory)))
  }

  return (
    <section className="stats-section">
      <p className="muted">
        ¿Analizaste pantallas antes de que existiera el seguimiento? Cuenta los kanji de tu historial (las pantallas ya
        contadas no se repiten).
      </p>
      <div>
        <button className="button" onClick={() => void importHistory()}>
          Contar kanji del historial
        </button>{' '}
        {result !== null && <span className="muted">{result} kanji actualizados</span>}
      </div>
    </section>
  )
}
