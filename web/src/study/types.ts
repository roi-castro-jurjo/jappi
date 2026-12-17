export type CardKind = 'word' | 'kanji'

export interface ReviewState {
  dueAt: number
  intervalDays: number
  ease: number
  repetitions: number
  lapses: number
}

export interface CardExample {
  text: string
  translation: string
}

export interface StudyCard {
  id: string
  kind: CardKind
  front: string
  reading: string
  meaning: string
  example: CardExample | null
  addedAt: number
  review: ReviewState
}

export type Grade = 'again' | 'hard' | 'good' | 'easy'
