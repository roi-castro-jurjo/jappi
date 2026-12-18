import { useI18n } from '../i18n/useI18n'
import { PixelIcon } from '../ui/PixelIcon'
import { speakJapanese } from './speech'
import type { StudyCard } from './types'

export interface StudyActions {
  savedIds: Set<string>
  canSpeak: boolean
  saveCard: (card: StudyCard) => void
  knownKanji: Set<string>
  learnedKanji: Set<string>
  smartFurigana: boolean
  setKanjiKnown: (character: string, known: boolean) => void
}

export function SpeakButton({ text, canSpeak }: { text: string; canSpeak: boolean }) {
  const { t } = useI18n()
  if (!canSpeak) return null
  return (
    <button
      className="mini-button"
      title={t.study.listen}
      aria-label={t.study.listen}
      onClick={() => void speakJapanese(text).catch(console.error)}
    >
      <PixelIcon name="speaker" />
    </button>
  )
}

export function SaveCardButton({ saved, onSave }: { saved: boolean; onSave: () => void }) {
  const { t } = useI18n()
  const label = saved ? t.study.alreadyInDeck : t.study.addToDeck
  return (
    <button
      className={saved ? 'mini-button success' : 'mini-button'}
      disabled={saved}
      title={label}
      aria-label={label}
      onClick={onSave}
    >
      <PixelIcon name={saved ? 'check' : 'plus'} />
    </button>
  )
}
