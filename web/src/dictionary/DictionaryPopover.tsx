import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../i18n/useI18n'
import { jlptLevelOf } from '../kanji/jlpt'
import {
  jishoKanjiUrl,
  jishoWordUrl,
  lookUpKanji,
  lookUpWords,
  preferredGlossLanguage,
  type DictionaryKanji,
  type DictionarySense,
  type DictionaryWord,
} from './api'
import type { DictionaryTarget } from './dictionaryContext'
import './dictionary.css'
import { CloseButton } from '../ui/CloseButton'
import { PixelIcon } from '../ui/PixelIcon'

const GAP = 6
const MARGIN = 8

type Lookup<T> = { kind: 'loading' } | { kind: 'error' } | { kind: 'done'; result: T }

interface DictionaryPopoverProps {
  target: DictionaryTarget
  anchor: DOMRect
  onClose: () => void
}

function useLookup<T>(load: () => Promise<T>, key: string): Lookup<T> {
  const [state, setState] = useState<{ key: string; lookup: Lookup<T> }>({ key, lookup: { kind: 'loading' } })
  const run = useEffectEvent(load)
  useEffect(() => {
    let active = true
    run().then(
      (result) => active && setState({ key, lookup: { kind: 'done', result } }),
      () => active && setState({ key, lookup: { kind: 'error' } }),
    )
    return () => {
      active = false
    }
  }, [key])
  return state.key === key ? state.lookup : { kind: 'loading' }
}

function placement(anchor: DOMRect, height: number, width: number): CSSProperties {
  const left = Math.max(MARGIN, Math.min(anchor.left, window.innerWidth - width - MARGIN))
  const fitsBelow = anchor.bottom + GAP + height <= window.innerHeight - MARGIN
  const top = fitsBelow ? anchor.bottom + GAP : Math.max(MARGIN, anchor.top - GAP - height)
  return { left, top }
}

interface DictionaryHeaderProps {
  href: string
  onClose: () => void
  children: ReactNode
}

function DictionaryHeader({ href, onClose, children }: DictionaryHeaderProps) {
  const { t } = useI18n()
  return (
    <header className="dictionary-header">
      {children}
      <JishoLink href={href} />
      <CloseButton className="dictionary-close" label={t.dictionary.close} onClick={onClose} />
    </header>
  )
}

function JishoLink({ href }: { href: string }) {
  const { t } = useI18n()
  return (
    <a
      className="mini-button small"
      href={href}
      target="_blank"
      rel="noreferrer"
      title={t.dictionary.openInJisho}
      aria-label={t.dictionary.openInJisho}
    >
      <PixelIcon name="external" />
    </a>
  )
}

function EnglishFallback({ language }: { language: string }) {
  const { t } = useI18n()
  if (language === preferredGlossLanguage()) return null
  return <p className="dictionary-fallback">{t.dictionary.englishFallback}</p>
}

function SenseList({ senses }: { senses: DictionarySense[] }) {
  const { t } = useI18n()
  const labels = t.dictionary.partsOfSpeech as Record<string, string>
  const label = (code: string, description: string) =>
    labels[code] ?? (code.startsWith('v5') ? labels.v5 : undefined) ?? description
  return (
    <ol className="dictionary-senses">
      {senses.map((sense, index) => (
        <li key={index}>
          {sense.partsOfSpeech.length > 0 && (
            <span className="dictionary-pos">
              {sense.partsOfSpeech.map((part) => label(part.code, part.description)).join(' · ')}
            </span>
          )}
          <span>{sense.glosses.join('; ')}</span>
        </li>
      ))}
    </ol>
  )
}

function WordEntry({ word }: { word: DictionaryWord }) {
  const { t } = useI18n()
  const headword = word.forms.length > 0 ? word.forms : word.readings
  return (
    <li className="dictionary-entry">
      <div className="dictionary-headword">
        <strong lang="ja">{headword.join('、')}</strong>
        {word.forms.length > 0 && <span lang="ja">{word.readings.join('、')}</span>}
        {word.common && <span className="dictionary-common">{t.dictionary.common}</span>}
      </div>
      <EnglishFallback language={word.glossLanguage} />
      <SenseList senses={word.senses} />
    </li>
  )
}

function WordView({ label, queries, onClose }: { label: string; queries: string[]; onClose: () => void }) {
  const { t } = useI18n()
  const lookup = useLookup(() => lookUpWords(queries), queries.join('|'))
  return (
    <>
      <DictionaryHeader href={jishoWordUrl(label)} onClose={onClose}>
        <h3 lang="ja">{label}</h3>
      </DictionaryHeader>
      {lookup.kind === 'loading' && <p className="muted">{t.dictionary.loading}</p>}
      {lookup.kind === 'error' && <p className="error">{t.dictionary.unavailable}</p>}
      {lookup.kind === 'done' && lookup.result.length === 0 && <p className="muted">{t.dictionary.notFound}</p>}
      {lookup.kind === 'done' && lookup.result.length > 0 && (
        <ul className="dictionary-entries">
          {lookup.result.map((word, index) => (
            <WordEntry key={index} word={word} />
          ))}
        </ul>
      )}
    </>
  )
}

function KanjiFacts({ kanji }: { kanji: DictionaryKanji }) {
  const { t } = useI18n()
  const text = t.dictionary
  const level = jlptLevelOf(kanji.character)
  const facts = [
    kanji.strokes && text.strokes(kanji.strokes),
    kanji.grade && text.grade(kanji.grade),
    level && text.jlpt(level),
    kanji.frequency && text.frequency(kanji.frequency),
  ].filter(Boolean)
  return (
    <>
      <EnglishFallback language={kanji.glossLanguage} />
      <p className="dictionary-meanings">{kanji.meanings.join(', ')}</p>
      <dl className="dictionary-readings">
        {kanji.onyomi.length > 0 && (
          <>
            <dt>{text.onyomi}</dt>
            <dd lang="ja">{kanji.onyomi.join('、')}</dd>
          </>
        )}
        {kanji.kunyomi.length > 0 && (
          <>
            <dt>{text.kunyomi}</dt>
            <dd lang="ja">{kanji.kunyomi.join('、')}</dd>
          </>
        )}
        {kanji.nanori.length > 0 && (
          <>
            <dt>{text.nanori}</dt>
            <dd lang="ja">{kanji.nanori.join('、')}</dd>
          </>
        )}
      </dl>
      {facts.length > 0 && <p className="dictionary-facts">{facts.join(' · ')}</p>}
    </>
  )
}

function KanjiView({ character, onClose }: { character: string; onClose: () => void }) {
  const { t } = useI18n()
  const lookup = useLookup(() => lookUpKanji(character), character)
  return (
    <>
      <DictionaryHeader href={jishoKanjiUrl(character)} onClose={onClose}>
        <span className="dictionary-kanji-character" lang="ja">
          {character}
        </span>
      </DictionaryHeader>
      {lookup.kind === 'loading' && <p className="muted">{t.dictionary.loading}</p>}
      {lookup.kind === 'error' && <p className="error">{t.dictionary.unavailable}</p>}
      {lookup.kind === 'done' && !lookup.result && <p className="muted">{t.dictionary.notFound}</p>}
      {lookup.kind === 'done' && lookup.result && <KanjiFacts kanji={lookup.result} />}
    </>
  )
}

export function DictionaryPopover({ target, anchor, onClose }: DictionaryPopoverProps) {
  const { t } = useI18n()
  const popover = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<CSSProperties>({ visibility: 'hidden' })

  useLayoutEffect(() => {
    const element = popover.current
    if (!element) return
    const update = () => setStyle(placement(anchor, element.offsetHeight, element.offsetWidth))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [anchor])

  useEffect(() => {
    function closeOnOutsideClick(event: PointerEvent) {
      if (!popover.current?.contains(event.target as Node)) onClose()
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick, true)
    document.addEventListener('keydown', closeOnEscape, true)
    window.addEventListener('resize', onClose)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick, true)
      document.removeEventListener('keydown', closeOnEscape, true)
      window.removeEventListener('resize', onClose)
    }
  }, [onClose])

  return createPortal(
    <div ref={popover} className="dictionary-popover box" role="dialog" aria-label={t.dictionary.title} style={style}>
      {target.kind === 'word' ? (
        <WordView label={target.label} queries={target.queries} onClose={onClose} />
      ) : (
        <KanjiView character={target.character} onClose={onClose} />
      )}
    </div>,
    document.fullscreenElement ?? document.body,
  )
}
