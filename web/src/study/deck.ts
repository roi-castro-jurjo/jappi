import { deleteRecord, getAllRecords, putRecord } from '../storage/database'
import type { StudyCard } from './types'

export async function loadDeck(): Promise<StudyCard[]> {
  const cards = await getAllRecords<StudyCard>('deck')
  return cards.sort((a, b) => b.addedAt - a.addedAt)
}

export function storeCard(card: StudyCard): Promise<void> {
  return putRecord('deck', card.id, card)
}

export function removeCard(id: string): Promise<void> {
  return deleteRecord('deck', id)
}
