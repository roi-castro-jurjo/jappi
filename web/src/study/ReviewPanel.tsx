import { useState } from 'react'
import { downloadAnkiDeck } from './ankiExport'
import { isDue } from './scheduler'
import { SpeakButton } from './StudyButtons'
import type { Grade, StudyCard } from './types'
import type { Deck } from './useDeck'
import './ReviewPanel.css'

const GRADES: { grade: Grade; label: string }[] = [
  { grade: 'again', label: 'Otra vez' },
  { grade: 'hard', label: 'Difícil' },
  { grade: 'good', label: 'Bien' },
  { grade: 'easy', label: 'Fácil' },
]

const KIND_LABEL = { word: 'Palabra', kanji: 'Kanji' } as const

interface ReviewPanelProps {
  deck: Deck
  canSpeak: boolean
}

export function ReviewPanel({ deck, canSpeak }: ReviewPanelProps) {
  const [now, setNow] = useState(Date.now)
  const dueCards = deck.cards.filter((card) => isDue(card.review, now))

  async function grade(card: StudyCard, value: Grade) {
    await deck.gradeCard(card, value)
    setNow(Date.now())
  }

  if (deck.cards.length === 0) {
    return (
      <p className="muted">
        El mazo está vacío. Pulsa <strong>+</strong> junto a una palabra o un kanji del análisis para añadirlo.
      </p>
    )
  }

  return (
    <>
      <div className="review-summary">
        <span>
          {dueCards.length} pendientes · {deck.cards.length} en el mazo
        </span>
        <button className="button" onClick={() => setNow(Date.now())}>
          Actualizar
        </button>
        <button className="button" onClick={() => downloadAnkiDeck(deck.cards)}>
          Exportar a Anki
        </button>
      </div>
      {dueCards.length > 0 ? (
        <ReviewCard key={dueCards[0].id} card={dueCards[0]} canSpeak={canSpeak} onGrade={grade} />
      ) : (
        <p className="muted">No hay tarjetas pendientes. ¡Buen trabajo!</p>
      )}
      <CardList cards={deck.cards} onDelete={(id) => void deck.deleteCard(id)} />
    </>
  )
}

interface ReviewCardProps {
  card: StudyCard
  canSpeak: boolean
  onGrade: (card: StudyCard, grade: Grade) => Promise<void>
}

function ReviewCard({ card, canSpeak, onGrade }: ReviewCardProps) {
  const [answerShown, setAnswerShown] = useState(false)
  return (
    <article className="review-card">
      <span className="review-kind">{KIND_LABEL[card.kind]}</span>
      <div className="review-heading">
        <p className="review-front" lang="ja">
          {card.front}
        </p>
        {card.kind === 'word' && <SpeakButton text={card.reading} canSpeak={canSpeak} />}
      </div>
      {answerShown ? (
        <>
          <div className="review-reading">
            <span lang="ja">{card.reading}</span>
          </div>
          <p className="review-meaning">{card.meaning}</p>
          {card.example && (
            <p className="review-example">
              <SpeakButton text={card.example.text} canSpeak={canSpeak} />{' '}
              <span lang="ja">{card.example.text}</span>
              <br />
              <span className="muted">{card.example.translation}</span>
            </p>
          )}
          <div className="review-grades">
            {GRADES.map(({ grade, label }) => (
              <button key={grade} className={`button grade-${grade}`} onClick={() => void onGrade(card, grade)}>
                {label}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button className="button" onClick={() => setAnswerShown(true)}>
          Mostrar respuesta
        </button>
      )}
    </article>
  )
}

function CardList({ cards, onDelete }: { cards: StudyCard[]; onDelete: (id: string) => void }) {
  return (
    <details className="card-list">
      <summary>Ver todas las tarjetas</summary>
      <ul>
        {cards.map((card) => (
          <li key={card.id}>
            <span lang="ja">{card.front}</span>
            <span className="muted">{card.meaning}</span>
            <button className="icon-button" title="Eliminar" aria-label="Eliminar" onClick={() => onDelete(card.id)}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}
