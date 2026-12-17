import { JLPT_LEVELS, jlptLevelOf, kanjiCountInLevel, type JlptLevel } from './jlpt'
import type { KanjiProgress } from './progressStore'
import type { KanjiProgressTracker } from './useKanjiProgress'
import './ProgressPanel.css'

interface LevelSummary {
  label: string
  seen: number
  known: number
  total: number | null
}

function summarizeLevel(label: string, entries: KanjiProgress[], total: number | null): LevelSummary {
  return { label, seen: entries.length, known: entries.filter((entry) => entry.known).length, total }
}

function summarizeByLevel(entries: KanjiProgress[]): LevelSummary[] {
  const entriesInLevel = (level: JlptLevel | null) => entries.filter((entry) => jlptLevelOf(entry.character) === level)
  return [
    ...JLPT_LEVELS.map((level) => summarizeLevel(level, entriesInLevel(level), kanjiCountInLevel(level))),
    summarizeLevel('Fuera del JLPT', entriesInLevel(null), null),
  ]
}

function percentage(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 100)
}

export function ProgressPanel({ tracker }: { tracker: KanjiProgressTracker }) {
  const entries = [...tracker.progress.values()].filter((entry) => entry.timesSeen > 0 || entry.known)
  if (entries.length === 0) {
    return <p className="muted">Aún no has visto ningún kanji. Analiza pantallas con kanji y aparecerán aquí.</p>
  }

  const pending = entries.filter((entry) => !entry.known).sort((a, b) => b.timesSeen - a.timesSeen)
  const knownCount = entries.length - pending.length

  return (
    <>
      <p className="progress-totals">
        <strong>{entries.length}</strong> kanji vistos · <strong>{knownCount}</strong> conocidos
      </p>
      <table className="progress-table">
        <thead>
          <tr>
            <th>Nivel</th>
            <th>Vistos</th>
            <th>Conocidos</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {summarizeByLevel(entries).map((level) => (
            <LevelRow key={level.label} level={level} />
          ))}
        </tbody>
      </table>
      {pending.length > 0 && (
        <section className="pending-kanji">
          <h2>Por aprender</h2>
          <p className="muted">Ordenados por las veces que los has visto. Pulsa uno cuando ya lo sepas.</p>
          <ul>
            {pending.map((entry) => (
              <li key={entry.character}>
                <button
                  title={`Visto ${entry.timesSeen} veces · marcar como conocido`}
                  onClick={() => void tracker.setKnown(entry.character, true)}
                >
                  <span lang="ja">{entry.character}</span>
                  <span className="muted">×{entry.timesSeen}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function LevelRow({ level }: { level: LevelSummary }) {
  const of = level.total === null ? '' : ` / ${level.total}`
  return (
    <tr>
      <td>{level.label}</td>
      <td>
        {level.seen}
        {of}
      </td>
      <td>
        {level.known}
        {of}
      </td>
      <td className="progress-bar-cell">
        {level.total !== null && (
          <span className="progress-bar" title={`${percentage(level.known, level.total)} % conocidos`}>
            <span className="progress-seen" style={{ width: `${percentage(level.seen, level.total)}%` }} />
            <span className="progress-known" style={{ width: `${percentage(level.known, level.total)}%` }} />
          </span>
        )}
      </td>
    </tr>
  )
}
