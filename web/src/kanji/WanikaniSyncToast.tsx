import { useState } from 'react'
import { errorText } from '../i18n/errors'
import { useI18n } from '../i18n/useI18n'
import { Toast } from '../ui/Toast'
import type { WanikaniAutoSyncResult } from './useWanikaniAutoSync'

const SUCCESS_VISIBLE_MS = 5000

interface WanikaniSyncToastProps {
  result: WanikaniAutoSyncResult
  onClose: () => void
}

export function WanikaniSyncToast({ result, onClose }: WanikaniSyncToastProps) {
  const { t } = useI18n()
  const text = t.kanji.wanikani.autoSync
  const [showDetails, setShowDetails] = useState(false)

  if (result.kind === 'done') {
    return (
      <Toast tone="success" title={text.done} autoHideMs={SUCCESS_VISIBLE_MS} onClose={onClose}>
        <p>{t.kanji.wanikani.synced(result.summary)}</p>
      </Toast>
    )
  }

  return (
    <Toast tone="error" title={text.failed} onClose={onClose}>
      <p>{text.failedDetail}</p>
      {showDetails ? (
        <p className="toast-details">{errorText(result.error)}</p>
      ) : (
        <button className="toast-more" onClick={() => setShowDetails(true)}>
          {text.showMore}
        </button>
      )}
    </Toast>
  )
}
