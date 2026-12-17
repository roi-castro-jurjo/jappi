import { useI18n } from '../i18n/useI18n'
import { ModalDialog } from '../ui/ModalDialog'
import './ApiKeyNotice.css'

interface ApiKeyNoticeProps {
  onOpenSettings: () => void
  onDismiss: () => void
}

export function ApiKeyNotice({ onOpenSettings, onDismiss }: ApiKeyNoticeProps) {
  const { t } = useI18n()
  const notice = t.settings.apiKeyNotice

  return (
    <ModalDialog title={notice.title} className="api-key-notice" onClose={onDismiss}>
      <p>{notice.intro}</p>
      <p>{notice.consequence}</p>
      <p>{notice.howTo}</p>
      <div className="api-key-notice-actions">
        <button className="button" onClick={onDismiss}>
          {notice.later}
        </button>
        <button className="button primary" onClick={onOpenSettings} autoFocus>
          {notice.openSettings}
        </button>
      </div>
    </ModalDialog>
  )
}
