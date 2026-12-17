import { useState } from 'react'
import type { KanjiRow } from './kanjiRows'
import { STAGE_LABELS, STAGES } from './mastery'
import { percentage } from './percentage'

type ChartKind = 'stacked' | 'columns'

const CHART_KINDS: { kind: ChartKind; label: string }[] = [
  { kind: 'stacked', label: 'Barra' },
  { kind: 'columns', label: 'Gráfico de barras' },
]

interface StageCount {
  stage: (typeof STAGES)[number]
  count: number
}

export function StageDistribution({ rows }: { rows: KanjiRow[] }) {
  const [chart, setChart] = useState<ChartKind>('columns')
  const counts = STAGES.map((stage) => ({ stage, count: rows.filter((row) => row.mastery.stage === stage).length }))
  return (
    <section className="stats-section">
      <div className="section-heading">
        <h2>Etapas</h2>
        <div className="segmented" role="group" aria-label="Tipo de gráfico">
          {CHART_KINDS.map(({ kind, label }) => (
            <button key={kind} className={chart === kind ? 'active' : undefined} onClick={() => setChart(kind)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {chart === 'stacked' ? <StackedBar counts={counts} total={rows.length} /> : <ColumnChart counts={counts} />}
    </section>
  )
}

function StackedBar({ counts, total }: { counts: StageCount[]; total: number }) {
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
    </>
  )
}

function ColumnChart({ counts }: { counts: StageCount[] }) {
  const max = Math.max(1, ...counts.map(({ count }) => count))
  return (
    <ul className="column-chart">
      {counts.map(({ stage, count }) => (
        <li key={stage} title={`${STAGE_LABELS[stage]}: ${count} kanji`}>
          <span className="column-value">{count}</span>
          <span className="column-track">
            <span className={`column-bar stage-${stage}`} style={{ height: `${percentage(count, max)}%` }} />
          </span>
          <span className="column-label">{STAGE_LABELS[stage]}</span>
        </li>
      ))}
    </ul>
  )
}
