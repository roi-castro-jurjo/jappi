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
  if (!canSpeak) return null
  return (
    <button
      className="icon-button"
      title="Escuchar"
      aria-label="Escuchar"
      onClick={() => void speakJapanese(text).catch(console.error)}
    >
      🔊
    </button>
  )
}

export function SaveCardButton({ saved, onSave }: { saved: boolean; onSave: () => void }) {
  const label = saved ? 'Ya está en el mazo' : 'Añadir al mazo'
  return (
    <button className="icon-button" disabled={saved} title={label} aria-label={label} onClick={onSave}>
      {saved ? '✓' : '+'}
    </button>
  )
}
