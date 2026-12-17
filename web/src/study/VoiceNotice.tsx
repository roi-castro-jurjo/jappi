import { useState } from 'react'
import './VoiceNotice.css'

export function VoiceNotice() {
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null
  return (
    <div className="voice-notice" role="status">
      <p>
        La voz está desactivada porque VOICEVOX no está instalado. Instálalo con{' '}
        <code>winget install HiroshibaKazuyuki.VOICEVOX.CPU</code> y reinicia <code>npm run dev</code>.
      </p>
      <button className="icon-button" title="Cerrar" aria-label="Cerrar" onClick={() => setDismissed(true)}>
        ✕
      </button>
    </div>
  )
}
