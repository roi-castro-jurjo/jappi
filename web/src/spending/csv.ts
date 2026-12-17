import type { SpendingRecord } from './spendingStore'

const HEADER = ['date', 'model', 'game', 'input_tokens', 'output_tokens', 'cost_usd', 'duration_ms']

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function spendingCsv(records: SpendingRecord[]): string {
  const rows = records.map((record) => [
    new Date(record.at).toISOString(),
    record.model,
    record.rom ?? '',
    record.inputTokens,
    record.outputTokens,
    record.costUsd === null ? '' : record.costUsd.toFixed(6),
    record.durationMs,
  ])
  return [HEADER, ...rows].map((row) => row.map(csvCell).join(',')).join('\n')
}

export function downloadCsv(fileName: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
