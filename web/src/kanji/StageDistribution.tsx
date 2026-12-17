import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { KanjiRow } from './kanjiRows'
import { STAGES } from './mastery'
import { percentage } from './percentage'

type ChartKind = 'stacked' | 'columns'

const CHART_KINDS: ChartKind[] = ['stacked', 'columns']

interface StageCount {
  stage: (typeof STAGES)[number]
  count: number
}

export function StageDistribution({ rows }: { rows: KanjiRow[] }) {
  const { t } = useI18n()
  const [chart, setChart] = useState<ChartKind>('columns')
  const counts = STAGES.map((stage) => ({ stage, count: rows.filter((row) => row.mastery.stage === stage).length }))
  return (
    <section className="stats-section">
      <div className="section-heading">
        <h2>{t.kanji.distribution.title}</h2>
        <div className="segmented" role="group" aria-label={t.kanji.distribution.chartType}>
          {CHART_KINDS.map((kind) => (
            <button key={kind} className={chart === kind ? 'active' : undefined} onClick={() => setChart(kind)}>
              {t.kanji.distribution[kind]}
            </button>
          ))}
        </div>
      </div>
      {chart === 'stacked' ? <StackedBar counts={counts} total={rows.length} /> : <ColumnChart counts={counts} />}
    </section>
  )
}

function StackedBar({ counts, total }: { counts: StageCount[]; total: number }) {
  const { t } = useI18n()
  return (
    <>
      <div className="stage-bar">
        {counts
          .filter(({ count }) => count > 0)
          .map(({ stage, count }) => (
            <span
              key={stage}
              className={`stage-${stage}`}
              style={{ width: `${percentage(count, total)}%` }}
              title={t.kanji.distribution.stageCount(t.kanji.stages[stage], count)}
            />
          ))}
      </div>
      <ul className="stage-legend">
        {counts.map(({ stage, count }) => (
          <li key={stage}>
            <span className={`stage-dot stage-${stage}`} />
            {t.kanji.stages[stage]} <strong>{count}</strong>
          </li>
        ))}
      </ul>
    </>
  )
}

function ColumnChart({ counts }: { counts: StageCount[] }) {
  const { t } = useI18n()
  const max = Math.max(1, ...counts.map(({ count }) => count))
  return (
    <ul className="column-chart">
      {counts.map(({ stage, count }) => (
        <li key={stage} title={t.kanji.distribution.stageKanjiCount(t.kanji.stages[stage], count)}>
          <span className="column-value">{count}</span>
          <span className="column-track">
            {count > 0 && (
              <span className={`column-bar stage-${stage}`} style={{ height: `${percentage(count, max)}%` }} />
            )}
          </span>
          <span className="column-label">{t.kanji.stages[stage]}</span>
        </li>
      ))}
    </ul>
  )
}
