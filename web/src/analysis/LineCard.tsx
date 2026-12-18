import { useState } from 'react'
import { useDictionary } from '../dictionary/dictionaryContext'
import { KanjiText } from '../dictionary/KanjiText'
import { useI18n } from '../i18n/useI18n'
import { PixelIcon } from '../ui/PixelIcon'
import { cardFromWord, wordCardId } from '../study/cards'
import { SaveCardButton, SpeakButton, type StudyActions } from '../study/StudyButtons'
import type { FuriganaSegment, Line, Word } from './types'

function segmentsMatchText(segments: FuriganaSegment[], text: string): boolean {
  return segments.map((segment) => segment.text).join('') === text
}

function spokenText(line: Line): string {
  if (!segmentsMatchText(line.furigana, line.text)) return line.text
  return line.furigana.map((segment) => segment.reading ?? segment.text).join('')
}

const KANJI = /\p{Script=Han}/gu

function readsOnlyKnownKanji(text: string, knownKanji: Set<string>): boolean {
  const kanji = text.match(KANJI)
  return !!kanji && kanji.every((character) => knownKanji.has(character))
}

function readingClass(text: string, showReadings: boolean, hiddenKanji: Set<string> | null): string | undefined {
  if (!showReadings) return 'hidden-reading'
  if (hiddenKanji && readsOnlyKnownKanji(text, hiddenKanji)) return 'known-reading'
  return undefined
}

interface TextWithFuriganaProps {
  line: Line
  showReadings: boolean
  hiddenKanji: Set<string> | null
}

function TextWithFurigana({ line, showReadings, hiddenKanji }: TextWithFuriganaProps) {
  if (!segmentsMatchText(line.furigana, line.text)) return <KanjiText text={line.text} />
  return (
    <>
      {line.furigana.map((segment, index) =>
        segment.reading ? (
          <ruby key={index}>
            <KanjiText text={segment.text} />
            <rt className={readingClass(segment.text, showReadings, hiddenKanji)}>{segment.reading}</rt>
          </ruby>
        ) : (
          <KanjiText key={index} text={segment.text} />
        ),
      )}
    </>
  )
}

function dictionaryQueries(word: Word): string[] {
  const queries = [word.dictionaryForm, word.kanji, word.surface, word.reading]
  return [...new Set(queries.filter((query) => !!query))] as string[]
}

function LookUpButton({ word }: { word: Word }) {
  const { t } = useI18n()
  const open = useDictionary()
  const label = t.dictionary.lookUpWord(word.dictionaryForm)
  return (
    <button
      className="mini-button"
      title={label}
      aria-label={label}
      onClick={(event) =>
        open({ kind: 'word', label: word.dictionaryForm, queries: dictionaryQueries(word) }, event.currentTarget)
      }
    >
      <PixelIcon name="search" />
    </button>
  )
}

function WordDetails({ word }: { word: Word }) {
  const partOfSpeech = word.meaning.toLowerCase().includes(word.partOfSpeech.toLowerCase()) ? null : word.partOfSpeech
  const dictionaryForm = word.dictionaryForm !== word.surface ? word.dictionaryForm : null
  if (!partOfSpeech && !dictionaryForm) return null
  return (
    <p className="word-details">
      {partOfSpeech}
      {partOfSpeech && dictionaryForm && ' · '}
      {dictionaryForm && <span lang="ja">{dictionaryForm}</span>}
    </p>
  )
}

function WordItem({ word, line, study }: { word: Word; line: Line; study: StudyActions }) {
  return (
    <li>
      <div className="word-actions">
        <SpeakButton text={word.reading} canSpeak={study.canSpeak} />
        <SaveCardButton
          saved={study.savedIds.has(wordCardId(word))}
          onSave={() => study.saveCard(cardFromWord(word, line, Date.now()))}
        />
        <LookUpButton word={word} />
      </div>
      <div className="word-body">
        <p>
          <span className="word-surface" lang="ja">
            {word.surface}
          </span>
          {word.reading !== word.surface && (
            <span className="word-reading" lang="ja" title={word.romaji}>
              {word.reading}
            </span>
          )}
          <span className="word-meaning">{word.meaning}</span>
        </p>
        <WordDetails word={word} />
        {word.note && <p className="word-note">{word.note}</p>}
      </div>
    </li>
  )
}

function LineAnswers({ line, study }: { line: Line; study: StudyActions }) {
  return (
    <>
      <p className="translation">{line.translation}</p>
      <ul className="words">
        {line.words.map((word, index) => (
          <WordItem key={index} word={word} line={line} study={study} />
        ))}
      </ul>
      {line.grammar.length > 0 && (
        <ul className="grammar">
          {line.grammar.map((point) => (
            <li key={point.pattern}>
              <strong lang="ja">{point.pattern}</strong> {point.explanation}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

interface LineCardProps {
  line: Line
  practiceMode: boolean
  study: StudyActions
}

export function LineCard({ line, practiceMode, study }: LineCardProps) {
  const { t } = useI18n()
  const [revealed, setRevealed] = useState(false)
  const showAnswers = !practiceMode || revealed
  return (
    <article className="line">
      <div className="line-heading">
        <p className="japanese" lang="ja">
          <TextWithFurigana
            line={line}
            showReadings={showAnswers}
            hiddenKanji={study.smartFurigana ? study.learnedKanji : null}
          />
        </p>
        <SpeakButton text={spokenText(line)} canSpeak={study.canSpeak} />
      </div>
      {showAnswers ? (
        <LineAnswers line={line} study={study} />
      ) : (
        <button className="button small reveal" onClick={() => setRevealed(true)}>
          {t.analysis.line.reveal}
        </button>
      )}
    </article>
  )
}
