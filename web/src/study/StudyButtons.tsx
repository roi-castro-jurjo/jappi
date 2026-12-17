import { useI18n } from '../i18n/useI18n'
import { speakJapanese } from './speech'
import type { StudyCard } from './types'

export interface StudyActions {
  savedIds: Set<string>
  canSpeak: boolean
  saveCard: (card: StudyCard) => void
  knownKanji: Set<string>
  setKanjiKnown: (character: string, known: boolean) => void
}

export function SpeakButton({ text, canSpeak }: { text: string; canSpeak: boolean }) {
  const { t } = useI18n()
  if (!canSpeak) return null
  return (
    <button
      className="icon-button"
      title={t.study.listen}
      aria-label={t.study.listen}
      onClick={() => void speakJapanese(text).catch(console.error)}
    >
      🔊
    </button>
  )
}

export function SaveCardButton({ saved, onSave }: { saved: boolean; onSave: () => void }) {
  const { t } = useI18n()
  const label = saved ? t.study.alreadyInDeck : t.study.addToDeck
  return (
    <button className="icon-button" disabled={saved} title={label} aria-label={label} onClick={onSave}>
      {saved ? '✓' : '+'}
    </button>
  )
}
