import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'

interface NicknameFormProps {
  initial: string
  placeholder: string
  onSave: (nickname: string) => void
  onCancel: () => void
}

export function NicknameForm({ initial, placeholder, onSave, onCancel }: NicknameFormProps) {
  const { t } = useI18n()
  const [draft, setDraft] = useState(initial)

  return (
    <form
      className="rom-nickname-form"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(draft)
      }}
    >
      <input
        autoFocus
        value={draft}
        maxLength={80}
        placeholder={placeholder}
        aria-label={t.library.nickname}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault()
            onCancel()
          }
        }}
      />
      <button type="submit" className="icon-button confirm" title={t.library.saveNickname}>
        ✓
      </button>
      <button type="button" className="icon-button danger" title={t.library.cancelNickname} onClick={onCancel}>
        ✕
      </button>
    </form>
  )
}
