import { useEffect, useRef } from 'react'
import { formatSavedAt } from '../history/format'
import type { HistoryEntry } from '../history/types'
import { cardFromKanji } from '../study/cards'
import type { StudyCard } from '../study/types'
import type { KanjiRow } from './kanjiRows'
import { STAGE_LABELS, STAGES, stageRank } from './mastery'
import { StageBadge } from './StageBadge'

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
  const { mastery, progress } = row
  if (mastery.stage === 'burned') return <p>Dominado. Ya no necesitas repasarlo.</p>
  if (mastery.source === 'wanikani' && progress.wanikani) {
    const next = progress.wanikani.availableAt
    return (
      <p>
        Lo estás subiendo en WaniKani (nivel {progress.wanikani.level}).
        {next && ` Próximo repaso allí: ${formatSavedAt(next)}.`}
      </p>
    )
  }
  if (!row.card) return <p>Añádelo al mazo para empezar a subirlo de etapa con repasos.</p>
  if (!mastery.remaining || !mastery.nextStage) return null
  const { reviews, days } = mastery.remaining
  return (
    <p>
      Faltan <strong>{reviews}</strong> {reviews === 1 ? 'repaso correcto' : 'repasos correctos'}
      {days > 0 ? ` (unos ${days} días)` : ''} para llegar a <strong>{STAGE_LABELS[mastery.nextStage]}</strong>.
    </p>
  )
}

function StageTrack({ row }: { row: KanjiRow }) {
  const current = stageRank(row.mastery.stage)
  return (
    <ol className="stage-track">
      {STAGES.map((stage, index) => (
        <li key={stage} className={index <= current ? `reached stage-${stage}` : undefined}>
          {STAGE_LABELS[stage]}
        </li>
      ))}
    </ol>
  )
}

export function KanjiDetail({ row, screens, onClose, onSetKnown, onAddCard, onOpenScreen }: KanjiDetailProps) {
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
          <button className="icon-button" aria-label="Cerrar" onClick={() => dialog.current?.close()}>
            ✕
          </button>
        </header>

        <StageTrack row={row} />
        <NextStep row={row} />

        <dl className="kanji-detail-stats">
          <dt>Visto en el juego</dt>
          <dd>{progress.timesSeen} veces</dd>
          {progress.timesSeen > 0 && (
            <>
              <dt>Primera / última vez</dt>
              <dd>
                {formatSavedAt(progress.firstSeenAt)} · {formatSavedAt(progress.lastSeenAt)}
              </dd>
            </>
          )}
          {card && (
            <>
              <dt>Mazo</dt>
              <dd>
                {card.review.repetitions} aciertos seguidos · {card.review.lapses} fallos · próximo repaso{' '}
                {formatSavedAt(card.review.dueAt)}
              </dd>
            </>
          )}
          {progress.wanikani && mastery.wanikaniStage && (
            <>
              <dt>WaniKani</dt>
              <dd>
                {STAGE_LABELS[mastery.wanikaniStage]} (etapa {progress.wanikani.srsStage}) · nivel {progress.wanikani.level}
              </dd>
            </>
          )}
        </dl>

        <div className="kanji-detail-actions">
          <label className="known-toggle">
            <input type="checkbox" checked={progress.known} onChange={(e) => onSetKnown(e.target.checked)} />
            Lo sé
          </label>
          {!card && (
            <button className="button" disabled={!row.meaning} onClick={addToDeck}>
              Añadir al mazo
            </button>
          )}
        </div>

        {screens.length > 0 && (
          <section>
            <h3>Pantallas donde aparece</h3>
            <ul className="kanji-detail-screens">
              {screens.slice(0, MAX_SCREENS_SHOWN).map((entry) => (
                <li key={entry.id}>
                  <button title={formatSavedAt(entry.savedAt)} onClick={() => onOpenScreen(entry)}>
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
