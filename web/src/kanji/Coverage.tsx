import { useI18n } from '../i18n/useI18n'
import { isJoyo, JLPT_KANJI_COUNT, JOYO_KANJI_COUNT } from './jlpt'
import { isLearned, type KanjiRow } from './kanjiRows'
import { formatPercentage, percentage } from './percentage'

interface CoverageScope {
  id: 'joyo' | 'jlpt'
  total: number
  includes: (row: KanjiRow) => boolean
}

const SCOPES: CoverageScope[] = [
  {
    id: 'joyo',
    total: JOYO_KANJI_COUNT,
    includes: (row) => isJoyo(row.progress.character),
  },
  {
    id: 'jlpt',
    total: JLPT_KANJI_COUNT,
    includes: (row) => row.jlpt !== null,
  },
]

export function Coverage({ rows }: { rows: KanjiRow[] }) {
  const { t } = useI18n()
  return (
    <section className="stats-section">
      <h2>{t.kanji.coverage.title}</h2>
      <ul className="coverage">
        {SCOPES.map((scope) => {
          const inScope = rows.filter(scope.includes)
          const learned = inScope.filter(isLearned).length
          const { title, description } = t.kanji.coverage.scopes[scope.id]
          return (
            <li key={scope.id}>
              <div className="coverage-heading">
                <strong className="coverage-value">{formatPercentage(learned, scope.total)}</strong>
                <span>
                  {title}
                  <span className="muted">{description}</span>
                </span>
              </div>
              <span className="progress-bar">
                <span className="progress-seen" style={{ width: `${percentage(inScope.length, scope.total)}%` }} />
                <span className="progress-known" style={{ width: `${percentage(learned, scope.total)}%` }} />
              </span>
              <span className="muted">
                {t.kanji.coverage.summary(
                  learned,
                  inScope.length,
                  formatPercentage(inScope.length, scope.total),
                  scope.total,
                )}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
