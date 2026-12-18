import { formatDateTime, formatUsd } from '../i18n/format'
import { useI18n } from '../i18n/useI18n'
import { formatPercentage } from '../kanji/percentage'
import { useRomStudyStats } from './useRomStudyStats'

export function RomStudySummary({ rom }: { rom: string }) {
  const { t } = useI18n()
  const text = t.library.study
  const stats = useRomStudyStats(rom)

  return (
    <section className="rom-details-section">
      <h3>{text.title}</h3>
      {!stats && <p className="muted">{text.loading}</p>}
      {stats && stats.screens === 0 && <p className="muted">{text.empty}</p>}
      {stats && stats.screens > 0 && (
        <>
          <ul className="rom-study-tiles">
            <li>
              <strong>{stats.screens}</strong>
              <span>{text.screens}</span>
            </li>
            <li>
              <strong>{stats.kanji}</strong>
              <span>{text.kanji}</span>
            </li>
            <li>
              <strong>{formatPercentage(stats.learnedKanji, stats.kanji)}</strong>
              <span>{text.learned(stats.learnedKanji)}</span>
            </li>
            <li>
              <strong>{stats.discoveredKanji}</strong>
              <span>{text.discovered}</span>
            </li>
            <li>
              <strong>{stats.words}</strong>
              <span>{text.words}</span>
            </li>
            <li>
              <strong>{stats.cards}</strong>
              <span>{text.cards}</span>
            </li>
          </ul>
          <p className="muted">
            {stats.firstAnalyzedAt !== null &&
              stats.lastAnalyzedAt !== null &&
              text.period(formatDateTime(stats.firstAnalyzedAt), formatDateTime(stats.lastAnalyzedAt))}
            {stats.requests > 0 && <> · {text.spent(formatUsd(stats.costUsd), stats.requests)}</>}
          </p>
        </>
      )}
    </section>
  )
}
