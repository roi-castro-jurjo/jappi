import { useState } from 'react'
import { cardFromKanji, kanjiCardId } from '../study/cards'
import { SaveCardButton, SpeakButton, type StudyActions } from '../study/StudyButtons'
import type { Kanji } from './types'

function Readings({ label, readings }: { label: string; readings: string[] }) {
  if (readings.length === 0) return null
  return (
    <p className="kanji-readings">
      <span className="kanji-label">{label}</span>{' '}
      <span lang="ja">{readings.join('、')}</span>
    </p>
  )
}

interface KanjiCardsProps {
  kanji: Kanji[]
  practiceMode: boolean
  study: StudyActions
}

function KanjiCard({ kanji, practiceMode, study }: Omit<KanjiCardsProps, 'kanji'> & { kanji: Kanji }) {
  const [revealed, setRevealed] = useState(false)
  const showDetails = !practiceMode || revealed
  return (
    <li className="kanji-card">
      <div className="kanji-side">
        <span className="kanji-character" lang="ja">
          {kanji.character}
        </span>
        <SaveCardButton
          saved={study.savedIds.has(kanjiCardId(kanji))}
          onSave={() => study.saveCard(cardFromKanji(kanji, Date.now()))}
        />
      </div>
      <div className="kanji-details">
        <ul className="kanji-usages">
          {kanji.usages.map((usage) => (
            <li key={usage.word} lang="ja">
              <SpeakButton text={usage.reading} canSpeak={study.canSpeak} />
              {usage.word}
              {showDetails && <span className="kanji-usage-reading">{usage.reading}</span>}
            </li>
          ))}
        </ul>
        {showDetails ? (
          <>
            <p className="kanji-meaning">{kanji.meaning}</p>
            <Readings label="On" readings={kanji.onyomi} />
            <Readings label="Kun" readings={kanji.kunyomi} />
          </>
        ) : (
          <button className="reveal" onClick={() => setRevealed(true)}>
            Revelar
          </button>
        )}
      </div>
    </li>
  )
}

export function KanjiCards({ kanji, practiceMode, study }: KanjiCardsProps) {
  if (kanji.length === 0) return null
  return (
    <section className="kanji-section">
      <h2>Kanji en pantalla</h2>
      <ul className="kanji-cards">
        {kanji.map((entry) => (
          <KanjiCard key={entry.character} kanji={entry} practiceMode={practiceMode} study={study} />
        ))}
      </ul>
    </section>
  )
}
