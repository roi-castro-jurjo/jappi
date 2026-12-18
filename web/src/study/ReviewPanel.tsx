import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import { downloadAnkiDeck } from './ankiExport'
import { isDue } from './scheduler'
import { SpeakButton } from './StudyButtons'
import type { Grade, StudyCard } from './types'
import type { Deck } from './useDeck'
import { PixelIcon } from '../ui/PixelIcon'
import './ReviewPanel.css'

const GRADES: Grade[] = ['again', 'hard', 'good', 'easy']

interface ReviewPanelProps {
  deck: Deck
  canSpeak: boolean
}

export function ReviewPanel({ deck, canSpeak }: ReviewPanelProps) {
  const { t } = useI18n()
  const [now, setNow] = useState(Date.now)
  const dueCards = deck.cards.filter((card) => isDue(card.review, now))

  async function grade(card: StudyCard, value: Grade) {
    await deck.gradeCard(card, value)
    setNow(Date.now())
  }

  if (deck.cards.length === 0) {
    return (
      <p className="muted">
        {t.study.emptyDeck.beforeAddIcon} <strong>+</strong> {t.study.emptyDeck.afterAddIcon}
      </p>
    )
  }

  return (
    <>
      <div className="review-summary">
        <span>{t.study.summary(dueCards.length, deck.cards.length)}</span>
        <button className="button" onClick={() => setNow(Date.now())}>
          {t.study.refresh}
        </button>
        <button className="button" onClick={() => downloadAnkiDeck(deck.cards)}>
          {t.study.exportToAnki}
        </button>
      </div>
      {dueCards.length > 0 ? (
        <ReviewCard key={dueCards[0].id} card={dueCards[0]} canSpeak={canSpeak} onGrade={grade} />
      ) : (
        <p className="muted">{t.study.nothingDue}</p>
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
  const { t } = useI18n()
  const [answerShown, setAnswerShown] = useState(false)
  return (
    <article className="review-card">
      <span className="review-kind">{t.study.cardKinds[card.kind]}</span>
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
            {GRADES.map((grade) => (
              <button key={grade} className={`button grade-${grade}`} onClick={() => void onGrade(card, grade)}>
                {t.study.grades[grade]}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button className="button" onClick={() => setAnswerShown(true)}>
          {t.study.showAnswer}
        </button>
      )}
    </article>
  )
}

function CardList({ cards, onDelete }: { cards: StudyCard[]; onDelete: (id: string) => void }) {
  const { t } = useI18n()
  return (
    <details className="card-list">
      <summary>{t.study.allCards}</summary>
      <ul>
        {cards.map((card) => (
          <li key={card.id}>
            <span lang="ja">{card.front}</span>
            <span className="muted">{card.meaning}</span>
            <button
              className="mini-button small danger"
              title={t.study.deleteCard}
              aria-label={t.study.deleteCard}
              onClick={() => onDelete(card.id)}
            >
              <PixelIcon name="close" />
            </button>
          </li>
        ))}
      </ul>
    </details>
  )
}
