import { speakJapanese } from './speech'
import type { StudyCard } from './types'

export interface StudyActions {
  savedIds: Set<string>
  canSpeak: boolean
  saveCard: (card: StudyCard) => void
}

const MISSING_VOICE_HINT =
  'No hay voz japonesa instalada. En Windows: Configuración › Hora e idioma › Voz › Agregar voces › Japonés, y recarga la página. En Edge ya viene incluida.'

export function SpeakButton({ text, canSpeak }: { text: string; canSpeak: boolean }) {
  const label = canSpeak ? 'Escuchar' : MISSING_VOICE_HINT
  return (
    <button
      className="icon-button"
      disabled={!canSpeak}
      title={label}
      aria-label={label}
      onClick={() => speakJapanese(text)}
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
