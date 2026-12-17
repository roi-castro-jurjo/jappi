import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import './VoiceNotice.css'

export function VoiceNotice() {
  const { t } = useI18n()
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null
  return (
    <div className="voice-notice" role="status">
      <p>
        {t.study.voiceNotice.beforeInstallCommand} <code>winget install HiroshibaKazuyuki.VOICEVOX.CPU</code>{' '}
        {t.study.voiceNotice.beforeRestartCommand} <code>npm run dev</code>
        {t.study.voiceNotice.afterRestartCommand}
      </p>
      <button
        className="icon-button"
        title={t.app.dialog.close}
        aria-label={t.app.dialog.close}
        onClick={() => setDismissed(true)}
      >
        ✕
      </button>
    </div>
  )
}
