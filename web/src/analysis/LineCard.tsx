import { useState } from 'react'
import type { FuriganaSegment, Line, Word } from './types'

function segmentsMatchText(segments: FuriganaSegment[], text: string): boolean {
  return segments.map((segment) => segment.text).join('') === text
}

function TextWithFurigana({ line, showReadings }: { line: Line; showReadings: boolean }) {
  if (!segmentsMatchText(line.furigana, line.text)) return <>{line.text}</>
  return (
    <>
      {line.furigana.map((segment, index) =>
        segment.reading ? (
          <ruby key={index}>
            {segment.text}
            <rt className={showReadings ? undefined : 'hidden-reading'}>{segment.reading}</rt>
          </ruby>
        ) : (
          segment.text
        ),
      )}
    </>
  )
}

function WordItem({ word }: { word: Word }) {
  const showDictionaryForm = word.dictionaryForm !== word.surface
  return (
    <li>
      <span className="word-surface" lang="ja">
        {word.surface}
      </span>
      {word.kanji && (
        <span className="word-kanji" lang="ja">
          {word.kanji}
        </span>
      )}
      <span className="word-reading" lang="ja">
        {word.reading}
      </span>
      <span className="word-romaji">{word.romaji}</span>
      <span className="word-meaning">{word.meaning}</span>
      <span className="word-pos">
        {word.partOfSpeech}
        {showDictionaryForm && (
          <>
            {' · '}
            <span lang="ja">{word.dictionaryForm}</span>
          </>
        )}
      </span>
      {word.note && <span className="word-note">{word.note}</span>}
    </li>
  )
}

function LineAnswers({ line }: { line: Line }) {
  return (
    <>
      <p className="translation">{line.translation}</p>
      <ul className="words">
        {line.words.map((word, index) => (
          <WordItem key={index} word={word} />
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

export function LineCard({ line, practiceMode }: { line: Line; practiceMode: boolean }) {
  const [revealed, setRevealed] = useState(false)
  const showAnswers = !practiceMode || revealed
  return (
    <article className="line">
      <p className="japanese" lang="ja">
        <TextWithFurigana line={line} showReadings={showAnswers} />
      </p>
      {showAnswers ? (
        <LineAnswers line={line} />
      ) : (
        <button className="reveal" onClick={() => setRevealed(true)}>
          Revelar lectura y traducción
        </button>
      )}
    </article>
  )
}
