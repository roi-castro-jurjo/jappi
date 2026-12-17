import { isJoyo, JLPT_KANJI_COUNT, JOYO_KANJI_COUNT } from './jlpt'
import { isLearned, type KanjiRow } from './kanjiRows'
import { formatPercentage, percentage } from './percentage'

interface CoverageScope {
  title: string
  description: string
  total: number
  includes: (row: KanjiRow) => boolean
}

const SCOPES: CoverageScope[] = [
  {
    title: 'Japonés de uso común',
    description: 'Los 2136 kanji jōyō, los que se usan en prensa, libros y juegos',
    total: JOYO_KANJI_COUNT,
    includes: (row) => isJoyo(row.progress.character),
  },
  {
    title: 'Todo el JLPT',
    description: 'Los kanji de los niveles N5 a N1',
    total: JLPT_KANJI_COUNT,
    includes: (row) => row.jlpt !== null,
  },
]

export function Coverage({ rows }: { rows: KanjiRow[] }) {
  return (
    <section className="stats-section">
      <h2>Cobertura</h2>
      <ul className="coverage">
        {SCOPES.map((scope) => {
          const inScope = rows.filter(scope.includes)
          const learned = inScope.filter(isLearned).length
          return (
            <li key={scope.title}>
              <div className="coverage-heading">
                <strong className="coverage-value">{formatPercentage(learned, scope.total)}</strong>
                <span>
                  {scope.title}
                  <span className="muted">{scope.description}</span>
                </span>
              </div>
              <span className="progress-bar">
                <span className="progress-seen" style={{ width: `${percentage(inScope.length, scope.total)}%` }} />
                <span className="progress-known" style={{ width: `${percentage(learned, scope.total)}%` }} />
              </span>
              <span className="muted">
                {learned} aprendidos (Gurú o más) · {inScope.length} vistos ({formatPercentage(inScope.length, scope.total)})
                de {scope.total}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
