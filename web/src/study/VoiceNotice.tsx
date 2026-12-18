import { useState } from 'react'
import { useI18n } from '../i18n/useI18n'
import { runsOnWindows } from '../platform'
import { VoicevoxInstall } from './VoicevoxInstall'
import { CloseButton } from '../ui/CloseButton'
import './VoiceNotice.css'

export function VoiceNotice() {
  const { t } = useI18n()
  const { voiceNotice } = t.study
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null
  return (
    <div className="voice-notice" role="status">
      <p>
        {runsOnWindows() ? voiceNotice.beforeInstallCommand : voiceNotice.beforeDownloadLink} <VoicevoxInstall />{' '}
        {voiceNotice.beforeRestartCommand} <code>npm run dev</code>
        {voiceNotice.afterRestartCommand}
      </p>
      <CloseButton onClick={() => setDismissed(true)} />
    </div>
  )
}
