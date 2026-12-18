import { useEffect, useRef } from 'react'
import type { HistoryEntry } from '../history/types'
import { formatDateTime } from '../i18n/format'
import { useI18n } from '../i18n/useI18n'
import { cardFromKanji } from '../study/cards'
import type { StudyCard } from '../study/types'
import type { KanjiRow } from './kanjiRows'
import { STAGES, stageRank } from './mastery'
import { StageBadge } from './StageBadge'
import { CloseButton } from '../ui/CloseButton'
import { PixelIcon } from '../ui/PixelIcon'

const MAX_SCREENS_SHOWN = 12

interface KanjiDetailProps {
  row: KanjiRow
  screens: HistoryEntry[]
  onClose: () => void
  onSetKnown: (known: boolean) => void
  onAddCard: (card: StudyCard) => void
  onOpenScreen: (entry: HistoryEntry) => void
}

function NextStep({ row }: { row: KanjiRow }) {
  const { t } = useI18n()
  const text = t.kanji.detail
  const { mastery, progress } = row
  if (mastery.stage === 'burned') return <p>{text.burned}</p>
  if (mastery.source === 'wanikani' && progress.wanikani) {
    const next = progress.wanikani.availableAt
    return (
      <p>
        {text.onWanikani(progress.wanikani.level)}
        {next && text.nextWanikaniReview(formatDateTime(next))}
      </p>
    )
  }
  if (!row.card) return <p>{text.addToStart}</p>
  if (!mastery.remaining || !mastery.nextStage) return null
  const { reviews, days } = mastery.remaining
  return (
    <p>
      {text.remainingBefore}
      <strong>{reviews}</strong> {text.correctReviews(reviews)}
      {days > 0 && text.aboutDays(days)} {text.toReach} <strong>{t.kanji.stages[mastery.nextStage]}</strong>.
    </p>
  )
}

function StageTrack({ row }: { row: KanjiRow }) {
  const { t } = useI18n()
  const current = stageRank(row.mastery.stage)
  return (
    <ol className="stage-track">
      {STAGES.map((stage, index) => (
        <li key={stage} className={index <= current ? `reached stage-${stage}` : undefined}>
          {t.kanji.stages[stage]}
        </li>
      ))}
    </ol>
  )
}

export function KanjiDetail({ row, screens, onClose, onSetKnown, onAddCard, onOpenScreen }: KanjiDetailProps) {
  const { t } = useI18n()
  const text = t.kanji.detail
  const dialog = useRef<HTMLDialogElement>(null)
  const { progress, mastery, card } = row
  const details = progress.details

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  function addToDeck() {
    if (!row.meaning) return
    const kanji = {
      character: progress.character,
      meaning: row.meaning,
      onyomi: details?.onyomi ?? [],
      kunyomi: details?.kunyomi ?? [],
      usages: [],
    }
    onAddCard(cardFromKanji(kanji, Date.now()))
  }

  return (
    <dialog ref={dialog} className="kanji-detail" onClose={onClose}>
      <div className="dialog-body">
        <header>
          <span className="kanji-detail-character" lang="ja">
            {progress.character}
          </span>
          <div className="kanji-detail-summary">
            <div className="kanji-detail-badges">
              <StageBadge stage={mastery.stage} />
              {row.jlpt && <span className="jlpt-badge">{row.jlpt}</span>}
            </div>
            {row.meaning && <p className="kanji-meaning">{row.meaning}</p>}
            {details && (
              <p lang="ja" className="muted">
                {[...details.onyomi, ...details.kunyomi].join('、')}
              </p>
            )}
          </div>
          <CloseButton onClick={() => dialog.current?.close()} />
        </header>

        <StageTrack row={row} />
        <NextStep row={row} />

        <dl className="kanji-detail-stats">
          <dt>{text.seenInGame}</dt>
          <dd>{text.times(progress.timesSeen)}</dd>
          {progress.timesSeen > 0 && (
            <>
              <dt>{text.firstAndLastSeen}</dt>
              <dd>
                {formatDateTime(progress.firstSeenAt)} · {formatDateTime(progress.lastSeenAt)}
              </dd>
            </>
          )}
          {card && (
            <>
              <dt>{text.deck}</dt>
              <dd>
                {text.deckSummary(card.review.repetitions, card.review.lapses, formatDateTime(card.review.dueAt))}
              </dd>
            </>
          )}
          {progress.wanikani && mastery.wanikaniStage && (
            <>
              <dt>WaniKani</dt>
              <dd>
                {text.wanikaniSummary(
                  t.kanji.stages[mastery.wanikaniStage],
                  progress.wanikani.srsStage,
                  progress.wanikani.level,
                )}
              </dd>
            </>
          )}
        </dl>

        <div className="kanji-detail-actions">
          <label className="toggle-chip">
            <input type="checkbox" checked={progress.known} onChange={(e) => onSetKnown(e.target.checked)} />
            {progress.known && <PixelIcon name="check" />}
            {text.known}
          </label>
          {!card && (
            <button className="button" disabled={!row.meaning} onClick={addToDeck}>
              {text.addToDeck}
            </button>
          )}
        </div>

        {screens.length > 0 && (
          <section>
            <h3>{text.screensTitle}</h3>
            <ul className="kanji-detail-screens">
              {screens.slice(0, MAX_SCREENS_SHOWN).map((entry) => (
                <li key={entry.id}>
                  <button title={formatDateTime(entry.savedAt)} onClick={() => onOpenScreen(entry)}>
                    <img src={entry.frameUrl} alt="" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </dialog>
  )
}
