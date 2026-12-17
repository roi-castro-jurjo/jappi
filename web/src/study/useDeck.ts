import { useEffect, useMemo, useState } from 'react'
import { clearDeck, loadDeck, removeCard, storeCard } from './deck'
import { scheduleReview } from './scheduler'
import type { Grade, StudyCard } from './types'

export interface Deck {
  cards: StudyCard[]
  savedIds: Set<string>
  addCard: (card: StudyCard) => Promise<void>
  deleteCard: (id: string) => Promise<void>
  gradeCard: (card: StudyCard, grade: Grade) => Promise<void>
  clear: () => Promise<void>
}

export function useDeck(): Deck {
  const [cards, setCards] = useState<StudyCard[]>([])

  useEffect(() => {
    void loadDeck().then(setCards)
  }, [])

  const savedIds = useMemo(() => new Set(cards.map((card) => card.id)), [cards])

  async function addCard(card: StudyCard) {
    if (savedIds.has(card.id)) return
    await storeCard(card)
    setCards((current) => [card, ...current])
  }

  async function deleteCard(id: string) {
    await removeCard(id)
    setCards((current) => current.filter((card) => card.id !== id))
  }

  async function gradeCard(card: StudyCard, grade: Grade) {
    const graded = { ...card, review: scheduleReview(card.review, grade, Date.now()) }
    await storeCard(graded)
    setCards((current) => current.map((existing) => (existing.id === card.id ? graded : existing)))
  }

  async function clear() {
    await clearDeck()
    setCards([])
  }

  return { cards, savedIds, addCard, deleteCard, gradeCard, clear }
}
