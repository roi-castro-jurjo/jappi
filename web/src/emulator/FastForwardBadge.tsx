import { useI18n } from '../i18n/useI18n'

export function FastForwardBadge() {
  const { t } = useI18n()
  return (
    <span className="lcd fast-forward-badge" title={t.app.emulatorToolbar.fastForward}>
      ▶▶<small>×2</small>
    </span>
  )
}
