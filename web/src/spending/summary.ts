import type { SpendingRecord } from './spendingStore'

export const SPENDING_PERIODS = ['all', 'month', 'last30', 'last7'] as const

export type SpendingPeriod = (typeof SPENDING_PERIODS)[number]

export type TimelineUnit = 'day' | 'month'

export interface SpendingOverview {
  today: number
  thisMonth: number
  lastMonth: number
  allTime: number
}

export interface SpendingSummary {
  requests: number
  total: number
  average: number
  unpriced: number
  inputTokens: number
  outputTokens: number
  averageDurationMs: number
  mostExpensive: SpendingRecord | null
  cheapest: SpendingRecord | null
}

export interface SpendingGroup {
  key: string
  requests: number
  total: number
  average: number
  share: number
}

export interface TimelineBucket {
  start: number
  total: number
  requests: number
}

const MAX_DAILY_BUCKETS = 62

function dayStart(timestamp: number, offset = 0): number {
  const date = new Date(timestamp)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset).getTime()
}

function monthStart(timestamp: number, offset = 0): number {
  const date = new Date(timestamp)
  return new Date(date.getFullYear(), date.getMonth() + offset, 1).getTime()
}

function periodStart(period: SpendingPeriod, now: number): number {
  switch (period) {
    case 'all':
      return 0
    case 'month':
      return monthStart(now)
    case 'last30':
      return dayStart(now, -29)
    case 'last7':
      return dayStart(now, -6)
  }
}

function sum(records: SpendingRecord[], value: (record: SpendingRecord) => number): number {
  return records.reduce((total, record) => total + value(record), 0)
}

export function totalCost(records: SpendingRecord[]): number {
  return sum(records, (record) => record.costUsd ?? 0)
}

function between(records: SpendingRecord[], from: number, to = Infinity): SpendingRecord[] {
  return records.filter((record) => record.at >= from && record.at < to)
}

export function inPeriod(records: SpendingRecord[], period: SpendingPeriod, now: number): SpendingRecord[] {
  return between(records, periodStart(period, now))
}

export function overview(records: SpendingRecord[], now: number): SpendingOverview {
  return {
    today: totalCost(between(records, dayStart(now))),
    thisMonth: totalCost(between(records, monthStart(now))),
    lastMonth: totalCost(between(records, monthStart(now, -1), monthStart(now))),
    allTime: totalCost(records),
  }
}

export function summarize(records: SpendingRecord[]): SpendingSummary {
  const priced = records.filter((record) => record.costUsd !== null)
  const total = totalCost(priced)
  const byCost = [...priced].sort((a, b) => (b.costUsd ?? 0) - (a.costUsd ?? 0))
  return {
    requests: records.length,
    total,
    average: priced.length > 0 ? total / priced.length : 0,
    unpriced: records.length - priced.length,
    inputTokens: sum(records, (record) => record.inputTokens),
    outputTokens: sum(records, (record) => record.outputTokens),
    averageDurationMs: records.length > 0 ? sum(records, (record) => record.durationMs) / records.length : 0,
    mostExpensive: byCost[0] ?? null,
    cheapest: byCost.at(-1) ?? null,
  }
}

export function groupBy(records: SpendingRecord[], keyOf: (record: SpendingRecord) => string): SpendingGroup[] {
  const total = totalCost(records)
  const groups = new Map<string, SpendingRecord[]>()
  for (const record of records) {
    const key = keyOf(record)
    groups.set(key, [...(groups.get(key) ?? []), record])
  }
  return [...groups]
    .map(([key, items]) => {
      const groupTotal = totalCost(items)
      const priced = items.filter((item) => item.costUsd !== null).length
      return {
        key,
        requests: items.length,
        total: groupTotal,
        average: priced > 0 ? groupTotal / priced : 0,
        share: total > 0 ? groupTotal / total : 0,
      }
    })
    .sort((a, b) => b.total - a.total || b.requests - a.requests)
}

export function timeline(
  records: SpendingRecord[],
  period: SpendingPeriod,
  now: number,
): { unit: TimelineUnit; buckets: TimelineBucket[] } {
  const earliest = records.reduce((first, record) => Math.min(first, record.at), now)
  const from = period === 'all' ? earliest : periodStart(period, now)
  const days = Math.round((dayStart(now) - dayStart(from)) / 86_400_000) + 1
  const unit: TimelineUnit = days > MAX_DAILY_BUCKETS ? 'month' : 'day'
  const first = unit === 'day' ? dayStart(from) : monthStart(from)
  const next = (start: number) => (unit === 'day' ? dayStart(start, 1) : monthStart(start, 1))
  const buckets: TimelineBucket[] = []
  for (let start = first; start <= now; start = next(start)) {
    const items = between(records, start, next(start))
    buckets.push({ start, total: totalCost(items), requests: items.length })
  }
  return { unit, buckets }
}
