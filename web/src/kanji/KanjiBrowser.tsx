import { useState } from 'react'
import { JLPT_LEVELS } from './jlpt'
import { sortKanjiRows, type KanjiRow, type KanjiSort } from './kanjiRows'
import { STAGE_LABELS, STAGES, type Stage } from './mastery'

type SourceFilter = 'all' | 'game' | 'wanikani' | 'deck'
type JlptFilter = 'all' | 'none' | (typeof JLPT_LEVELS)[number]

const SOURCE_FILTERS: Record<SourceFilter, (row: KanjiRow) => boolean> = {
  all: () => true,
  game: (row) => row.progress.timesSeen > 0,
  wanikani: (row) => row.progress.wanikani !== null,
  deck: (row) => row.card !== null,
}

function matchesQuery(row: KanjiRow, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase('es')
  if (!needle) return true
  const details = row.progress.details
  const haystack = [row.progress.character, row.meaning ?? '', ...(details?.onyomi ?? []), ...(details?.kunyomi ?? [])]
  return haystack.some((text) => text.toLocaleLowerCase('es').includes(needle))
}

interface KanjiBrowserProps {
  rows: KanjiRow[]
  onSelect: (character: string) => void
}

export function KanjiBrowser({ rows, onSelect }: KanjiBrowserProps) {
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<Stage | 'all'>('all')
  const [jlpt, setJlpt] = useState<JlptFilter>('all')
  const [source, setSource] = useState<SourceFilter>('all')
  const [sort, setSort] = useState<KanjiSort>('mostSeen')

  const visible = sortKanjiRows(
    rows.filter(
      (row) =>
        matchesQuery(row, query) &&
        (stage === 'all' || row.mastery.stage === stage) &&
        (jlpt === 'all' || (jlpt === 'none' ? row.jlpt === null : row.jlpt === jlpt)) &&
        SOURCE_FILTERS[source](row),
    ),
    sort,
  )

  return (
    <section className="stats-section">
      <h2>Tus kanji</h2>
      <div className="kanji-filters">
        <input
          type="search"
          placeholder="Kanji, significado o lectura…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={stage} onChange={(e) => setStage(e.target.value as Stage | 'all')}>
          <option value="all">Todas las etapas</option>
          {STAGES.map((value) => (
            <option key={value} value={value}>
              {STAGE_LABELS[value]}
            </option>
          ))}
        </select>
        <select value={jlpt} onChange={(e) => setJlpt(e.target.value as JlptFilter)}>
          <option value="all">Todos los JLPT</option>
          {JLPT_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
          <option value="none">Fuera del JLPT</option>
        </select>
        <select value={source} onChange={(e) => setSource(e.target.value as SourceFilter)}>
          <option value="all">Cualquier origen</option>
          <option value="game">Vistos en el juego</option>
          <option value="deck">En el mazo</option>
          <option value="wanikani">De WaniKani</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as KanjiSort)}>
          <option value="mostSeen">Más vistos</option>
          <option value="recent">Vistos recientemente</option>
          <option value="weakest">Menos dominados</option>
          <option value="jlpt">Por nivel JLPT</option>
        </select>
      </div>
      <p className="muted">{visible.length} kanji</p>
      <ul className="kanji-grid">
        {visible.map((row) => (
          <li key={row.progress.character}>
            <button
              className={`kanji-tile stage-${row.mastery.stage}`}
              title={`${row.meaning ?? ''} · ${STAGE_LABELS[row.mastery.stage]} · visto ${row.progress.timesSeen} veces`}
              onClick={() => onSelect(row.progress.character)}
            >
              <span lang="ja">{row.progress.character}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
