import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { formatDateTime, formatDay, formatMonth, formatNumber, formatUsd } from '../i18n/format'
import { useI18n } from '../i18n/useI18n'
import { ConfirmDialog } from '../library/ConfirmDialog'
import { romTitle } from '../library/romNames'
import { modelName } from '../settings/modelName'
import { ModalDialog } from '../ui/ModalDialog'
import { downloadCsv, spendingCsv } from './csv'
import { clearSpending, loadSpending, type SpendingRecord } from './spendingStore'
import {
  SPENDING_PERIODS,
  groupBy,
  inPeriod,
  overview,
  summarize,
  timeline,
  type SpendingGroup,
  type SpendingPeriod,
} from './summary'
import '../kanji/StatsPanel.css'
import './SpendingDialog.css'

const RECENT_LIMIT = 25
const CONSOLE_BILLING_URL = 'https://platform.claude.com/settings/billing'

interface SpendingDialogProps {
  onClose: () => void
}

export function SpendingDialog({ onClose }: SpendingDialogProps) {
  const { t } = useI18n()
  const text = t.settings.spending
  const [records, setRecords] = useState<SpendingRecord[] | null>(null)
  const [confirmingClear, setConfirmingClear] = useState(false)

  useEffect(() => {
    void loadSpending().then(setRecords)
  }, [])

  async function clear() {
    await clearSpending()
    setRecords([])
    setConfirmingClear(false)
  }

  function exportCsv() {
    if (!records) return
    const date = new Date().toISOString().slice(0, 10)
    downloadCsv(`jappi-spending-${date}.csv`, spendingCsv(records))
  }

  return createPortal(
    <ModalDialog title={text.title} className="spending-dialog" onClose={onClose}>
      <p className="muted spending-intro">
        {text.intro} {text.disclaimer}{' '}
        <a href={CONSOLE_BILLING_URL} target="_blank" rel="noreferrer">
          {text.console}
        </a>
      </p>
      {records !== null &&
        (records.length === 0 ? <p className="muted">{text.empty}</p> : <SpendingReport records={records} />)}
      {records !== null && records.length > 0 && (
        <footer className="spending-actions">
          <button className="button" onClick={exportCsv}>
            {text.exportCsv}
          </button>
          <button className="button danger" onClick={() => setConfirmingClear(true)}>
            {text.clear}
          </button>
        </footer>
      )}
      {confirmingClear && (
        <ConfirmDialog
          title={text.clearTitle}
          confirmLabel={text.clearConfirm}
          onConfirm={() => void clear()}
          onCancel={() => setConfirmingClear(false)}
        >
          <p>{text.clearBody}</p>
        </ConfirmDialog>
      )}
    </ModalDialog>,
    document.body,
  )
}

function SpendingReport({ records }: { records: SpendingRecord[] }) {
  const { t } = useI18n()
  const text = t.settings.spending
  const [now] = useState(Date.now)
  const [period, setPeriod] = useState<SpendingPeriod>('all')
  const totals = overview(records, now)
  const shown = inPeriod(records, period, now)
  const summary = summarize(shown)

  return (
    <div className="spending-report">
      <ul className="stat-tiles">
        <Tile label={text.overview.today} value={formatUsd(totals.today)} />
        <Tile label={text.overview.thisMonth} value={formatUsd(totals.thisMonth)} />
        <Tile label={text.overview.lastMonth} value={formatUsd(totals.lastMonth)} />
        <Tile label={text.overview.allTime} value={formatUsd(totals.allTime)} />
      </ul>

      <label className="spending-period">
        {text.period}
        <select value={period} onChange={(e) => setPeriod(e.target.value as SpendingPeriod)}>
          {SPENDING_PERIODS.map((option) => (
            <option key={option} value={option}>
              {text.periods[option]}
            </option>
          ))}
        </select>
      </label>

      {shown.length === 0 ? (
        <p className="muted">{text.emptyPeriod}</p>
      ) : (
        <>
          <section className="stats-section">
            <h2>{text.summary.title}</h2>
            <ul className="stat-tiles">
              <Tile label={text.summary.requests} value={formatNumber(summary.requests)} />
              <Tile label={text.summary.total} value={formatUsd(summary.total)} />
              <Tile label={text.summary.average} value={formatUsd(summary.average)} />
              <Tile label={text.summary.inputTokens} value={formatNumber(summary.inputTokens)} />
              <Tile label={text.summary.outputTokens} value={formatNumber(summary.outputTokens)} />
              <Tile label={text.summary.averageDuration} value={text.seconds(summary.averageDurationMs / 1000)} />
            </ul>
            {summary.unpriced > 0 && <small className="muted">{text.unpriced(summary.unpriced)}</small>}
          </section>

          <SpendingChart records={shown} period={period} now={now} />

          <section className="stats-section">
            <h2>{text.highlights.title}</h2>
            <div className="spending-highlights">
              {summary.mostExpensive && (
                <Highlight label={text.highlights.mostExpensive} record={summary.mostExpensive} />
              )}
              {summary.cheapest && summary.cheapest !== summary.mostExpensive && (
                <Highlight label={text.highlights.cheapest} record={summary.cheapest} />
              )}
            </div>
          </section>

          <GroupTable
            title={text.byModel}
            keyLabel={text.columns.model}
            groups={groupBy(shown, (r) => r.model)}
            name={modelName}
          />
          <GroupTable
            title={text.byGame}
            keyLabel={text.columns.game}
            groups={groupBy(shown, (r) => r.rom ?? '')}
            name={(rom) => (rom ? romTitle(rom) : text.noGame)}
          />
          <RecentRequests records={shown} />
        </>
      )}
    </div>
  )
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <li>
      <strong>{value}</strong>
      <span>{label}</span>
    </li>
  )
}

function SpendingChart({ records, period, now }: { records: SpendingRecord[]; period: SpendingPeriod; now: number }) {
  const { t } = useI18n()
  const text = t.settings.spending.timeline
  const { unit, buckets } = timeline(records, period, now)
  const max = Math.max(0, ...buckets.map((bucket) => bucket.total))
  const labelEvery = Math.ceil(buckets.length / 10)
  const labelOf = unit === 'day' ? formatDay : formatMonth

  return (
    <section className="stats-section">
      <h2>{text.title}</h2>
      <small className="muted">{unit === 'day' ? text.daily : text.monthly}</small>
      <ol className="spending-chart">
        {buckets.map((bucket, index) => (
          <li key={bucket.start} title={text.bar(labelOf(bucket.start), formatUsd(bucket.total), bucket.requests)}>
            <span className="spending-chart-track">
              {bucket.total > 0 && (
                <span className="spending-chart-bar" style={{ height: `${(bucket.total / max) * 100}%` }} />
              )}
            </span>
            <span className="spending-chart-label">{index % labelEvery === 0 ? labelOf(bucket.start) : ''}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Highlight({ label, record }: { label: string; record: SpendingRecord }) {
  const { t } = useI18n()
  const text = t.settings.spending
  return (
    <div className="spending-highlight">
      <span className="muted">{label}</span>
      <strong>{formatUsd(record.costUsd ?? 0)}</strong>
      <span>{formatDateTime(record.at)}</span>
      <span className="muted">
        {modelName(record.model)} · {record.rom ? romTitle(record.rom) : text.noGame}
      </span>
      <span className="muted">{text.tokens(formatNumber(record.inputTokens), formatNumber(record.outputTokens))}</span>
    </div>
  )
}

interface GroupTableProps {
  title: string
  keyLabel: string
  groups: SpendingGroup[]
  name: (key: string) => string
}

function GroupTable({ title, keyLabel, groups, name }: GroupTableProps) {
  const { t } = useI18n()
  const columns = t.settings.spending.columns
  return (
    <section className="stats-section">
      <h2>{title}</h2>
      <table className="spending-table">
        <thead>
          <tr>
            <th>{keyLabel}</th>
            <th>{columns.requests}</th>
            <th>{columns.total}</th>
            <th>{columns.average}</th>
            <th>{columns.share}</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <tr key={group.key}>
              <td>{name(group.key)}</td>
              <td>{formatNumber(group.requests)}</td>
              <td>{formatUsd(group.total)}</td>
              <td>{formatUsd(group.average)}</td>
              <td>
                <span className="spending-share">
                  <span style={{ width: `${group.share * 100}%` }} />
                </span>
                {Math.round(group.share * 100)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function RecentRequests({ records }: { records: SpendingRecord[] }) {
  const { t } = useI18n()
  const text = t.settings.spending
  const recent = records.slice(0, RECENT_LIMIT)
  return (
    <section className="stats-section">
      <h2>{text.recent.title}</h2>
      {records.length > RECENT_LIMIT && (
        <small className="muted">{text.recent.count(recent.length, records.length)}</small>
      )}
      <table className="spending-table">
        <thead>
          <tr>
            <th>{text.columns.date}</th>
            <th>{text.columns.model}</th>
            <th>{text.columns.game}</th>
            <th>{text.columns.tokens}</th>
            <th>{text.columns.cost}</th>
          </tr>
        </thead>
        <tbody>
          {recent.map((record) => (
            <tr key={record.id}>
              <td>{formatDateTime(record.at)}</td>
              <td>{modelName(record.model)}</td>
              <td>{record.rom ? romTitle(record.rom) : text.noGame}</td>
              <td>{formatNumber(record.inputTokens + record.outputTokens)}</td>
              <td>{record.costUsd === null ? '—' : formatUsd(record.costUsd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
