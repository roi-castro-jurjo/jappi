import type { StudyCard } from './types'

const ANKI_HEADER = ['#separator:tab', '#html:true', '#columns:Front\tBack\tTags'].join('\n')

function sanitizeField(value: string): string {
  return value.replace(/[\t\r\n]+/g, ' ')
}

function backField(card: StudyCard): string {
  const parts = [card.reading, card.meaning]
  if (card.example) parts.push(`${card.example.text}<br>${card.example.translation}`)
  return parts.map(sanitizeField).join('<br><br>')
}

function toAnkiRow(card: StudyCard): string {
  return [sanitizeField(card.front), backField(card), `jappi ${card.kind}`].join('\t')
}

export function downloadAnkiDeck(cards: StudyCard[]) {
  const content = [ANKI_HEADER, ...cards.map(toAnkiRow)].join('\n')
  const url = URL.createObjectURL(new Blob([content], { type: 'text/tab-separated-values;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'jappi-anki.txt'
  link.click()
  URL.revokeObjectURL(url)
}
