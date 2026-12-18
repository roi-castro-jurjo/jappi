import { useState } from 'react'
import { useDictionary } from '../dictionary/dictionaryContext'
import { useI18n } from '../i18n/useI18n'
import { PixelIcon } from '../ui/PixelIcon'
import { jlptLevelOf } from '../kanji/jlpt'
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
  const { t } = useI18n()
  const open = useDictionary()
  const [revealed, setRevealed] = useState(false)
  const known = study.knownKanji.has(kanji.character)
  const showDetails = !practiceMode || revealed || known
  const level = jlptLevelOf(kanji.character)
  return (
    <li className={known ? 'kanji-card known' : 'kanji-card'}>
      <div className="kanji-side">
        <button
          className="kanji-character"
          lang="ja"
          title={t.dictionary.lookUpKanji(kanji.character)}
          onClick={(event) => open({ kind: 'kanji', character: kanji.character }, event.currentTarget)}
        >
          {kanji.character}
        </button>
        <span className="jlpt-badge" title={level ? t.analysis.kanji.jlptLevel(level) : t.analysis.kanji.notInJlpt}>
          {level ?? '—'}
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
          <button className="button small reveal" onClick={() => setRevealed(true)}>
            {t.analysis.kanji.reveal}
          </button>
        )}
        <label className="toggle-chip kanji-known">
          <input
            type="checkbox"
            checked={known}
            onChange={(e) => study.setKanjiKnown(kanji.character, e.target.checked)}
          />
          {known && <PixelIcon name="check" />}
          {t.analysis.kanji.known}
        </label>
      </div>
    </li>
  )
}

export function KanjiCards({ kanji, practiceMode, study }: KanjiCardsProps) {
  const { t } = useI18n()
  if (kanji.length === 0) return null
  const knownCount = kanji.filter((entry) => study.knownKanji.has(entry.character)).length
  return (
    <section className="kanji-section">
      <h2>
        {t.analysis.kanji.heading}{' '}
        <span className="muted">{t.analysis.kanji.knownCount(knownCount, kanji.length)}</span>
      </h2>
      <ul className="kanji-cards">
        {kanji.map((entry) => (
          <KanjiCard key={entry.character} kanji={entry} practiceMode={practiceMode} study={study} />
        ))}
      </ul>
    </section>
  )
}
