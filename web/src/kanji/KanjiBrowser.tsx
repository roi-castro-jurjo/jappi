import { useState } from 'react'
import { normalizeForSearch } from '../i18n/format'
import type { Messages } from '../i18n/locales/es'
import { useI18n } from '../i18n/useI18n'
import { JLPT_LEVELS, kanjiCountInLevel, type JlptLevel } from './jlpt'
import { isLearned, sortKanjiRows, type KanjiRow, type KanjiSort } from './kanjiRows'
import { STAGES, type Stage } from './mastery'

type SourceFilter = 'all' | 'game' | 'deck' | 'wanikani'
type JlptFilter = 'all' | 'none' | JlptLevel

interface Section {
  key: string
  title: string
  total: number | null
  rows: KanjiRow[]
}

const SOURCE_FILTERS: Record<SourceFilter, (row: KanjiRow) => boolean> = {
  all: () => true,
  game: (row) => row.progress.timesSeen > 0,
  deck: (row) => row.card !== null,
  wanikani: (row) => row.progress.wanikani !== null,
}

const SOURCES = Object.keys(SOURCE_FILTERS) as SourceFilter[]

const SORTS: KanjiSort[] = ['mostSeen', 'recent', 'weakest', 'jlpt']

function matchesQuery(row: KanjiRow, query: string): boolean {
  const needle = normalizeForSearch(query.trim())
  if (!needle) return true
  const details = row.progress.details
  const haystack = [row.progress.character, row.meaning ?? '', ...(details?.onyomi ?? []), ...(details?.kunyomi ?? [])]
  return haystack.some((text) => normalizeForSearch(text).includes(needle))
}

function sectionsByJlpt(rows: KanjiRow[], t: Messages): Section[] {
  return [
    ...JLPT_LEVELS.map((level) => ({
      key: level,
      title: level,
      total: kanjiCountInLevel(level),
      rows: rows.filter((row) => row.jlpt === level),
    })),
    { key: 'none', title: t.kanji.outsideJlpt, total: null, rows: rows.filter((row) => row.jlpt === null) },
  ]
}

function sectionsByStage(rows: KanjiRow[], t: Messages): Section[] {
  return STAGES.map((stage) => ({
    key: stage,
    title: t.kanji.stages[stage],
    total: null,
    rows: rows.filter((row) => row.mastery.stage === stage),
  }))
}

interface KanjiBrowserProps {
  rows: KanjiRow[]
  untrackedRows: () => KanjiRow[]
  onSelect: (character: string) => void
}

export function KanjiBrowser({ rows, untrackedRows, onSelect }: KanjiBrowserProps) {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<Stage | 'all'>('all')
  const [jlpt, setJlpt] = useState<JlptFilter>('all')
  const [source, setSource] = useState<SourceFilter>('all')
  const [sort, setSort] = useState<KanjiSort>('mostSeen')
  const [includeUntracked, setIncludeUntracked] = useState(false)
  const groupedBy = jlpt === 'all' ? t.kanji.browser.groupedByJlpt : t.kanji.browser.groupedByStage

  const candidates = includeUntracked ? [...rows, ...untrackedRows()] : rows
  const visible = sortKanjiRows(
    candidates.filter(
      (row) =>
        matchesQuery(row, query) &&
        (stage === 'all' || row.mastery.stage === stage) &&
        (jlpt === 'all' || (jlpt === 'none' ? row.jlpt === null : row.jlpt === jlpt)) &&
        SOURCE_FILTERS[source](row),
    ),
    sort,
  )
  const sections = (jlpt === 'all' ? sectionsByJlpt(visible, t) : sectionsByStage(visible, t)).filter(
    (section) => section.rows.length > 0,
  )

  return (
    <section className="stats-section">
      <h2>{t.kanji.browser.title}</h2>
      <div className="kanji-filters">
        <input
          type="search"
          placeholder={t.kanji.browser.searchPlaceholder}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={stage} onChange={(e) => setStage(e.target.value as Stage | 'all')}>
          <option value="all">{t.kanji.browser.allStages}</option>
          {STAGES.map((value) => (
            <option key={value} value={value}>
              {t.kanji.stages[value]}
            </option>
          ))}
        </select>
        <select value={jlpt} onChange={(e) => setJlpt(e.target.value as JlptFilter)}>
          <option value="all">{t.kanji.browser.allJlpt}</option>
          {JLPT_LEVELS.map((level) => (
            <option key={level} value={level}>
              {level}
            </option>
          ))}
          <option value="none">{t.kanji.outsideJlpt}</option>
        </select>
        <select value={source} onChange={(e) => setSource(e.target.value as SourceFilter)}>
          {SOURCES.map((value) => (
            <option key={value} value={value}>
              {t.kanji.browser.sources[value]}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as KanjiSort)}>
          {SORTS.map((value) => (
            <option key={value} value={value}>
              {t.kanji.browser.sorts[value]}
            </option>
          ))}
        </select>
      </div>
      <label className="switch include-untracked">
        <input type="checkbox" checked={includeUntracked} onChange={(e) => setIncludeUntracked(e.target.checked)} />
        {t.kanji.browser.includeUntracked}
      </label>
      <p className="muted">{groupedBy(visible.length)}</p>
      {sections.map((section) => (
        <KanjiSection key={section.key} section={section} onSelect={onSelect} />
      ))}
    </section>
  )
}

function KanjiSection({ section, onSelect }: { section: Section; onSelect: (character: string) => void }) {
  const { t } = useI18n()
  const learned = section.rows.filter(isLearned).length
  const tileTitle = (row: KanjiRow) =>
    t.kanji.browser.tileTitle(row.meaning ?? '', t.kanji.stages[row.mastery.stage], row.progress.timesSeen)
  return (
    <details className="kanji-group" open>
      <summary>
        <strong>{section.title}</strong>
        <span className="muted">
          {t.kanji.browser.sectionSummary(section.rows.length, learned)}
          {section.total !== null && t.kanji.browser.levelTotal(section.total)}
        </span>
      </summary>
      <ul className="kanji-grid">
        {section.rows.map((row) => (
          <li key={row.progress.character}>
            <button
              className={`kanji-tile stage-${row.mastery.stage}${row.tracked ? '' : ' untracked'}`}
              title={tileTitle(row)}
              onClick={() => onSelect(row.progress.character)}
            >
              <span lang="ja">{row.progress.character}</span>
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}
